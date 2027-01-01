import React, {useState} from 'react';
import {
	Checkbox,
	Switch,
	TimeInput,
} from '@heroui/react';
import {Time} from '@internationalized/date';
import {useTranslation} from 'react-i18next';
import {useTauriContext} from '@/context';

export default function TimeOptionForm() {
	const {ipcProps, setIpcProps} = useTauriContext();

	const [time, setTime] = useState(new Date(ipcProps.timeAsStart!));
	const {t} = useTranslation('cpt-opt-time');

	return (
		<div>
			<p className='capitalize'>{t('lbl-title')}</p>
			<p className='text-primary-500 text-sm mb-5 capitalize'>{t('lbl-start')}</p>
			<div className='flex gap-6 items-center'>
				<div className='flex flex-grow gap-3 items-center'>
					<TimeInput
						variant='bordered'
						color='primary'
						className='max-w-[5.5rem]'
						labelPlacement='outside'
						size='sm'
						hourCycle={12}
						defaultValue={new Time(time.getHours(), time.getMinutes())}
						value={new Time(time.getHours(), time.getMinutes())}
						isDisabled={ipcProps.idError! || ipcProps.timeIsCurrent}
						onChange={localValue => {
							const today = new Date();
							today.setSeconds(0);
							today.setMilliseconds(0);
							today.setMilliseconds(0);

							if (!localValue) {
								setTime(today);
								setIpcProps(previous => ({...previous, timeIsCurrent: true, timeAsStart: today.getTime()}));
							}

							today.setHours(localValue!.hour);
							today.setMinutes(localValue!.minute);

							if (today.getTime() > Date.now()) {
								today.setDate(today.getDate() - 1);
							}

							setTime(today);

							setIpcProps(previous => ({...previous, timeAsStart: today.getTime(), timeEnabled: true}));
						}}
					/>
					<Checkbox
						isDisabled={ipcProps.idError}
						isSelected={ipcProps.timeIsCurrent}
						onValueChange={
							enabled => {
								setIpcProps(previous => ({...previous, timeIsCurrent: enabled}));
							}
						}
						size='sm'
					>
						{t('chk-current-time')}
					</Checkbox>
				</div>
				<Switch isSelected={ipcProps.timeEnabled} isDisabled={ipcProps.idError} onValueChange={
					enabled => {
						setIpcProps(previous => ({...previous, timeEnabled: enabled}));
					}
				}/>
			</div>
		</div>
	);
}
