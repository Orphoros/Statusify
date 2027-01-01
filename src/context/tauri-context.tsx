import {type OsType} from '@tauri-apps/plugin-os';
import React, {use} from 'react';
import {warn} from '@tauri-apps/plugin-log';
import {type LaunchConfigProperties, type IpcProperties} from '@/types';

export type TauriContextType = {
	isSessionRunning: boolean;
	ipcProps: IpcProperties;
	launchConfProps: LaunchConfigProperties;
	showVibrancy: boolean;
	osType: OsType | undefined;
	locales: string[];
	setIsSessionRunning: React.Dispatch<React.SetStateAction<boolean>>;
	setIpcProps: React.Dispatch<React.SetStateAction<IpcProperties>>;
	setLaunchConfProps: React.Dispatch<React.SetStateAction<LaunchConfigProperties>>;
};

export const TauriContext = React.createContext<TauriContextType>({
	osType: undefined,
	showVibrancy: false,
	isSessionRunning: false,
	locales: ['en-US'],
	ipcProps: {},
	launchConfProps: {},
	setIsSessionRunning() {
		void warn('app context session watcher state setter called before initialization');
	},
	setIpcProps() {
		void warn('app context ipc props setter called before initialization');
	},
	setLaunchConfProps() {
		void warn('app context sysconf props setter called before initialization');
	},
});

export const useTauriContext = () => use(TauriContext);

