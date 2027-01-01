import React, {useEffect} from 'react';
import {Button, ButtonGroup, Input} from '@heroui/react';
import {save, open, message} from '@tauri-apps/plugin-dialog';
import {debug} from '@tauri-apps/plugin-log';
import {readTextFile, writeTextFile} from '@tauri-apps/plugin-fs';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {
	faFolderOpen,
	faSave,
} from '@fortawesome/free-regular-svg-icons';
import {useTranslation} from 'react-i18next';
import {MenuOptionBuilder, useTauriContext} from '@/context';
import {isFormCorrect, validateNumberInput} from '@/lib';
import {MudaContextMenu} from '@/components/muda';

export default function AppOptionForm() {
	const {ipcProps, setIpcProps, osType, setIsSessionRunning, isSessionRunning} = useTauriContext();
	const {t: errorTranslator} = useTranslation('lib-digit-validator');
	const {t: contextMenuTranslator} = useTranslation('lib-ctx-menu');
	const {t: rpcHandlerTranslator} = useTranslation('lib-rpc-handle');
	const {t} = useTranslation('cpt-otp-app');

	const helper = validateNumberInput({
		t: errorTranslator,
		text: ipcProps.id,
		required: true,
	});

	useEffect(() => {
		setIpcProps(previous => ({...previous, idError: helper.error}));
	}, [ipcProps.id, helper.error]);

	return (
		<div>
			<p className='capitalize'>{t('lbl-title')}</p>
			<div className='flex items-center justify-center mt-2 gap-2 h-[4.5rem]'>
				<MudaContextMenu menuItems={
					() => new MenuOptionBuilder(contextMenuTranslator, osType)
						.addCopy(ipcProps.id)
						.addCut(ipcProps.id, () => {
							setIpcProps(previous => ({...previous, id: ''}));
						})
						.addPaste(localValue => {
							setIpcProps(previous => ({...previous, id: localValue}));
						})
						.addSeparator()
						.addStartIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning, ipcProps)
						.addStopIpc(rpcHandlerTranslator, isSessionRunning, setIsSessionRunning)
						.build()
				}>
					<Input
						isRequired
						className='max-w-[11.5rem] h-[4.5rem]'
						size='sm'
						defaultValue={ipcProps.id}
						label={t('inp-app-id')}
						key='primary'
						color={helper.color}
						isInvalid={helper.error}
						errorMessage={helper.text}
						value={ipcProps.id}
						onChange={event2 => {
							const {value} = event2.target;
							setIpcProps(previous => ({...previous, id: value}));
						}}
					/>
				</MudaContextMenu>
				<ButtonGroup size='sm' className='mb-6'>
					<Button
						disableRipple
						onPress={() => {
							void (async () => {
								try {
									const filePath = await open({
										title: t('dlg-import-title'),
										multiple: false,
										filters: [{
											name: 'presence',
											extensions: ['rpc'],
										}],
									});
									if (filePath === null || filePath === '') {
										return;
									}

									const contents = await readTextFile(filePath);
									if (contents === '') {
										return;
									}

									setIpcProps({
										...ipcProps,
										name: '',
										nameEnabled: false,
										nameError: false,
										...(JSON.parse(contents) as typeof ipcProps),
									});
								} catch (error) {
									void message(t('popup-open-fail'), {title: 'Statusify', kind: 'error'});
									void debug(`error reading .rpc file: ${error}`);
								}
							})();
						}}
					>
						<FontAwesomeIcon icon={faFolderOpen} />{t('btn-import')}
					</Button>
					<Button
						disableRipple
						isDisabled={!isFormCorrect(ipcProps)}
						onPress={() => {
							void (async () => {
								try {
									const filePath = await save({
										title: t('dlg-export-title'),
										filters: [{
											name: 'presence',
											extensions: ['rpc'],
										}],
									});

									if (filePath === null || filePath === '') {
										return;
									}

									await writeTextFile(filePath, JSON.stringify(ipcProps));
								} catch (error) {
									void message(t('popup-save-fail'), {title: 'Statusify', kind: 'error'});
									void debug(`error writing .rpc file: ${error}`);
								}
							})();
						}}
					>
						<FontAwesomeIcon icon={faSave} />{t('btn-export')}
					</Button>
				</ButtonGroup>
			</div>
		</div>
	);
}
