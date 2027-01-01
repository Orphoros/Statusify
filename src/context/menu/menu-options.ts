import {useId} from 'react';
import {type OsType} from '@tauri-apps/plugin-os';
import {readText, writeText} from '@tauri-apps/plugin-clipboard-manager';
import {invoke} from '@tauri-apps/api/core';
import {type TFunction} from 'i18next';
import {
	faCopy,
	faCut,
	faEraser,
	faGlobe,
	faPaste,
	faPlay,
	faStop,
	faToggleOff,
} from '@fortawesome/free-solid-svg-icons';
import {isFormCorrect, didStartIpc, didStopIpc} from '@/lib';
import {type IpcProperties} from '@/types';
import {type Item} from '@/components/muda';

export class MenuOptionBuilder {
	private readonly options: Item[] = [];
	constructor(private readonly t: TFunction<'lib-ctx-menu'>, private readonly osType: OsType | undefined) {}

	addSeparator(): this {
		this.options.at(-1).isSeparator = true;
		return this;
	}

	addCut(text: string | undefined, callback?: () => any): this {
		this.options.push({
			label: this.t('lbl-cut'),
			key: useId(),
			disabled: false,
			icon: faCut,
			shortcut: this.osType === 'macos' ? '⌘ X' : 'Ctrl X',
			onClick() {
				if (text !== undefined && text !== '') {
					void writeText(text);
				}

				if (callback) {
					callback();
				}
			},
		});
		return this;
	}

	addCopy(text: string | undefined, callback?: () => any): this {
		this.options.push({
			label: this.t('lbl-copy'),
			key: useId(),
			disabled: false,
			icon: faCopy,
			shortcut: this.osType === 'macos' ? '⌘ C' : 'Ctrl C',
			onClick() {
				if (text !== undefined && text !== '') {
					void writeText(text);
				}

				if (callback) {
					callback();
				}
			},
		});
		return this;
	}

	addPaste(callback?: (t: string | undefined) => any): this {
		this.options.push({
			label: this.t('lbl-paste'),
			key: useId(),
			disabled: false,
			icon: faPaste,
			shortcut: this.osType === 'macos' ? '⌘ V' : 'Ctrl V',
			onClick() {
				if (callback) {
					void readText().then(t => {
						callback(t);
					});
				}
			},
		});
		return this;
	}

	addOpenInBrowser(url?: string): this {
		this.options.push({
			label: this.t('lbl-open-browser'),
			key: useId(),
			disabled: (url ?? '') === '',
			icon: faGlobe,
			onClick() {
				void invoke('open_url', {url: url!});
			},
		});
		return this;
	}

	addToggleDisableOption(callback?: () => any): this {
		this.options.push({
			label: this.t('lbl-toggle'),
			key: useId(),
			disabled: false,
			icon: faToggleOff,
			onClick() {
				if (callback) {
					callback();
				}
			},
		});
		return this;
	}

	addClearOption(callback?: () => any): this {
		this.options.push({
			label: this.t('lbl-clear'),
			disabled: false,
			icon: faEraser,
			key: useId(),
			onClick() {
				if (callback) {
					callback();
				}
			},
		});
		return this;
	}

	addStartIpc(t: TFunction<'lib-rpc-handle'>, isSessionRunning: boolean, setIsSessionRunning: React.Dispatch<React.SetStateAction<boolean>>,
		ipcProperties: IpcProperties, callback?: () => any): this {
		this.options.push({
			label: this.t('lbl-start'),
			key: useId(),
			disabled: isSessionRunning || (ipcProperties.id ?? '') === '' || !isFormCorrect(ipcProperties),
			icon: faPlay,
			onClick() {
				void didStartIpc(t, ipcProperties, true).then(isSuccess => {
					if (isSuccess) {
						setIsSessionRunning(true);
					}
				});
				if (callback) {
					callback();
				}
			},
		});
		return this;
	}

	addStopIpc(t: TFunction<'lib-rpc-handle'>, isSessionRunning: boolean, setIsSessionRunning: React.Dispatch<React.SetStateAction<boolean>>, callback?: () => any): this {
		this.options.push({
			label: this.t('lbl-stop'),
			disabled: !isSessionRunning,
			icon: faStop,
			key: useId(),
			onClick() {
				void didStopIpc(t, false);
				setIsSessionRunning(false);
				if (callback) {
					callback();
				}
			},
		});
		return this;
	}

	build(): Item[] {
		return this.options;
	}
}
