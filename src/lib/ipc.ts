import {invoke} from '@tauri-apps/api/core';
import {ask, message} from '@tauri-apps/plugin-dialog';
import {debug} from '@tauri-apps/plugin-log';
import {type TFunction} from 'i18next';
import {
	shouldShowButton,
	shouldShowButton2,
	shouldShowCurrentTime,
	shouldShowDetails,
	shouldShowGivenTime,
	shouldShowLargeImage,
	shouldShowLargeImageText,
	shouldShowParty,
	shouldShowSmallImage,
	shouldShowSmallImageText,
	shouldShowState,
} from './properties.js';
import {type IpcProperties} from '@/types';

enum IpcError {
	ClientCreationErr = 101,
	DiscordConnectionErr = 102,
	ActivitySetErr = 103,
	IpcRecvErr = 104,
	DiscordNotRunning = 105,
	DiscordError = 106,
}

export async function didStartIpc(t: TFunction<'lib-rpc-handle'>, ipcProperties: IpcProperties, shouldDisableConfirmMessage = false): Promise<boolean> {
	void debug('attempting to start RPC');

	const buttons = [];

	if (shouldShowButton(ipcProperties)) {
		buttons.push([ipcProperties.buttonText, ipcProperties.buttonProtocol! + ipcProperties.buttonUrl]);
	}

	if (shouldShowButton2(ipcProperties)) {
		buttons.push([ipcProperties.button2Text, ipcProperties.button2Protocol! + ipcProperties.button2Url]);
	}

	const party = shouldShowParty(ipcProperties) ? [ipcProperties.partySize, ipcProperties.partyMax] : undefined;
	const state = shouldShowState(ipcProperties) ? ipcProperties.state : undefined;
	const details = shouldShowDetails(ipcProperties) ? ipcProperties.details : undefined;
	const largeImage = shouldShowLargeImage(ipcProperties) ? ipcProperties.largeImage : undefined;
	const largeImageText = shouldShowLargeImageText(ipcProperties) ? ipcProperties.largeImageTooltip : undefined;
	const smallImage = shouldShowSmallImage(ipcProperties) ? ipcProperties.smallImage : undefined;
	const smallImageText = shouldShowSmallImageText(ipcProperties) ? ipcProperties.smallImageTooltip : undefined;

	let startTime: number | undefined;

	if (shouldShowGivenTime(ipcProperties)) {
		startTime = ipcProperties.timeAsStart;
	} else if (shouldShowCurrentTime(ipcProperties)) {
		startTime = Date.now();
	} else {
		startTime = undefined;
	}

	try {
		await invoke('start_rpc', {
			id: ipcProperties.id,
			state,
			startTime,
			party,
			buttons,
			details,
			largeImage,
			largeImageText,
			smallImage,
			smallImageText,
		});

		void debug('showing system notification for RPC creation success');
		if (!shouldDisableConfirmMessage) {
			void message(t('popup-rpc-start'), {title: 'Statusify', kind: 'info'});
		}

		return true;
	} catch (error) {
		handleIpcError(t, error as IpcError);

		return false;
	}
}

export async function didStopIpc(t: TFunction<'lib-rpc-handle'>, shouldAskConfirmation = true): Promise<boolean> {
	void debug('attempting to stop RPC...');

	try {
		let isStopConfirmed = true;
		if (shouldAskConfirmation) {
			isStopConfirmed = await ask(t('popup-rpc-stop-confirm'), {title: 'Statusify', kind: 'warning'});
		}

		if (isStopConfirmed) {
			await invoke('stop_rpc');
			void debug('showing system notification for RPC cancelation success');
		}

		void debug(`rpc cancelation confirmed: ${isStopConfirmed ? 'yes' : 'no'}`);

		return isStopConfirmed;
	} catch (error) {
		handleIpcError(t, error as IpcError);

		return true;
	}
}

function handleIpcError(t: TFunction<'lib-rpc-handle'>, error: IpcError): void {
	void debug(`showing system notification for RPC failure: ${error}`);

	switch (error) {
		case IpcError.ClientCreationErr: {
			void message(t('popup-err-101'), {title: 'Statusify', kind: 'error'});
			break;
		}

		case IpcError.DiscordConnectionErr: {
			void message(t('popup-err-102'), {title: 'Statusify', kind: 'error'});
			break;
		}

		case IpcError.ActivitySetErr: {
			void message(t('popup-err-103'), {title: 'Statusify', kind: 'error'});
			break;
		}

		case IpcError.IpcRecvErr: {
			void message(t('popup-err-104'), {title: 'Statusify', kind: 'error'});
			break;
		}

		case IpcError.DiscordNotRunning: {
			void message(t('popup-err-105'), {title: 'Statusify', kind: 'error'});
			break;
		}

		case IpcError.DiscordError: {
			void message(t('popup-err-106'), {title: 'Statusify', kind: 'error'});
			break;
		}
	}
}
