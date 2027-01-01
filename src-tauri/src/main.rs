#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

#[global_allocator]
static GLOBAL: mimalloc::MiMalloc = mimalloc::MiMalloc;

use discord_rich_presence::activity::Party;
use discord_rich_presence::{activity, DiscordIpc, DiscordIpcClient};
use log::{debug, error, info, trace, warn};
use std::env;
use std::sync::Mutex;
use sysinfo::{Pid, ProcessExt, System, SystemExt};
use tauri::{AppHandle, Emitter, Manager, State, Wry};
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
#[cfg(not(target_os = "macos"))]
use tauri::tray::{MouseButton, MouseButtonState, TrayIconEvent};
#[cfg(target_os = "macos")]
type StopMenuItem = tauri::menu::IconMenuItem<Wry>;
#[cfg(not(target_os = "macos"))]
type StopMenuItem = MenuItem<Wry>;
use tauri_plugin_autostart::MacosLauncher;
use tauri_plugin_log::{Target, TargetKind};
use tauri_plugin_store::StoreExt;
use tauri_plugin_window_state::{AppHandleExt, StateFlags, WindowExt};
use webbrowser::{open_browser, Browser};

#[cfg(target_os = "macos")]
use window_vibrancy::{apply_vibrancy, NSVisualEffectMaterial};


#[derive(Clone, serde::Serialize)]
struct RpcStatePayload {
    running: bool,
}

#[derive(Clone, serde::Serialize)]
struct SingleInstancePayload {
    args: Vec<String>,
    cwd: String,
}
struct DiscordClient(Mutex<DiscordIpcClient>);
struct SysInfo(Mutex<System>);
struct DiscordPid(Mutex<Option<Pid>>);

const VERSION: &str = env!("CARGO_PKG_VERSION");

#[tauri::command(rename_all = "camelCase")]
fn start_rpc(
    id: &str,
    name: Option<&str>,
    state: Option<&str>,
    start_time: Option<i64>,
    party: Option<(i32, i32)>,
    buttons: Option<Vec<(&str, &str)>>,
    details: Option<&str>,
    large_image: Option<&str>,
    large_image_text: Option<&str>,
    small_image: Option<&str>,
    small_image_text: Option<&str>,
    client_state: State<DiscordClient>,
    app_handle: AppHandle,
) -> Result<(), u8> {
    info!("called rpc start command");
    let name = name.map(str::trim).filter(|name| !name.is_empty());
    if name.is_some_and(|name| name.encode_utf16().count() > 20) {
        return Err(104);
    }
    debug!("received ipc command params: id: {}, state: {:?}, start_time: {:?}, party: {:?}, buttons: {:?}, details: {:?}, large_image: {:?}, large_image_text: {:?}, small_image: {:?}, small_image_text: {:?}", id, state, start_time, party, buttons, details, large_image, large_image_text, small_image, small_image_text);

    let mut client = client_state.0.lock().unwrap();

    debug!("got client lock, creating new IPC client for Discord");
    *client = DiscordIpcClient::new(id);

    debug!("establishing IPC");
    client.connect().map_err(|e| {
        error!("ipc connection failed: {}", e);
        return 102;
    })?;

    let mut activity = activity::Activity::new();
    if let Some(name) = name {
        activity = activity.name(name);
    }

    if let Some(state) = state {
        activity = activity.state(state);
    }

    if let Some(details) = details {
        activity = activity.details(details);
    }

    let mut assets = activity::Assets::new();

    if let Some(large_image) = large_image {
        assets = assets.large_image(large_image);
    }

    if let Some(large_image_text) = large_image_text {
        assets = assets.large_text(large_image_text);
    }

    if let Some(small_image) = small_image {
        assets = assets.small_image(small_image);
    }

    if let Some(small_image_text) = small_image_text {
        assets = assets.small_text(small_image_text);
    }

    activity = activity.assets(assets);

    if let Some(start_time) = start_time {
        activity = activity.timestamps(activity::Timestamps::new().start(start_time));
    }

    if let Some(party) = party {
        activity = activity.party(Party::new().size([party.0, party.1]));
    }

    if let Some(buttons) = buttons {
        let buttons = buttons
            .into_iter()
            .map(|(label, url)| activity::Button::new(label, url))
            .collect::<Vec<_>>();
        activity = activity.buttons(buttons);
    }

    info!("setting activity");
    client.set_activity(activity).map_err(|e| {
        error!("could not send rpc client activity: {}", e);
        return 103;
    })?;

    let result = client.recv().map_err(|e| {
        error!("could not send rpc due to ipc error: {}", e);
        return 104;
    })?;

    debug!("ipc recv: {:?}", result);

    app_handle
        .state::<StopMenuItem>()
        .set_enabled(true)
        .unwrap();

    Ok(())
}

#[tauri::command]
fn is_discord_running(c: State<SysInfo>, d_pid: State<DiscordPid>) -> bool {
    trace!("controlling Discord process");

    let mut sys = c.0.lock().unwrap();
    let mut d_pid = d_pid.0.lock().unwrap();

    // check if we already have a pid
    if let Some(pid) = *d_pid {
        trace!("found pid {}", pid);
        let is_discord_running = sys.refresh_process(pid);
        // check if the process is still running
        if is_discord_running {
            trace!("process {} is still running", pid);
            return true;
        }
        trace!("process {} is no longer running", pid);
        *d_pid = None;
    }
    sys.refresh_processes();
    trace!("refreshed process list");
    for p in sys.processes_by_name("Discord") {
        let pid = p.pid();
        trace!("found {} with pid {}", p.name(), pid);
        *d_pid = Some(pid);
        return true;
    }
    trace!("did not find Discord process");

    false
}

#[tauri::command]
fn stop_rpc(
    client_state: State<DiscordClient>,
    system_state: State<SysInfo>,
    discord_pid_state: State<DiscordPid>,
    app_handle: AppHandle,
) -> Result<(), u8> {
    info!("called rpc stop command");

    let stop = app_handle.state::<StopMenuItem>();
    stop.set_enabled(false).unwrap();

    info!("checking if Discord is available");
    if !is_discord_running(system_state, discord_pid_state) {
        error!("discord is not running");
        return Err(105);
    }

    let mut client = client_state.0.lock().unwrap();

    debug!("got client lock, stopping current activity");

    client.clear_activity().map_err(|e| {
        let msg = "could not clear activity";
        error!("{}: {}", msg, e);
        return 106;
    })?;
    Ok(())
}

#[tauri::command]
fn show_main_window(window: tauri::WebviewWindow) {
    let main_window = window.get_webview_window("main").unwrap();

    #[cfg(not(target_os = "macos"))]
    main_window.set_decorations(false).unwrap();

    #[cfg(target_os = "windows")]
    main_window.set_shadow(true).unwrap();

    main_window.show().unwrap();

    main_window
        .restore_state(
            tauri_plugin_window_state::StateFlags::FULLSCREEN
                | tauri_plugin_window_state::StateFlags::MAXIMIZED
                | tauri_plugin_window_state::StateFlags::POSITION
                | tauri_plugin_window_state::StateFlags::SIZE,
        )
        .unwrap();

    main_window.set_focus().unwrap();
}

#[tauri::command]
fn open_url(url: &str) {
    let mut open_url = url.to_string();
    if !url.starts_with("http://") && !url.starts_with("https://") {
        debug!("url {} is not valid, using search instead", url);
        open_url = format!("https://www.google.com/search?q={}", url);
    }
    if open_browser(Browser::Default, &open_url).is_ok() {
        debug!("opened url '{}'", url);
    } else {
        error!("could not open url {}", url);
    }
}

async fn check_for_updates(app: AppHandle) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    use tauri_plugin_dialog::{DialogExt, MessageDialogButtons};
    use tauri_plugin_updater::UpdaterExt;
    if let Some(update) = app.updater()?.check().await? {
        let app_name = &app.package_info().name;
        let question = format!("{} {} is now available -- you have {}.\n\nWould you like to install it now?\n\nRelease Notes:\n{}",
            app_name, update.version, update.current_version, update.body.as_deref().unwrap_or(""));
        if !app.dialog().message(question)
            .title(format!("A new version of {} is available! ", app_name))
            .buttons(MessageDialogButtons::YesNo).blocking_show() {
            return Ok(());
        }
        update.download_and_install(|_, _| {}, || {}).await?;
        #[cfg(target_os = "linux")]
        app.restart();
        #[cfg(target_os = "macos")]
        if app.dialog().message("The installation was successful, do you want to restart the application now?")
            .title("Ready to Restart").buttons(MessageDialogButtons::YesNo).blocking_show() {
            app.restart();
        }
    }
    Ok(())
}

fn main() {
    let client = DiscordIpcClient::new("-1");
    let ctx = tauri::generate_context!();

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, argv, cwd| {
            debug!("instance: {}, {argv:?}, {cwd}", app.package_info().name);
            app.emit("single-instance", SingleInstancePayload { args: argv, cwd })
                .unwrap();
            let window = app.get_webview_window("main").unwrap();
            if !window.is_visible().unwrap() {
                show_main_window(window);
            } else {
                window.set_focus().unwrap();
            }
        }))
        .on_window_event(|window, event| match event {
            tauri::WindowEvent::CloseRequested { api, .. } => {
                window
                    .app_handle()
                    .save_window_state(StateFlags::all())
                    .unwrap();

                #[cfg(not(target_os = "macos"))]
                window.hide().unwrap();

                #[cfg(target_os = "macos")]
                tauri::AppHandle::hide(window.app_handle()).unwrap();

                api.prevent_close();
            }
            _ => {}
        })
        .manage(DiscordClient(Mutex::new(client)))
        .manage(SysInfo(Mutex::new(System::new())))
        .manage(DiscordPid(Mutex::new(None)))
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            None,
        ))
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .setup(|app| {
            let quit = MenuItem::with_id(app, "quit", "Quit Statusify", true,
                if cfg!(target_os = "macos") { Some("CmdOrControl+Q") } else { None })?;
            let visibility = MenuItem::with_id(app, "visibility", "Show / hide", true, None::<&str>)?;
            #[cfg(target_os = "macos")]
            let stop = StopMenuItem::with_id_and_native_icon(app, "stop", "Stop RPC", false,
                Some(tauri::menu::NativeIcon::StopProgress), None::<&str>)?;
            #[cfg(not(target_os = "macos"))]
            let stop = StopMenuItem::with_id(app, "stop", "Stop RPC", false, None::<&str>)?;
            let separator1 = PredefinedMenuItem::separator(app)?;
            let separator2 = PredefinedMenuItem::separator(app)?;
            let tray_menu = Menu::with_items(app, &[&stop, &separator1, &visibility, &separator2, &quit])?;
            let tray = app.tray_by_id("main-tray").expect("configured tray icon");
            tray.set_menu(Some(tray_menu))?;
            #[cfg(target_os = "windows")]
            {
                tray.set_show_menu_on_left_click(false)?;
                tray.set_tooltip(Some("Statusify"))?;
            }
            app.manage(stop);
            let store_path = dirs::config_dir().expect("failed to get config dir");
            let store = app.store_builder("launch.conf").disable_auto_save().build();
            let launch_option = store.ok().and_then(|store| store.get("launchOption"))
                .or_else(|| app.store_builder(store_path.join("com.orphoros.statusify").join("launch.conf"))
                    .disable_auto_save().build().ok().and_then(|store| store.get("launchOption")));
            let log_level_conf = launch_option.as_ref()
                .and_then(|value| value.get("logLevel"))
                .and_then(|value| value.as_str()).unwrap_or_default().to_string();
            let log_level = match log_level_conf.as_str() {
                "off" => log::LevelFilter::Off,
                "trace" => log::LevelFilter::Trace,
                "debug" => log::LevelFilter::Debug,
                "info" => log::LevelFilter::Info,
                "warn" => log::LevelFilter::Warn,
                "error" => log::LevelFilter::Error,
                _ => log::LevelFilter::Debug,
            };

            let _ = app.handle().plugin(
                tauri_plugin_log::Builder::default()
                    .level(log_level)
                    .targets([Target::new(TargetKind::Stdout), Target::new(TargetKind::LogDir { file_name: None })])
                    .format(|callback, message, record| {
                        let format = time::format_description::parse(
                            "[[[year]-[month]-[day]][[[hour]:[minute]:[second]]",
                        )
                        .unwrap();
                        callback.finish(format_args!(
                            "{}[{}] {}",
                            time::OffsetDateTime::now_utc().format(&format).unwrap(),
                            record.level(),
                            message
                        ))
                    })
                    .build(),
            );

            info!("setting up app (v{})", VERSION);

            if log_level_conf.is_empty() {
                warn!("no log level set in launch.conf, file is missing or key is not set");
            }

            info!("log level set to: {}", log_level);

            #[cfg(target_os = "macos")]
            {
                let main_window = app.get_webview_window("main").unwrap();
                apply_vibrancy(&main_window, NSVisualEffectMaterial::Sidebar, None, None)
                    .unwrap_or_else(|_| {
                        error!("unsupported platform! 'apply_vibrancy' is only supported on macOS");
                        std::process::exit(1);
                    });
                
            }

            let handle = app.handle().clone();
            tauri::async_runtime::spawn(async move {
                if let Err(e) = check_for_updates(handle).await {
                    warn!("update check failed: {}", e);
                }
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            start_rpc,
            stop_rpc,
            is_discord_running,
            show_main_window,
            open_url
        ])
        .plugin(
            tauri_plugin_window_state::Builder::default()
                .with_state_flags(
                    tauri_plugin_window_state::StateFlags::FULLSCREEN
                        | tauri_plugin_window_state::StateFlags::MAXIMIZED
                        | tauri_plugin_window_state::StateFlags::POSITION
                        | tauri_plugin_window_state::StateFlags::SIZE,
                )
                .skip_initial_state("main")
                .build(),
        )
        .on_tray_icon_event(|_app, _event| {
            #[cfg(not(target_os = "macos"))]
            if let TrayIconEvent::Click { button: MouseButton::Left, button_state: MouseButtonState::Up, .. } = _event {
                let app = _app;
                let window = app.get_webview_window("main").unwrap();
                if !window.is_visible().unwrap() {
                    show_main_window(window);
                } else {
                    window.set_focus().unwrap();
                }
            }
        })
        .on_menu_event(|app, event| match event.id().as_ref() {
            "stop" => {
                let client_state = app.state::<DiscordClient>();
                let system_state = app.state::<SysInfo>();
                let discord_pid_state = app.state::<DiscordPid>();

                let _ = stop_rpc(
                    client_state,
                    system_state,
                    discord_pid_state,
                    app.clone(),
                );

                app.emit("rpc-running-change", RpcStatePayload { running: false })
                    .unwrap();
            }
            "quit" => {
                app.get_webview_window("main")
                    .unwrap()
                    .app_handle()
                    .save_window_state(StateFlags::all())
                    .unwrap();
                app.exit(0);
            }
            "visibility" => {
                let window = app.get_webview_window("main").unwrap();
                if window.is_visible().unwrap() {
                    #[cfg(not(target_os = "macos"))]
                    window.hide().unwrap();

                    #[cfg(target_os = "macos")]
                    tauri::AppHandle::hide(window.app_handle()).unwrap();
                } else {
                    show_main_window(window);
                }
            }
            _ => {}
        })
        .run(ctx)
        .expect("error while running tauri application");
    info!("exiting");
}
