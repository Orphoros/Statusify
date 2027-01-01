import type React from 'react';
import {useEffect, useState} from 'react';
import {getCurrentWindow} from '@tauri-apps/api/window';
import AppTitleBar from 'frameless-titlebar-fork';
import {type OsType} from '@tauri-apps/plugin-os';

type MudaTitlebarProperties = {
	children?: React.ReactNode;
	osType: OsType;
	title?: string;
	hiddenTitle?: boolean;
	transparent?: boolean;
	blend?: boolean;
};

export default function MudaTitlebar({
	children,
	osType,
	title = 'Statusify',
	hiddenTitle = false,
	transparent = false,
	blend = false,
}: MudaTitlebarProperties) {
	type Platform = 'win32' | 'linux' | 'darwin';
	const [platform, setPlatform] = useState<Platform | undefined>('darwin');
	const [maximized, setMaximized] = useState<boolean>(false);

	useEffect(() => {
		(async () => {
			const unlisten = await getCurrentWindow().onResized(() => {
				void (async () => {
					const isMaximized = await getCurrentWindow().isMaximized();
					setMaximized(isMaximized);
				})();
			});
			return () => {
				unlisten();
			};
		})();

		const titlebar = document.querySelector('.style_Bar__nNJjZ');
		if (titlebar instanceof HTMLElement) {
			titlebar.dataset.tauriDragRegion = 'true';
		}
	}, []);

	useEffect(() => {
		switch (osType) {
			case 'macos': {
				setPlatform('darwin');
				break;
			}

			case 'windows': {
				setPlatform('win32');
				break;
			}

			case 'linux': {
				setPlatform('linux');
				break;
			}

			case 'android':
			case 'ios': {
				break;
			}
		}
	}, [osType]);

	return (
		<div className={
			`statusify-titlebar *:cursor-default *:select-none ${osType === 'macos' ? '*:px-2' : ''} ${blend ? ' *:absolute *:top-0 *:left-0 *:right-0 *:z-50' : ''
			}`}>
			<AppTitleBar
				platform={platform}
				title={hiddenTitle ? '' : title}
				theme={{
					bar: {
						background: transparent ? 'transparent' : '#006FEE',
						height: '50px',
						borderBottom: 'none',
						title: {
							align: platform === 'darwin' ? 'center' : 'left',
						},
					},
					controls: {
						border: 'none',
						layout: 'right',
						normal: {
							default: {
								color: 'inherit',
								background: 'transparent',
							},
							hover: {
								color: '#fff',
								background: 'rgba(255,255,255,0.3)',
							},
						},
						close: {
							default: {
								color: 'inherit',
								background: 'transparent',
							},
							hover: {
								color: '#fff',
								background: '#e81123',
							},
						},
					},
				}}
				onMinimize={() => {
					void getCurrentWindow().minimize();
				}}
				maximized={maximized}
				onMaximize={() => {
					if (maximized) {
						void getCurrentWindow().unmaximize();
					} else {
						void getCurrentWindow().maximize();
					}
				}}
				onClose={() => {
					void getCurrentWindow().hide();
				}}
			>
				{children}
			</AppTitleBar>
		</div>
	);
}
