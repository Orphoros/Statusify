import React, {useEffect} from 'react';
import {Input, Switch} from '@heroui/react';
import {useTranslation} from 'react-i18next';
import {hasText, validateTextInput} from '@/lib';
import {MenuOptionBuilder, useTauriContext} from '@/context';
import {MudaContextMenu} from '@/components/muda';

export default function ImageOptionForm() {
	const {osType, setIsSessionRunning, isSessionRunning, ipcProps, setIpcProps} = useTauriContext();

	const {t: errorTranslator} = useTranslation('lib-str-validator');
	const {t: contextMenuTranslator} = useTranslation('lib-ctx-menu');
	const {t: rpcHandlerTranslator} = useTranslation('lib-rpc-handle');
	const {t} = useTranslation('cpt-opt-image');

	const largeImageTooltipHelper = validateTextInput({t: errorTranslator, prop: ipcProps.largeImageTooltip, maxStrLength: 20});
	const smallImageTooltipHelper = validateTextInput({t: errorTranslator, prop: ipcProps.smallImageTooltip, maxStrLength: 20});
	const largeImageUrlHelper = validateTextInput({t: errorTranslator, prop: ipcProps.largeImage, maxStrLength: 255});
	const smallImageUrlHelper = validateTextInput({t: errorTranslator, prop: ipcProps.smallImage, maxStrLength: 255});

	useEffect(() => {
		setIpcProps(previous => ({
			...previous,
			largeImageTooltipError: largeImageTooltipHelper.error,
			smallImageTooltipError: smallImageTooltipHelper.error,
			largeImageUrlError: largeImageUrlHelper.error,
			smallImageUrlError: smallImageUrlHelper.error,
		}));
	}, [largeImageTooltipHelper.error, smallImageTooltipHelper.error, largeImageUrlHelper.error, smallImageUrlHelper.error]);

	return (
		<div>
			<p className='capitalize'>{t('lbl-title')}</p>
			<p className='text-primary-500 text-sm mb-5 capitalize'>{t('lbl-subtitle-li')}</p>
			<div className='flex gap-6 mb-2'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.largeImage)
						.addCut(ipcProps.largeImage, () => {
							setIpcProps(previous => ({...previous, largeImage: '', largeImageEnabled: false}));
						})
						.addPaste(text => {
							setIpcProps(previous => ({...previous, largeImage: text, largeImageEnabled: hasText(text)}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, largeImageEnabled: !ipcProps.largeImageEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, largeImage: '', largeImageEnabled: false}));
						})
						.addOpenInBrowser(ipcProps.largeImage)
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						isClearable
						placeholder={t('input-li-plh')}
						className='h-11'
						labelPlacement='outside'
						size='sm'
						width='100%'
						value={ipcProps.largeImage}
						isDisabled={ipcProps.idError}
						errorMessage={largeImageUrlHelper.text}
						isInvalid={largeImageUrlHelper.error}
						color={largeImageUrlHelper.color}
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`${largeImageUrlHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-li')}</span>
							</div>
						}
						onClear={() => {
							setIpcProps(previous => ({...previous, largeImage: '', largeImageEnabled: false}));
						}}
						onChange={event2 => {
							setIpcProps(previous => ({...previous, largeImage: event2.target.value, largeImageEnabled: hasText(event2.target.value)}));
						}}
					/>
				</MudaContextMenu>
				<Switch className='self-start mt-0' isSelected={ipcProps.largeImageEnabled} isDisabled={ipcProps.idError} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, largeImageEnabled: enabled}));
					}
				}/>
			</div>
			<div className='flex gap-6'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.largeImageTooltip)
						.addCut(ipcProps.largeImageTooltip, () => {
							setIpcProps(previous => ({...previous, largeImageTooltip: '', largeImageTooltipEnabled: false}));
						})
						.addPaste(text => {
							setIpcProps(previous => ({...previous, largeImageTooltip: text, largeImageTooltipEnabled: hasText(text)}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, largeImageTooltipEnabled: !ipcProps.largeImageTooltipEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, largeImageTooltip: '', largeImageTooltipEnabled: false}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						isClearable
						placeholder={t('inp-li-tooltip-plh')}
						className='h-11'
						labelPlacement='outside'
						size='sm'
						errorMessage={largeImageTooltipHelper.text}
						isInvalid={largeImageTooltipHelper.error}
						color={largeImageTooltipHelper.color}
						width='100%'
						value={ipcProps.largeImageTooltip}
						isDisabled={ipcProps.idError! || !ipcProps.largeImageEnabled}
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`lowercase ${largeImageTooltipHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-li-tooltip')}</span>
							</div>
						}
						onClear={() => {
							setIpcProps(previous => ({...previous, largeImageTooltip: '', largeImageTooltipEnabled: false}));
						}}
						onChange={event2 => {
							setIpcProps(previous => ({...previous, largeImageTooltip: event2.target.value, largeImageTooltipEnabled: hasText(event2.target.value)}));
						}}
					/>
				</MudaContextMenu>
				<div>
					<Switch className='self-start mt-0' isSelected={ipcProps.largeImageTooltipEnabled} isDisabled={ipcProps.idError! || !ipcProps.largeImageEnabled} onValueChange={
						enabled => {
							setIpcProps(previous => ({...previous, largeImageTooltipEnabled: enabled}));
						}
					}/>
				</div>
			</div>
			<p className='text-primary-500 text-sm mb-5 mt-2 capitalize'>{t('lbl-subtitle-si')}</p>
			<div className='flex gap-6 mb-2'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.smallImage)
						.addCut(ipcProps.smallImage, () => {
							setIpcProps(previous => ({...previous, smallImage: '', smallImageEnabled: false}));
						})
						.addPaste(text => {
							setIpcProps(previous => ({...previous, smallImage: text, smallImageEnabled: hasText(text)}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, smallImageEnabled: !ipcProps.smallImageEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, smallImage: '', smallImageEnabled: false}));
						})
						.addOpenInBrowser(ipcProps.smallImage)
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						isClearable
						className='h-11'
						labelPlacement='outside'
						size='sm'
						placeholder={t('input-si-plh')}
						width='100%'
						value={ipcProps.smallImage}
						isDisabled={ipcProps.idError! || !ipcProps.largeImageEnabled}
						errorMessage={smallImageUrlHelper.text}
						isInvalid={smallImageUrlHelper.error}
						color={smallImageUrlHelper.color}
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`lowercase ${smallImageUrlHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-si')}</span>
							</div>
						}
						onClear={() => {
							setIpcProps(previous => ({...previous, smallImage: '', smallImageEnabled: false}));
						}}
						onChange={event2 => {
							setIpcProps(previous => ({...previous, smallImage: event2.target.value, smallImageEnabled: hasText(event2.target.value)}));
						}}
					/>
				</MudaContextMenu>
				<Switch className='self-start mt-0' isSelected={ipcProps.smallImageEnabled} isDisabled={ipcProps.idError! || !ipcProps.largeImageEnabled} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, smallImageEnabled: enabled}));
					}
				}/>
			</div>
			<div className='flex gap-6'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.smallImageTooltip)
						.addCut(ipcProps.smallImageTooltip, () => {
							setIpcProps(previous => ({...previous, smallImageTooltip: '', smallImageTooltipEnabled: false}));
						})
						.addPaste(text => {
							setIpcProps(previous => ({...previous, smallImageTooltip: text, smallImageTooltipEnabled: hasText(text)}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, smallImageTooltipEnabled: !ipcProps.smallImageTooltipEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, smallImageTooltip: '', smallImageTooltipEnabled: false}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						isClearable
						placeholder={t('inp-si-tooltip-plh')}
						className='h-11'
						labelPlacement='outside'
						size='sm'
						width='100%'
						errorMessage={smallImageTooltipHelper.text}
						color={smallImageTooltipHelper.color}
						isInvalid={smallImageTooltipHelper.error}
						value={ipcProps.smallImageTooltip}
						isDisabled={ipcProps.idError! || !ipcProps.largeImageEnabled || !ipcProps.smallImageEnabled}
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`lowercase ${smallImageTooltipHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-si-tooltip')}</span>
							</div>
						}
						onClear={() => {
							setIpcProps(previous => ({...previous, smallImageTooltip: '', smallImageTooltipEnabled: false}));
						}}
						onChange={event2 => {
							setIpcProps(previous => ({...previous, smallImageTooltip: event2.target.value, smallImageTooltipEnabled: hasText(event2.target.value)}));
						}}
					/>
				</MudaContextMenu>
				<Switch className='self-start mt-0' isSelected={ipcProps.smallImageTooltipEnabled}
					isDisabled={ipcProps.idError! || !ipcProps.largeImageEnabled || !ipcProps.smallImageEnabled} onValueChange={
						enabled => {
							setIpcProps(previous => ({...previous, smallImageTooltipEnabled: enabled}));
						}
					}/>
			</div>
		</div>
	);
}
