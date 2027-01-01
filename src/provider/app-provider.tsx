import type React from 'react';
import {useLayoutEffect, useState} from 'react';
import {HeroUIProvider} from '@heroui/react';
import {type OsType, type} from '@tauri-apps/plugin-os';
import {
	attachConsole,
	debug,
	error,
} from '@tauri-apps/plugin-log';
import {invoke} from '@tauri-apps/api/core';
import {join, resolveResource} from '@tauri-apps/api/path';
import {readTextFile} from '@tauri-apps/plugin-fs';
import localeCode from 'locale-code';
import TauriProvider from './tauri-provider.js';

export default function AppProvider({children}: {children: React.ReactNode}) {
	const [platformName, setPlatformName] = useState<OsType | undefined>(undefined);
	const [locales, setLocales] = useState<string[]>(['en-US']);

	const getLocales = async () => {
		try {
			const newLine = (type()) === 'windows' ? '\r\n' : '\n';
			const manifestPath = await join('locales', 'Manifest.txt');
			const localeFileList = await resolveResource(manifestPath);
			const localeFileListContent = await readTextFile(localeFileList);

			const resolvedLocaleFiles = await Promise.all(localeFileListContent.split(newLine).filter(file => file !== '')
				.map(file => file.replace('.json', '').trim())
				.filter(file => localeCode.validate(file)));

			setLocales(['en-US', ...resolvedLocaleFiles]);
		} catch (error_) {
			void error(`failed to load locales for language selection list: ${error_}`);
		}
	};

	useLayoutEffect(() => {
		(async () => {
			const detachConsole = await attachConsole();

			void debug('initializing app...');

			const currentPlatformName = type();

			await getLocales();

			setPlatformName(currentPlatformName);

			void debug(`running on ${currentPlatformName}`);

			void invoke('show_main_window');

			detachConsole();
		})();
	}, []);

	return (
		<div className={platformName === 'windows' || platformName === 'linux' ? 'bg-background' : ''}>
			<HeroUIProvider>
				<TauriProvider osType={platformName} locales={locales}>
					{children}
				</TauriProvider>
			</HeroUIProvider>
		</div>
	);
}
