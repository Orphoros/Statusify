import React from 'react';
import {type TFunction} from 'i18next';
import {isDefined} from './control.js';
import {type FormValidation} from '@/types';
import {hasStringContent} from '@/types/natives';

/**
Check if a text contains any characters
@param text string to check
@returns true if text contains any non-whitespace characters
*/
export function hasText(text: string | undefined): boolean {
	return isDefined(text) && hasStringContent(text!);
}

/**
Check if a text contains any unicode characters
@param text string to check
@returns true if text contains any unicode characters
*/
export function hasUnicode(text: string): boolean {
	return /[\u{100}-\u{10FFFF}]/v.test(text);
}

/**
Check if a text is longer than a specified length
@param text string to check
@param maxLength maximum length of the string (inclusive)
@returns true if text is longer than maxLength
*/
export function isTooLong(text: string, maxLength: number): boolean {
	return text.trim().length > maxLength;
}

/**
Type for the parameters of validateTextInput
*/
type StringValidation = {
	t: TFunction<'lib-str-validator'>;
	prop: string | undefined;
	maxStrLength: number;
};

/**
Validate text from a from input field
@param t validation options
@param t.t translation function
@param t.prop text to validate
@param t.maxStrLength maximum length of the string (inclusive)
@returns FormValidation object
@see FormValidation
*/
export const validateTextInput = (({t, prop, maxStrLength}: StringValidation) => {
	const defaultValidation: FormValidation = {
		text: '',
		color: 'primary',
		error: false,
		validation: 'valid',
	};
	if (prop === undefined || prop === '') {
		return defaultValidation;
	}

	if (hasUnicode(prop)) {
		return {
			text: t('lbl-error-alphanumeric'),
			color: 'danger',
			error: true,
			validation: 'invalid',
		} satisfies FormValidation;
	}

	if (isTooLong(prop, maxStrLength)) {
		return {
			text: t('lbl-error-max', {max: maxStrLength}),
			color: 'danger',
			error: true,
			validation: 'invalid',
		} satisfies FormValidation;
	}

	return defaultValidation;
});

/**
Check if a given text is a valid URL
@param t translation function
@param property text to validate
@returns FormValidation object
@see FormValidation
*/
export const validateUrlInput = ((t: TFunction<'lib-str-validator'>, property: string | undefined) => {
	const defaultValidation: FormValidation = {
		text: '',
		color: 'primary',
		error: false,
		validation: 'valid',
	};
	if (property === undefined || property === '') {
		return defaultValidation;
	}

	// Check string if it contains a domain name and a tld, where protocol is not allowed
	const urlRegex = /^[\w#%+\-.:=@\\~]{1,256}\.[\(\)0-9a-z]{1,6}\b[\w#%&\(\)+\-.\/:=?@\\~]*/iv;

	if (!urlRegex.test(property)) {
		return {
			text: t('lbl-error-url-format'),
			color: 'danger',
			error: true,
			validation: 'invalid',
		} satisfies FormValidation;
	}

	return defaultValidation;
});
