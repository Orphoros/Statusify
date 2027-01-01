import {type IpcProperties} from '@/types';

export const showParty = (ipcProperties: IpcProperties) => showState(ipcProperties) && (ipcProperties.partyMax ?? -1) > 0 && (ipcProperties.partySize ?? -1) >= 0 && ipcProperties.partyMax! >= ipcProperties.partySize! && (ipcProperties.partyEnabled === true) && !ipcProperties.partyError;
export const showCurrentTime = (ipcProperties: IpcProperties) => !ipcProperties.idError && (ipcProperties.timeAsStart ?? 0) > 0 && (ipcProperties.timeIsCurrent === true) && (ipcProperties.timeEnabled === true);
export const showGivenTime = (ipcProperties: IpcProperties) => !ipcProperties.idError && (ipcProperties.timeAsStart ?? 0) > 0 && !ipcProperties.timeIsCurrent && (ipcProperties.timeEnabled === true);
export const showState = (ipcProperties: IpcProperties) => showDetails(ipcProperties) && (ipcProperties.stateEnabled === true) && !ipcProperties.stateError && ((ipcProperties.state ?? '') !== '');
export const showDetails = (ipcProperties: IpcProperties) => !ipcProperties.idError && (ipcProperties.detailsEnabled === true) && !ipcProperties.detailsError && ((ipcProperties.details ?? '') !== '');
export const showLargeImage = (ipcProperties: IpcProperties) => !ipcProperties.idError && !ipcProperties.largeImageUrlError && (ipcProperties.largeImageEnabled === true) && ((ipcProperties.largeImage ?? '') !== '');
export const showSmallImage = (ipcProperties: IpcProperties) => showLargeImage(ipcProperties) && !ipcProperties.smallImageUrlError && (ipcProperties.smallImageEnabled === true) && ((ipcProperties.smallImage ?? '') !== '');
export const showButton = (ipcProperties: IpcProperties) => !ipcProperties.idError && (ipcProperties.buttonEnabled === true) && !ipcProperties.buttonError && ((ipcProperties.buttonUrl ?? '') !== '') && ((ipcProperties.buttonText ?? '') !== '');
export const showButton2 = (ipcProperties: IpcProperties) => !ipcProperties.idError && (ipcProperties.button2Enabled === true) && !ipcProperties.button2Error && ((ipcProperties.button2Url ?? '') !== '') && ((ipcProperties.button2Text ?? '') !== '');
export const showSmallImageText = (ipcProperties: IpcProperties) => showSmallImage(ipcProperties) && (ipcProperties.smallImageTooltipEnabled === true) && ((ipcProperties.smallImageTooltip ?? '') !== '') && !ipcProperties.smallImageTooltipError;
export const showLargeImageText = (ipcProperties: IpcProperties) => showLargeImage(ipcProperties) && (ipcProperties.largeImageTooltipEnabled === true) && ((ipcProperties.largeImageTooltip ?? '') !== '') && !ipcProperties.largeImageTooltipError;

export const isFormCorrect = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& !ipcProperties.partyError
	&& !ipcProperties.stateError
	&& !ipcProperties.buttonError
	&& !ipcProperties.detailsError
	&& !ipcProperties.largeImageUrlError
	&& !ipcProperties.smallImageUrlError
	&& !ipcProperties.largeImageTooltipError
	&& !ipcProperties.smallImageTooltipError;
