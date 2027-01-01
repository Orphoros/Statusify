import {type TFunction} from 'i18next';
import {isDefined} from './control.js';
import {isIntegerString, isStringAtLength} from '@/types/natives';
import {type FormValidation} from '@/types';

/**
Check if a number text is a number between min and max
@param text string to check
@param min minimum value (inclusive)
@param max maximum value (inclusive)
@returns true if text is a digit between min and max
*/
export function isDigitBetween(text: string, min: number, max: number): boolean {
	return isIntegerString(text) && Number(text) >= min && Number(text) <= max;
}

/**
Type for the parameters of validateNumberInput
*/
type NumberValidation = {
	t: TFunction<'lib-digit-validator'>;
	text: string | undefined;
	min?: number;
	max?: number;
	minLength?: number;
	maxLength?: number;
	required?: boolean;
};

/**
Validate number from a from input field

Only min/max or length will be validated at a time
@param t translation function
@param t.t
@param text number text to validate
@param t.text
@param t.min
@param max maximum value (inclusive)
@param min minimum value (inclusive)
@param lengthMin minimum length of the number (inclusive)
@param lengthMax maximum length of the number (inclusive)
@param t.max
@param t.minLength
@param t.maxLength
@param t.required
@param required if true, text must not be empty
@returns FormValidation object
@see FormValidation
*/
export const validateNumberInput = (({t, text, min, max, minLength, maxLength, required}: NumberValidation): FormValidation => {
	const defaultValidation: FormValidation = {
		text: '',
		color: 'primary',
		error: false,
		validation: 'valid',
	};
	if (!text && !required) {
		return defaultValidation;
	}

	if (!text && required) {
		return {
			text: t('lbl-error-required'),
			color: 'danger',
			error: true,
			validation: 'invalid',
		} satisfies FormValidation;
	}

	if (!isIntegerString(text!)) {
		return {
			text: t('lbl-error-positive'),
			color: 'danger',
			error: true,
			validation: 'invalid',
		} satisfies FormValidation;
	}

	if (isDefined(minLength) && isDefined(maxLength) && !isStringAtLength(text!, minLength!, maxLength)) {
		return {
			text: t('lbl-error-length', {minLength, maxLength}),
			color: 'danger',
			error: true,
			validation: 'invalid',
		} satisfies FormValidation;
	}

	if (!Number.isNaN(Number(min)) && (Number.isNaN(Number(max)) || !isDefined(max))) {
		max = 1;
		return {
			text: t('lbl-error-range', {min, max}),
			color: 'danger',
			error: true,
			validation: 'invalid',
		} satisfies FormValidation;
	}

	if (isDefined(min) && isDefined(max) && !isDigitBetween(text!, min!, max!)) {
		return {
			text: t('lbl-error-range', {min, max}),
			color: 'danger',
			error: true,
			validation: 'invalid',
		} satisfies FormValidation;
	}

	return defaultValidation;
});
