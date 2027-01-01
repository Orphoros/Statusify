import React, {useEffect, useState} from 'react';
import {
	Image,
	Button,
	Card,
	Tooltip,
	Badge,
	CardHeader,
	Divider,
	CardBody,
} from '@heroui/react';
import {message} from '@tauri-apps/plugin-dialog';
import {resolveResource} from '@tauri-apps/api/path';
import {error} from '@tauri-apps/plugin-log';
import {readTextFile} from '@tauri-apps/plugin-fs';
import {useTranslation} from 'react-i18next';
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
} from '@/lib';
import {useTauriContext} from '@/context';
import {hasStringContent, isEmptyString, isOnlineImageUrl} from '@/types/natives';

export default function PreviewCard() {
	const {ipcProps, showVibrancy} = useTauriContext();
	const [largeImage, setLargeImage] = useState<string>(ipcProps.largeImage ?? '');
	const [smallImage, setSmallImage] = useState<string>(ipcProps.smallImage ?? '');
	const [placeholderLargeImage, setPlaceholderLargeImage] = useState<string>('');
	const [placeholderSmallImage, setPlaceholderSmallImage] = useState<string>('');
	const [currentTime, changeTime] = useState(new Date());
	const {t} = useTranslation('cpt-preview');

	void (async () => {
		try {
			if (hasStringContent(largeImage) && hasStringContent(smallImage)) {
				return;
			}

			const l = await resolveResource('images/largeimage.svg');
			const largeSvg = await readTextFile(l);
			setPlaceholderLargeImage(`data:image/svg+xml;utf8,${encodeURIComponent(largeSvg)}`);
			if (isEmptyString(largeImage)) {
				setLargeImage(placeholderLargeImage);
			}

			const s = await resolveResource('images/smallimage.svg');
			const smallSvg = await readTextFile(s);
			setPlaceholderSmallImage(`data:image/svg+xml;utf8,${encodeURIComponent(smallSvg)}`);
			if (isEmptyString(smallImage)) {
				setSmallImage(placeholderSmallImage);
			}
		} catch (error_) {
			void error(`error loading placeholder images: ${error_}`);
		}
	})();

	useEffect(() => {
		const interval = setInterval(() => {
			changeTime(new Date());
		}, 1000);

		return () => {
			clearInterval(interval);
		};
	}, []);

	useEffect(() => {
		try {
			setLargeImage(ipcProps.largeImage !== undefined && ipcProps.largeImage !== null && isOnlineImageUrl(ipcProps.largeImage) ? ipcProps.largeImage : placeholderLargeImage);
			setSmallImage(ipcProps.smallImage !== undefined && ipcProps.smallImage !== null && isOnlineImageUrl(ipcProps.smallImage) ? ipcProps.smallImage : placeholderSmallImage);
		} catch (error_) {
			void error(`error loading images: ${error_}`);
		}
	}, [ipcProps.largeImage, ipcProps.smallImage]);

	const button1Handler = async () => {
		await message(t('popup-prev-btn-msg', {url: (ipcProps.buttonProtocol ?? '') + (ipcProps.buttonUrl ?? '')}), {title: 'Statusify', kind: 'info'});
	};

	const button2Handler = async () => {
		await message(t('popup-prev-btn-msg', {url: (ipcProps.button2Protocol ?? '') + (ipcProps.button2Url ?? '')}), {title: 'Statusify', kind: 'info'});
	};

	let secondsElapsed = 0;
	let minutesElapsed = 0;
	let hoursElapsed = 0;

	if (ipcProps.timeAsStart !== undefined && ipcProps.timeAsStart !== 0 && currentTime.getTime() > ipcProps.timeAsStart) {
		const diff = Math.floor((currentTime.getTime() - ipcProps.timeAsStart) / 1000);
		secondsElapsed = diff;
		minutesElapsed = Math.floor(secondsElapsed / 60);
		hoursElapsed = Math.floor(minutesElapsed / 60);
	}

	const secondsToDisplay: string = secondsElapsed % 60 < 10 ? `0${secondsElapsed % 60}` : `${secondsElapsed % 60}`;
	const minutesToDisplay: string = minutesElapsed % 60 < 10 ? `0${minutesElapsed % 60}` : `${minutesElapsed % 60}`;
	const hoursToDisplay: string = hoursElapsed % 60 < 10 ? `0${hoursElapsed % 60}` : `${hoursElapsed % 60}`;

	return (
		<Card className={`w-[380px] h-[300px] ${showVibrancy ? 'bg-content1  bg-opacity-50' : 'bg-content2'} rounded-2xl`} shadow='none'>
			<CardHeader>
				<p className='capitalize'>{t('lbl-title')}</p>
			</CardHeader>
			<Divider/>
			<CardBody>
				<div className='flex flex-col gap-1 justify-center h-full'>
					<p className='text-sm font-bold mb-2 normal-case'>{t('lbl-rpc-msg')}</p>
					<div className='flex gap-3 mb-4'>
						{shouldShowLargeImage(ipcProps)
							&& <Badge
								draggable={false}
								disableAnimation
								className={`w-8 h-8 min-w-8 min-h-8 bottom-[12%] right-[12%] ${showVibrancy ? 'border-content1  border-opacity-50' : 'border-content2'}`}
								isInvisible={!shouldShowSmallImage(ipcProps)}
								isOneChar
								content={
									<Tooltip isDisabled={!shouldShowSmallImageText(ipcProps)} content={ipcProps.smallImageTooltip}>
										<Image
											draggable={false}
											radius='full'
											src={smallImage}
											alt='Small image'
											loading='lazy'
											className='object-cover w-7 h-7 min-w-7 min-h-7'
											onError={() => {
												setSmallImage(placeholderSmallImage);
											}}
										/>
									</Tooltip>
								} placement='bottom-right'>
								<Tooltip isDisabled={!shouldShowLargeImageText(ipcProps)} content={ipcProps.largeImageTooltip}>
									<Image
										draggable={false}
										radius='sm'
										loading='lazy'
										src={largeImage}
										alt='Large image'
										className='object-cover w-20 h-20'
										onError={() => {
											setLargeImage(placeholderLargeImage);
										}}
									/>
								</Tooltip>
							</Badge>}
						<div className='flex flex-col align justify-center truncate'>
							<p className='text-sm font-bold'>{ipcProps.nameEnabled === true && (ipcProps.name ?? '').trim() !== '' ? ipcProps.name : t('lbl-app-name')}</p>
							{shouldShowDetails(ipcProps) && <p className='text-sm text-ellipsis overflow-hidden'>{ipcProps.details ?? ''}</p>}
							{shouldShowState(ipcProps) && <p className='text-sm'>
								{(ipcProps.state ?? '') + (shouldShowParty(ipcProps) ? (` (${ipcProps.partySize ?? 0} ${t('lbl-party-of')} ${ipcProps.partyMax ?? 0})`) : '')}
							</p>}
							{shouldShowGivenTime(ipcProps) && <p className='text-sm'>
								{`${hoursElapsed > 0 ? `${hoursToDisplay}:` : ''}${minutesToDisplay}:${secondsToDisplay} ${t('lbl-time-elapsed')}`}
							</p>}
							{shouldShowCurrentTime(ipcProps) && <p className='text-sm'>{t('lbl-time-tba')}</p>}
						</div>
					</div>
					{shouldShowButton(ipcProps) && <Button disableRipple className='rounded' color='primary' onPress={() => {
						void button1Handler();
					}}>{ipcProps.buttonText}</Button>}
					{shouldShowButton2(ipcProps) && <Button disableRipple className='rounded' color='primary' onPress={() => {
						void button2Handler();
					}}>{ipcProps.button2Text}</Button>}
				</div>
			</CardBody>
		</Card>
	);
}
