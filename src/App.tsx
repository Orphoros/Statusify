import React, {useLayoutEffect, useState} from 'react';
import {
	debug,
	error,
	info,
	warn,
} from '@tauri-apps/plugin-log';
import {listen} from '@tauri-apps/api/event';
import {basename, join, resolveResource} from '@tauri-apps/api/path';
import i18n, {type Resource} from 'i18next';
import {initReactI18next} from 'react-i18next';
import {readTextFile} from '@tauri-apps/plugin-fs';
import localeCode from 'locale-code';
import {locale as sysLocale} from '@tauri-apps/plugin-os';
import {setTheme as setNativeTheme} from '@tauri-apps/api/app';
import {ThemeProvider as NextThemesProvider} from 'next-themes';
import {systemLocale} from '@/system-locale';
import {ErrorView, LoadingView, MainView} from '@/views';
import {didStartIpc} from '@/lib';
import {useTauriContext} from '@/context';

function App() {
	const {ipcProps, setIpcProps, launchConfProps, setIsSessionRunning, osType} = useTauriContext();
	const [appReady, setAppReady] = useState<boolean>(false);
	const [appError, setAppError] = useState<string | undefined>(undefined);

	const registerHandlers = () => {
		globalThis.addEventListener('error', event => {
			void error(`fatal unhandled error: ${event.message}`);
			setAppError('unhandled_error');
		});

		globalThis.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
			void error(`fatal unhandled promise rejection: ${event.reason}`);
			setAppError('unhandled_promise_rejection');
		});
	};

	const disableDefaultContextMenu = () => {
		const preventContextMenu = (event: Event) => {
			event.preventDefault();
		};

		globalThis.addEventListener('contextmenu', preventContextMenu, {capture: false});

		return () => {
			globalThis.removeEventListener('contextmenu', preventContextMenu, false);
		};
	};

	const correctIpcTime = () => {
		if (ipcProps.timeAsStart === undefined) {
			return;
		}

		const startTime = new Date(ipcProps.timeAsStart);
		const today = new Date();
		const oneDayDurationMil = 86_400_000;

		if (startTime.getTime() < today.getTime() - oneDayDurationMil) {
			startTime.setUTCFullYear(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
			void debug(`corrected cached ipc date to ${startTime.toUTCString()}`);
		}

		if (startTime.getTime() > today.getTime()) {
			startTime.setDate(startTime.getDate() - 1);
			void debug(`corrected cached ipc time to ${startTime.toUTCString()} to prevent future date`);
		}

		void debug(`setting ipc time to ${startTime.toUTCString()}`);

		setIpcProps(previous => ({...previous, timeAsStart: startTime.getTime()}));
	};

	const initIpcOnLaunch = async () => {
		try {
			void debug('checking if ipc should start on launch');
			if (launchConfProps.startIpcOnLaunch) {
				if (!i18n.isInitialized) {
					void error('i18n not initialized when trying to start ipc on launch');
					setAppError('locale_not_initialized');
				}

				const rpcHandlerTranslator = i18n.getFixedT(i18n.language, 'lib-rpc-handle');
				const isSuccess = await didStartIpc(rpcHandlerTranslator, ipcProps, true);
				if (isSuccess) {
					setIsSessionRunning(true);
					void info('ipc started on launch');
				} else {
					void error('failed to start ipc on launch');
				}
			}
		} catch {
			void error('failed to call startIpc on launch');
		} finally {
			void debug('ipc on launch finalized');
		}
	};

	const initializeLocales = async () => {
		try {
			const newLine = osType === 'windows' ? '\r\n' : '\n';
			const manifestPath = await join('locales', 'Manifest.txt');
			const localeFileList = await resolveResource(manifestPath);
			const localeFileListContent = await readTextFile(localeFileList);
			const resolvedLocaleFiles = await Promise.all(localeFileListContent.split(newLine).filter(file => file !== '')
				.map(async locale => resolveResource(await join('locales', locale.trim()))));

			const localeFileContents = await Promise.all(resolvedLocaleFiles.map(async file => {
				try {
					return await readTextFile(file);
				} catch (error_) {
					void error(`failed to read locale file: ${error_}`);
					return '';
				}
			}));

			const localeResources = await Promise.all(localeFileContents.map(async (content: string, index: number) => {
				const localeFileName = await basename(resolvedLocaleFiles[index]);
				const locale = localeFileName.replace('.json', '');
				if (locale === undefined) {
					void warn(`could not parse locale from file path: ${resolvedLocaleFiles[index]}`);
					return {} satisfies Resource;
				}

				if (!localeCode.validate(locale)) {
					void warn(`invalid locale id found: ${locale}`);
					return {} satisfies Resource;
				}

				if (localeCode.getLanguageCode(locale) === 'en') {
					void warn('system default locale, english, cannot be overridden');
					return {} satisfies Resource;
				}

				try {
					return {
						[localeCode.getLanguageCode(locale)]: JSON.parse(content) as Resource,
					};
				} catch (error_) {
					void error(`could not parse locale file '${resolvedLocaleFiles[index]}': ${error_}`);
					return {} satisfies Resource;
				}
			}));
			const resources: Resource = {};
			for (const resource of localeResources) {
				Object.assign(resources, resource);
			}

			resources.en = systemLocale;

			void debug(`loaded {${Object.keys(resources).join(', ')}} locales`);

			const osLocale = await sysLocale();
			if (osLocale === undefined || osLocale === null || osLocale === '') {
				void warn('could not determine system locale');
			} else {
				void debug(`system locale: ${osLocale} - ${localeCode.getLanguageCode(osLocale)}`);
			}

			const preferredLocale = launchConfProps.locale ?? 'en-US';

			try {
				await i18n
					.use(initReactI18next)
					.init({
						resources,
						lng: localeCode.getLanguageCode(preferredLocale),
						fallbackLng: 'en',
						interpolation: {
							escapeValue: false,
						},
					});
				void info('i18n initialized');
				setAppReady(true);
				setAppError(undefined);
			} catch (error_) {
				void error(`failed to initialize i18n: ${error_}`);
			}
		} catch (error_) {
			void error(`could not initialize locales: ${error_}`);
			setAppError('locale_init_failed');
		}
	};

	const initTheme = async () => {
		if (osType !== 'macos') {
			return;
		}

		const themeCode = launchConfProps.theme ?? 'system';

		try {
			await setNativeTheme(themeCode === 'light' || themeCode === 'dark' ? themeCode : undefined);
			void debug(`set theme to ${themeCode}`);
		} catch (error_) {
			void debug(`failed to set theme to auto: ${error_}`);
		}
	};

	useLayoutEffect(() => {
		(async () => {
			void initTheme();

			void initializeLocales();

			registerHandlers();

			disableDefaultContextMenu();

			correctIpcTime();

			await initIpcOnLaunch();

			const unlisten = await listen('rpc-running-change', event => {
				const {running} = event.payload as {running: boolean};
				setIsSessionRunning(running);
			});

			void info('app initialized');

			return () => {
				unlisten();
			};
		})();
	}, []);

	return (
		<NextThemesProvider attribute='class' defaultTheme={launchConfProps.theme ?? 'system'} disableTransitionOnChange>
			{appReady && appError === undefined
				? <MainView/>
				: (appError === undefined ? <LoadingView/> : <ErrorView error={appError}/>)
			}
		</NextThemesProvider>
	);
}

export default App;
