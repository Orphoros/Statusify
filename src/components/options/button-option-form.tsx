import React, {useEffect} from 'react';
import {Input, Switch} from '@heroui/react';
import {useTranslation} from 'react-i18next';
import {isWebsiteUrl} from '@/types/natives';
import {hasText, validateTextInput, validateUrlInput} from '@/lib';
import {MenuOptionBuilder, useTauriContext} from '@/context';
import {MudaContextMenu} from '@/components/muda';

export default function ButtonOptionForm() {
	const {isSessionRunning, setIsSessionRunning, ipcProps, setIpcProps, osType} = useTauriContext();

	const {t: errorTranslator} = useTranslation('lib-str-validator');
	const {t: contextMenuTranslator} = useTranslation('lib-ctx-menu');
	const {t: rpcHandlerTranslator} = useTranslation('lib-rpc-handle');
	const {t} = useTranslation('cpt-opt-btn');

	const buttonUrlHelper = validateUrlInput(errorTranslator, ipcProps.buttonUrl);
	const buttonTextHelper = validateTextInput({t: errorTranslator, prop: ipcProps.buttonText, maxStrLength: 20});

	const button2UrlHelper = validateUrlInput(errorTranslator, ipcProps.button2Url);
	const button2TextHelper = validateTextInput({t: errorTranslator, prop: ipcProps.button2Text, maxStrLength: 20});

	const handleUrlProtocol = (path: string, defaultProtocol = 'https'): [string, string] => {
		if (isWebsiteUrl(path)) {
			const protocol = path.split('://', 1)[0] + '://';
			const url = path.replace('http://', '').replace('https://', '');
			return [protocol, url];
		}

		return [defaultProtocol, path];
	};

	useEffect(() => {
		setIpcProps(previous => ({
			...previous,
			buttonError: buttonUrlHelper.error || buttonTextHelper.error,
			button2Error: button2UrlHelper.error || button2TextHelper.error,
		}));
	}, [buttonUrlHelper.error, buttonTextHelper.error, button2UrlHelper.error, button2TextHelper.error]);

	return (
		<div>
			<p className='capitalize'>{t('lbl-title')}</p>
			<p className='text-primary-500 text-sm mb-5 capitalize'>{t('lbl-subtitle-btn1')}</p>
			<div className='flex gap-6'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.buttonText)
						.addCut(ipcProps.buttonText, () => {
							setIpcProps(previous => ({...previous, buttonText: '', buttonEnabled: false}));
						})
						.addPaste(text => {
							const isEnabled = hasText(text) && hasText(ipcProps.buttonUrl);
							setIpcProps(previous => ({...previous, buttonText: text, buttonEnabled: isEnabled}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, buttonEnabled: !ipcProps.buttonEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, buttonText: '', buttonEnabled: false}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						placeholder={t('input-btn1-plh')}
						isClearable
						width='100%'
						className='h-11'
						labelPlacement='outside'
						size='sm'
						errorMessage={buttonTextHelper.text}
						isInvalid={buttonTextHelper.error}
						color={buttonTextHelper.color}
						isDisabled={ipcProps.idError}
						value={ipcProps.buttonText}
						onClear={() => {
							setIpcProps(previous => ({...previous, buttonText: '', buttonEnabled: false}));
						}}
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`normal-case ${buttonTextHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-btn1')}</span>
							</div>
						}
						onChange={event2 => {
							setIpcProps(previous => ({...previous, buttonText: event2.target.value, buttonEnabled: hasText(event2.target.value) && hasText(ipcProps.buttonUrl)}));
						}}
					/>
				</MudaContextMenu>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.buttonUrl)
						.addCut(ipcProps.buttonUrl, () => {
							setIpcProps(previous => ({...previous, buttonUrl: '', buttonEnabled: false}));
						})
						.addPaste(text => {
							if (text === undefined || text === '') {
								return;
							}

							const [protocol, url] = handleUrlProtocol(text, ipcProps.buttonProtocol);
							const isEnabled = hasText(text) && hasText(ipcProps.buttonText);
							setIpcProps(previous => ({
								...previous,
								buttonProtocol: protocol,
								buttonUrl: url,
								buttonEnabled: isEnabled,
							}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, buttonEnabled: !ipcProps.buttonEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, buttonUrl: '', buttonEnabled: false}));
						})
						.addOpenInBrowser((ipcProps.buttonUrl ?? '') === '' ? undefined : `${ipcProps.buttonProtocol}${ipcProps.buttonUrl}`)
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						isClearable
						width='100%'
						className='h-11'
						labelPlacement='outside'
						size='sm'
						color={buttonUrlHelper.color}
						isInvalid={buttonUrlHelper.error}
						errorMessage={buttonUrlHelper.text}
						isDisabled={ipcProps.idError}
						value={ipcProps.buttonUrl}
						onClear={() => {
							setIpcProps(previous => ({...previous, buttonUrl: '', buttonEnabled: false}));
						}}
						startContent={
							<div className='pointer-events-none flex items-center w-11'>
								<span className={`${buttonUrlHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{ipcProps.buttonProtocol}</span>
							</div>
						}
						onChange={event2 => {
							const {value} = event2.target;
							const [protocol, url] = handleUrlProtocol(value, ipcProps.buttonProtocol);

							setIpcProps(previous => ({
								...previous,
								buttonProtocol: protocol,
								buttonUrl: url,
								buttonEnabled: hasText(value) && hasText(ipcProps.buttonText),
							}));
						}}
					/>
				</MudaContextMenu>
				<Switch className='self-start mt-0' isSelected={ipcProps.buttonEnabled} isDisabled={ipcProps.idError} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, buttonEnabled: enabled}));
					}
				}/>
			</div>

			<p className='text-primary-500 text-sm mb-5 capitalize'>{t('lbl-subtitle-btn2')}</p>
			<div className='flex gap-6'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.button2Text)
						.addCut(ipcProps.button2Text, () => {
							setIpcProps(previous => ({...previous, button2Text: '', button2Enabled: false}));
						})
						.addPaste(text => {
							const isEnabled = hasText(text) && hasText(ipcProps.button2Url);
							setIpcProps(previous => ({...previous, button2Text: text, button2Enabled: isEnabled}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, button2Enabled: !ipcProps.button2Enabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, button2Text: '', button2Enabled: false}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						placeholder={t('input-btn2-plh')}
						isClearable
						width='100%'
						className='h-11'
						labelPlacement='outside'
						size='sm'
						errorMessage={button2TextHelper.text}
						isInvalid={button2TextHelper.error}
						color={button2TextHelper.color}
						isDisabled={ipcProps.idError}
						value={ipcProps.button2Text}
						onClear={() => {
							setIpcProps(previous => ({...previous, button2Text: '', button2Enabled: false}));
						}}
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`normal-case ${button2TextHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-btn2')}</span>
							</div>
						}
						onChange={event2 => {
							setIpcProps(previous => ({...previous, button2Text: event2.target.value, button2Enabled: hasText(event2.target.value) && hasText(ipcProps.button2Url)}));
						}}
					/>
				</MudaContextMenu>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.button2Url)
						.addCut(ipcProps.button2Url, () => {
							setIpcProps(previous => ({...previous, button2Url: '', button2Enabled: false}));
						})
						.addPaste(text => {
							if (text === undefined || text === '') {
								return;
							}

							const [protocol, url] = handleUrlProtocol(text, ipcProps.button2Protocol);
							const isEnabled = hasText(text) && hasText(ipcProps.button2Text);
							setIpcProps(previous => ({
								...previous,
								button2Protocol: protocol,
								button2Url: url,
								button2Enabled: isEnabled,
							}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, button2Enabled: !ipcProps.button2Enabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, button2Url: '', button2Enabled: false}));
						})
						.addOpenInBrowser((ipcProps.button2Url ?? '') === '' ? undefined : `${ipcProps.button2Protocol}${ipcProps.button2Url}`)
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						isClearable
						width='100%'
						className='h-11'
						labelPlacement='outside'
						size='sm'
						color={button2UrlHelper.color}
						isInvalid={button2UrlHelper.error}
						errorMessage={button2UrlHelper.text}
						isDisabled={ipcProps.idError}
						value={ipcProps.button2Url}
						onClear={() => {
							setIpcProps(previous => ({...previous, button2Url: '', button2Enabled: false}));
						}}
						startContent={
							<div className='pointer-events-none flex items-center w-11'>
								<span className={`${button2UrlHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{ipcProps.button2Protocol}</span>
							</div>
						}
						onChange={event2 => {
							const {value} = event2.target;
							const [protocol, url] = handleUrlProtocol(value, ipcProps.button2Protocol);

							setIpcProps(previous => ({
								...previous,
								button2Protocol: protocol,
								button2Url: url,
								button2Enabled: hasText(value) && hasText(ipcProps.button2Text),
							}));
						}}
					/>
				</MudaContextMenu>
				<Switch className='self-start mt-0' isSelected={ipcProps.button2Enabled} isDisabled={ipcProps.idError} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, button2Enabled: enabled}));
					}
				}/>
			</div>
		</div>
	);
}
