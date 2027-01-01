import type React from 'react';
import {useState} from 'react';
import {type OsType} from '@tauri-apps/plugin-os';
import {TauriContext} from '@/context';
import {type LaunchConfigProperties, type IpcProperties} from '@/types';
import {useTauriStore} from '@/store/tauri-store';
import {LoadingView} from '@/views';

type TauriProviderProperties = {
	children: React.ReactNode;
	osType: OsType | undefined;
	locales: string[];
};

export default function TauriProvider({children, osType, locales}: TauriProviderProperties) {
	const [isSessionRunning, setIsSessionRunning] = useState<boolean>(false);

	const [ipcProperties, setIpcProperties, ipcStoreLoading] = useTauriStore<IpcProperties>('ipcProps', {
		name: '',
		nameEnabled: false,
		timeAsStart: Date.now(),
		timeIsCurrent: true,
		buttonProtocol: 'https://',
		button2Protocol: 'https://',
	}, 'ipc.dat');

	const [launchConfigProperties, setLaunchConfigProperties, sysConfigStoreLoading] = useTauriStore<LaunchConfigProperties>('launchOption', {
		startIpcOnLaunch: false,
		startAppOnLaunch: false,
		logLevel: 'debug',
		locale: 'en-US',
	}, 'launch.conf');

	return (
		<TauriContext value={{
			osType,
			showVibrancy: osType === 'macos',
			isSessionRunning,
			setLaunchConfProps: setLaunchConfigProperties,
			launchConfProps: launchConfigProperties,
			setIsSessionRunning,
			ipcProps: ipcProperties,
			setIpcProps: setIpcProperties,
			locales,
		}}>
			{ipcStoreLoading || sysConfigStoreLoading || osType === undefined
				? <LoadingView/>
				: children
			}
		</TauriContext>
	);
}
