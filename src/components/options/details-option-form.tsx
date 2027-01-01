import React, {useEffect} from 'react';
import {Input, Switch} from '@heroui/react';
import {useTranslation} from 'react-i18next';
import {hasText, validateTextInput} from '@/lib';
import {MenuOptionBuilder, useTauriContext} from '@/context';
import {MudaContextMenu} from '@/components/muda';

export default function DetailsOptionForm() {
	const {osType, isSessionRunning, setIsSessionRunning, ipcProps, setIpcProps} = useTauriContext();

	const {t: errorTranslator} = useTranslation('lib-str-validator');
	const {t: contextMenuTranslator} = useTranslation('lib-ctx-menu');
	const {t: rpcHandlerTranslator} = useTranslation('lib-rpc-handle');
	const {t} = useTranslation('cpt-otp-details');

	const nameHelper = validateTextInput({t: errorTranslator, prop: ipcProps.name, maxStrLength: 20});
	const detailsHelper = validateTextInput({t: errorTranslator, prop: ipcProps.details, maxStrLength: 35});
	const stateHelper = validateTextInput({t: errorTranslator, prop: ipcProps.state, maxStrLength: 20});

	useEffect(() => {
		setIpcProps(previous => ({
			...previous,
			nameError: nameHelper.error,
			detailsError: detailsHelper.error,
			stateError: stateHelper.error,
		}));
	}, [nameHelper.error, detailsHelper.error, stateHelper.error]);

	return (
		<div>
			<p className='mb-5 capitalize'>{t('lbl-title')}</p>
			<div className='flex gap-6 mb-2'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.name)
						.addCut(ipcProps.name, () => {
							setIpcProps(previous => ({...previous, name: '', nameEnabled: false}));
						})
						.addPaste(text => {
							setIpcProps(previous => ({...previous, name: text?.slice(0, 20), nameEnabled: hasText(text?.slice(0, 20))}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, nameEnabled: !ipcProps.nameEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, name: '', nameEnabled: false}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						className='h-11'
						size='sm'
						isClearable
						maxLength={20}
						aria-label={t('inp-name')}
						placeholder={t('inp-plh-name')}
						value={ipcProps.name ?? ''}
						width='100%'
						labelPlacement='outside'
						errorMessage={nameHelper.text}
						isInvalid={nameHelper.error}
						color={nameHelper.color}
						isDisabled={ipcProps.idError}
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`lowercase ${nameHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-name')}</span>
							</div>
						}
						onClear={() => {
							setIpcProps(previous => ({...previous, name: '', nameEnabled: false}));
						}}
						onChange={event2 => {
							setIpcProps(previous => ({
								...previous,
								name: event2.target.value.slice(0, 20),
								nameEnabled: hasText(event2.target.value.slice(0, 20)),
							}));
						}}
					/>
				</MudaContextMenu>
				<Switch className='self-start mt-0' aria-label={t('inp-name')} isSelected={ipcProps.nameEnabled === true} isDisabled={ipcProps.idError} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, nameEnabled: enabled}));
					}
				}/>
			</div>
			<div className='flex gap-6 mb-2'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.details)
						.addCut(ipcProps.details, () => {
							setIpcProps(previous => ({...previous, details: '', detailsEnabled: false}));
						})
						.addPaste(text => {
							setIpcProps(previous => ({...previous, details: text, detailsEnabled: hasText(text)}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, detailsEnabled: !ipcProps.detailsEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, details: '', detailsEnabled: false}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						className='h-11'
						size='sm'
						isClearable
						placeholder={t('inp-plh-details')}
						value={ipcProps.details}
						width='100%'
						labelPlacement='outside'
						errorMessage={detailsHelper.text}
						isInvalid={detailsHelper.error}
						color={detailsHelper.color}
						isDisabled={ipcProps.idError}
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`lowercase ${detailsHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-details')}</span>
							</div>
						}
						onClear={() => {
							setIpcProps(previous => ({...previous, details: '', detailsEnabled: false}));
						}}
						onChange={event2 => {
							setIpcProps(previous => ({
								...previous,
								details: event2.target.value,
								detailsEnabled: hasText(event2.target.value),
								stateEnabled: hasText(ipcProps.state),
							}));
						}}
					/>
				</MudaContextMenu>
				<Switch className='self-start mt-0' isSelected={ipcProps.detailsEnabled} isDisabled={ipcProps.idError} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, detailsEnabled: enabled}));
					}
				}/>
			</div>
			<div className='flex gap-6'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.state)
						.addCut(ipcProps.state, () => {
							setIpcProps(previous => ({...previous, state: '', stateEnabled: false}));
						})
						.addPaste(text => {
							setIpcProps(previous => ({...previous, state: text, stateEnabled: hasText(text)}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, stateEnabled: !ipcProps.stateEnabled}));
						})
						.addClearOption(() => {
							setIpcProps(previous => ({...previous, state: '', stateEnabled: false}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						variant='bordered'
						className='h-11'
						size='sm'
						isClearable
						value={ipcProps.state}
						placeholder={t('inp-plh-state')}
						isInvalid={stateHelper.error}
						errorMessage={stateHelper.text}
						color={stateHelper.color}
						width='100%'
						labelPlacement='outside'
						startContent={
							<div className='pointer-events-none flex shrink-0 items-center w-11'>
								<span className={`lowercase ${stateHelper.error ? 'text-danger-500' : 'text-default-400'} text-small`}>{t('inp-state')}</span>
							</div>
						}
						isDisabled={ipcProps.idError! || !ipcProps.detailsEnabled || !hasText(ipcProps.details)}
						onClear={() => {
							setIpcProps(previous => ({...previous, state: '', stateEnabled: false}));
						}}
						onChange={event2 => {
							setIpcProps(previous => ({...previous, state: event2.target.value, stateEnabled: hasText(event2.target.value)}));
						}}
					/>
				</MudaContextMenu>
				<Switch className='self-start mt-0' isSelected={ipcProps.stateEnabled} isDisabled={ipcProps.idError! || !ipcProps.detailsEnabled || !hasText(ipcProps.details)} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, stateEnabled: enabled}));
					}
				}/>
			</div>
		</div>
	);
}
