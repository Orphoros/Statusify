import {type IpcProperties} from '@/types';

export const shouldShowParty = (ipcProperties: IpcProperties) =>
	shouldShowState(ipcProperties)
	&& (ipcProperties.partyMax ?? -1) > 0
	&& (ipcProperties.partySize ?? -1) >= 0
	&& ipcProperties.partyMax! >= ipcProperties.partySize!
	&& (ipcProperties.partyEnabled === true)
	&& !ipcProperties.partyError;
export const shouldShowCurrentTime = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& (ipcProperties.timeAsStart ?? 0) > 0
	&& (ipcProperties.timeIsCurrent === true)
	&& (ipcProperties.timeEnabled === true);
export const shouldShowGivenTime = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& (ipcProperties.timeAsStart ?? 0) > 0
	&& !ipcProperties.timeIsCurrent
	&& (ipcProperties.timeEnabled === true);
export const shouldShowState = (ipcProperties: IpcProperties) =>
	shouldShowDetails(ipcProperties)
	&& (ipcProperties.stateEnabled === true)
	&& !ipcProperties.stateError
	&& ((ipcProperties.state ?? '') !== '');
export const shouldShowName = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& (ipcProperties.nameEnabled === true)
	&& !ipcProperties.nameError
	&& ((ipcProperties.name ?? '').trim() !== '')
	&& ((ipcProperties.name ?? '').trim().length <= 20);
export const shouldShowDetails = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& (ipcProperties.detailsEnabled === true)
	&& !ipcProperties.detailsError
	&& ((ipcProperties.details ?? '') !== '');
export const shouldShowLargeImage = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& !ipcProperties.largeImageUrlError
	&& (ipcProperties.largeImageEnabled === true)
	&& ((ipcProperties.largeImage ?? '') !== '');
export const shouldShowSmallImage = (ipcProperties: IpcProperties) =>
	shouldShowLargeImage(ipcProperties)
	&& !ipcProperties.smallImageUrlError
	&& (ipcProperties.smallImageEnabled === true)
	&& ((ipcProperties.smallImage ?? '') !== '');
export const shouldShowButton = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& (ipcProperties.buttonEnabled === true)
	&& !ipcProperties.buttonError
	&& ((ipcProperties.buttonUrl ?? '') !== '')
	&& ((ipcProperties.buttonText ?? '') !== '');
export const shouldShowButton2 = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& (ipcProperties.button2Enabled === true)
	&& !ipcProperties.button2Error
	&& ((ipcProperties.button2Url ?? '') !== '')
	&& ((ipcProperties.button2Text ?? '') !== '');
export const shouldShowSmallImageText = (ipcProperties: IpcProperties) =>
	shouldShowSmallImage(ipcProperties)
	&& (ipcProperties.smallImageTooltipEnabled === true)
	&& ((ipcProperties.smallImageTooltip ?? '') !== '')
	&& !ipcProperties.smallImageTooltipError;
export const shouldShowLargeImageText = (ipcProperties: IpcProperties) =>
	shouldShowLargeImage(ipcProperties)
	&& (ipcProperties.largeImageTooltipEnabled === true)
	&& ((ipcProperties.largeImageTooltip ?? '') !== '')
	&& !ipcProperties.largeImageTooltipError;

export const isFormCorrect = (ipcProperties: IpcProperties) =>
	!ipcProperties.idError
	&& !ipcProperties.partyError
	&& !ipcProperties.stateError
	&& !ipcProperties.buttonError
	&& (!ipcProperties.nameEnabled || !ipcProperties.nameError)
	&& !ipcProperties.detailsError
	&& !ipcProperties.largeImageUrlError
	&& !ipcProperties.smallImageUrlError
	&& !ipcProperties.largeImageTooltipError
	&& !ipcProperties.smallImageTooltipError;
