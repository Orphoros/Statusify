import React, {useEffect} from 'react';
import {NumberInput, Switch} from '@heroui/react';
import {useTranslation} from 'react-i18next';
import {validateNumberInput} from '@/lib';
import {MenuOptionBuilder, useTauriContext} from '@/context';
import {MudaContextMenu} from '@/components/muda';

export default function PartyOptionForm() {
	const {osType, setIsSessionRunning, isSessionRunning, ipcProps, setIpcProps} = useTauriContext();

	const {t: errorTranslator} = useTranslation('lib-digit-validator');
	const {t: contextMenuTranslator} = useTranslation('lib-ctx-menu');
	const {t: rpcHandlerTranslator} = useTranslation('lib-rpc-handle');
	const {t} = useTranslation('cpt-otp-party');

	const minHelper = validateNumberInput({
		t: errorTranslator,
		text: ipcProps.partySize?.toString(),
		min: 1,
		max: ipcProps.partyMax,
	});
	const maxHelper = validateNumberInput({
		t: errorTranslator,
		text: ipcProps.partyMax?.toString(),
		min: 1,
		max: 100,
	});

	useEffect(() => {
		setIpcProps(previous => ({...previous, partyError: minHelper.error || maxHelper.error}));
	}, [minHelper.error, maxHelper.error]);

	return (
		<div>
			<p className='mb-5 capitalize'>{t('lbl-title')}</p>
			<div className='flex gap-6'>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.partySize?.toString())
						.addCut(ipcProps.partySize?.toString(), () => {
							setIpcProps(previous => ({...previous, partySize: 1}));
						})
						.addPaste(text => {
							const parsed = Number(/^[+\-]?\d+/v.exec(text?.trimStart() ?? '')?.[0]);
							if (Number.isNaN(parsed)) {
								return;
							}

							setIpcProps(previous => ({...previous, partySize: parsed}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, partyEnabled: !ipcProps.partyEnabled}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<NumberInput
						variant='bordered'
						isClearable
						hideStepper
						label={t('inp-party-size')}
						placeholder='1'
						value={ipcProps.partySize}
						errorMessage={minHelper.text}
						isInvalid={minHelper.error}
						color={minHelper.color}
						isDisabled={ipcProps.idError! || !ipcProps.stateEnabled || !ipcProps.detailsEnabled}
						className='h-11'
						labelPlacement='outside'
						size='sm'
						width='100%'
						minValue={1}
						maxValue={100}
						onValueChange={event2 => {
							setIpcProps(previous => ({...previous, partySize: event2}));
						}}
					/>
				</MudaContextMenu>
				<MudaContextMenu className='w-full' menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.partyMax?.toString())
						.addCut(ipcProps.partyMax?.toString(), () => {
							setIpcProps(previous => ({...previous, partyMax: 1}));
						})
						.addPaste(text => {
							const parsed = Number(/^[+\-]?\d+/v.exec(text?.trimStart() ?? '')?.[0]);
							if (Number.isNaN(parsed)) {
								return;
							}

							setIpcProps(previous => ({...previous, partyMax: parsed}));
						})
						.addSeparator()
						.addToggleDisableOption(() => {
							setIpcProps(previous => ({...previous, partyEnabled: !ipcProps.partyEnabled}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<NumberInput
						variant='bordered'
						isClearable
						hideStepper
						label={t('inp-party-max')}
						placeholder='1'
						value={ipcProps.partyMax}
						errorMessage={maxHelper.text}
						color={maxHelper.color}
						isInvalid={maxHelper.error}
						isDisabled={ipcProps.idError! || !ipcProps.stateEnabled || !ipcProps.detailsEnabled}
						className='h-11'
						labelPlacement='outside'
						size='sm'
						width='100%'
						minValue={1}
						maxValue={100}
						onValueChange={event2 => {
							setIpcProps(previous => ({...previous, partyMax: event2}));
						}}
					/>
				</MudaContextMenu>

				<Switch className='self-start mt-6' isSelected={ipcProps.partyEnabled} isDisabled={ipcProps.idError! || !ipcProps.stateEnabled || !ipcProps.detailsEnabled} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, partyEnabled: enabled}));
					}
				}/>
			</div>
		</div>
	);
}
