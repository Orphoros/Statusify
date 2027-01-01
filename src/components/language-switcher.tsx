import React, {useState} from 'react';
import {Select, SelectItem} from '@heroui/select';
import localeCode from 'locale-code';
import i18next from 'i18next';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faLanguage} from '@fortawesome/free-solid-svg-icons';
import {useTauriContext} from '@/context';

export default function LanguageSwitcher() {
	const {setLaunchConfProps, locales, launchConfProps} = useTauriContext();

	const currentValue = launchConfProps.locale ?? 'en-US';
	const [_, setLoc] = useState(currentValue);

	const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

	return (
		<Select
			defaultSelectedKeys={[currentValue]}
			selectionMode='single'
			disallowEmptySelection
			aria-label='Language'
			variant='flat'
			size='sm'
			radius='full'
			startContent={
				<FontAwesomeIcon icon={faLanguage} />
			}
			onChange={event2 => {
				if (event2.target.value === '') {
					setLoc(currentValue);
				}

				const locale = locales.find(locale => locale === event2.target.value)!;
				setLoc(locale);
				void i18next.changeLanguage(locale);
				setLaunchConfProps(previous => ({...previous, locale}));
			}}
		>
			{locales
				.toSorted()
				.map(locale => <SelectItem
					key={locale}
					startContent={
						<FontAwesomeIcon icon={faLanguage} />
					}
				>
					{capitalize(localeCode.getLanguageNativeName(locale))}
				</SelectItem>)}
		</Select>
	);
}
