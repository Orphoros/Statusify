import type React from 'react';
import {useEffect, useState} from 'react';
import {type OsType} from '@tauri-apps/plugin-os';
import {getCurrentWindow} from '@tauri-apps/api/window';

type MudaMantleProperties = {
	children: React.ReactNode;
	osType: OsType;
};

export default function MudaMantle({children, osType}: MudaMantleProperties) {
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
	}, []);

	return (
		<div className={`h-screen overflow-none ${osType === 'macos' || maximized ? '' : 'border-gray-900 border-1'}`}>
			{children}
		</div>
	);
}
