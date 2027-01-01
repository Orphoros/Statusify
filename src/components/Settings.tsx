import React from 'react';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faGear} from '@fortawesome/free-solid-svg-icons';
import {
	Dropdown,
	DropdownTrigger,
	Button,
	DropdownMenu,
	DropdownSection,
	DropdownItem,
	Switch,
} from '@heroui/react';
import {error, debug} from '@tauri-apps/plugin-log';
import {isEnabled, enable, disable} from '@tauri-apps/plugin-autostart';
import {useTranslation} from 'react-i18next';
import LanguageSwitcher from './language-switcher.js';
import ThemeSwitcher from './theme-switcher.js';
import {useTauriContext} from '@/context';

export default function Settings() {
	const {launchConfProps, setLaunchConfProps} = useTauriContext();
	const {t} = useTranslation('cpt-settings');

	return (
		<Dropdown
			showArrow
			closeOnSelect={false}
			classNames={{
				base: 'before:bg-default-200',
				content: 'w-72 py-1 px-1 border border-default-200 bg-gradient-to-br from-white to-default-200 dark:from-default-50 dark:to-black',
			}}
		>
			<DropdownTrigger>
				<Button
					variant='light'
					isIconOnly
					disableRipple
					className='text-white'
				>
					<FontAwesomeIcon icon={faGear} />
				</Button>
			</DropdownTrigger>
			<DropdownMenu variant='bordered' disabledKeys={['meta-info']}>
				<DropdownSection title={t('lbl-title')}>
					<DropdownItem
						key='system-start'
						isReadOnly
						className='hover:cursor-auto border-none'
					>
						<Switch
							size='sm'
							isSelected={launchConfProps.startAppOnLaunch}
							onValueChange={
								enabled => {
									void (async () => {
										setLaunchConfProps(previous => ({...previous, startAppOnLaunch: enabled}));
										try {
											const sysStartEnabled = await isEnabled();
											try {
												if (enabled && !sysStartEnabled) {
													await enable();
													void debug('enabled autostart with the system');
												} else if (!enabled && sysStartEnabled) {
													await disable();
													void debug('disabled autostart with the system');
												}
											} catch {
												void error('could set autostart with the system');
											}
										} catch {
											void error('could not get autostart status');
										}
									})();
								}
							}
						>
							{t('chk-system-start')}
						</Switch>
					</DropdownItem>
					<DropdownItem
						key='ipc-start'
						isReadOnly
						className='hover:cursor-auto border-none'
						showDivider
					>
						<Switch
							size='sm'
							isSelected={launchConfProps.startIpcOnLaunch}
							onValueChange={
								enabled => {
									void debug(`set startIpcOnLaunch to ${enabled}`);
									setLaunchConfProps(previous => ({...previous, startIpcOnLaunch: enabled}));
								}
							}
						>
							{t('chk-rpc-autostart')}
						</Switch>
					</DropdownItem>
					<DropdownItem
						key='lang-switcher'
						isReadOnly
						className='hover:cursor-auto border-none'
					>
						<LanguageSwitcher />
					</DropdownItem>
					<DropdownItem
						key='theme-switcher'
						isReadOnly
						className='hover:cursor-auto border-none'
					>
						<ThemeSwitcher />
					</DropdownItem>
					<DropdownItem
						key='meta-info'
						isReadOnly
						className='hover:cursor-auto border-none select-none'
					>
						<p className='text-xs text-default-500 dark:text-default-400 select-none'>Copyright © {new Date().getFullYear()} Orphoros</p>
					</DropdownItem>
				</DropdownSection>
			</DropdownMenu>
		</Dropdown>
	);
}
