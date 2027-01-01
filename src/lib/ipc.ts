import {invoke} from '@tauri-apps/api/core';
import {ask, message} from '@tauri-apps/plugin-dialog';
import {debug} from '@tauri-apps/plugin-log';
import {type TFunction} from 'i18next';
import {
	showButton,
	showButton2,
	showCurrentTime,
	showDetails,
	showGivenTime,
	showLargeImage,
	showLargeImageText,
	showParty,
	showSmallImage,
	showSmallImageText,
	showState,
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

	if (showButton(ipcProperties)) {
		buttons.push([ipcProperties.buttonText, ipcProperties.buttonProtocol! + ipcProperties.buttonUrl]);
	}

	if (showButton2(ipcProperties)) {
		buttons.push([ipcProperties.button2Text, ipcProperties.button2Protocol! + ipcProperties.button2Url]);
	}

	const party = showParty(ipcProperties) ? [ipcProperties.partySize, ipcProperties.partyMax] : undefined;
	const state = showState(ipcProperties) ? ipcProperties.state : undefined;
	const details = showDetails(ipcProperties) ? ipcProperties.details : undefined;
	const largeImage = showLargeImage(ipcProperties) ? ipcProperties.largeImage : undefined;
	const largeImageText = showLargeImageText(ipcProperties) ? ipcProperties.largeImageTooltip : undefined;
	const smallImage = showSmallImage(ipcProperties) ? ipcProperties.smallImage : undefined;
	const smallImageText = showSmallImageText(ipcProperties) ? ipcProperties.smallImageTooltip : undefined;

	let startTime: number | undefined;

	if (showGivenTime(ipcProperties)) {
		startTime = ipcProperties.timeAsStart;
	} else if (showCurrentTime(ipcProperties)) {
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
