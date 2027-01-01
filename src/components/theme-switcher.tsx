import React from 'react';
import {Select, SelectItem} from '@heroui/select';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
	faPalette,
	faSun,
	faMoon,
	faDesktop,
} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';
import {useTheme} from 'next-themes';
import {debug} from '@tauri-apps/plugin-log';
import {setTheme as setNativeTheme} from '@tauri-apps/api/app';
import {useTauriContext} from '@/context';

function themeToCode(theme: string) {
	switch (theme) {
		case 'opt-theme-light': {
			return 'light';
		}

		case 'opt-theme-dark': {
			return 'dark';
		}

		case 'opt-theme-sys': {
			return 'system';
		}

		default: {
			return 'system';
		}
	}
}

function codeToTheme(code: string | undefined) {
	if (code === undefined || code === '') {
		return 'opt-theme-sys';
	}

	switch (code) {
		case 'light': {
			return 'opt-theme-light';
		}

		case 'dark': {
			return 'opt-theme-dark';
		}

		case 'system': {
			return 'opt-theme-sys';
		}

		default: {
			return 'opt-theme-sys';
		}
	}
}

export default function ThemeSwitcher() {
	const {setLaunchConfProps, osType} = useTauriContext();
	const {theme, setTheme} = useTheme();
	const {t} = useTranslation('cpt-settings');

	const themes = [
		{key: 'opt-theme-light', icon: faSun},
		{key: 'opt-theme-dark', icon: faMoon},
		{key: 'opt-theme-sys', icon: faDesktop},
	];

	const currentValue = codeToTheme(theme);

	return (
		<Select
			defaultSelectedKeys={[currentValue]}
			selectionMode='single'
			disallowEmptySelection
			aria-label='Theme'
			variant='flat'
			size='sm'
			radius='full'
			startContent={
				<FontAwesomeIcon icon={faPalette} />
			}
			onSelectionChange={event2 => {
				void (async () => {
					const selectedTheme = event2.currentKey;
					if (selectedTheme === undefined || selectedTheme === null || selectedTheme === '') {
						return;
					}

					const themeCode = themeToCode(selectedTheme);

					if (osType !== 'macos') {
						setTheme(themeCode);
						setLaunchConfProps(previous => ({...previous, theme: themeCode}));
						void debug(`set theme to ${themeCode}`);
						return;
					}

					try {
						await setNativeTheme(themeCode === 'light' || themeCode === 'dark' ? themeCode : undefined);
						setTheme(themeCode);
						setLaunchConfProps(previous => ({...previous, theme: themeCode}));
						void debug(`set theme to ${themeCode}`);
					} catch (error) {
						void debug(`failed to set theme to auto: ${error}`);
					}
				})();
			}}
		>
			{themes.map(locale => <SelectItem
				key={locale.key}
				startContent={
					<FontAwesomeIcon icon={locale.icon} />
				}
			>
				{t(locale.key)}
			</SelectItem>)}
		</Select>
	);
}
