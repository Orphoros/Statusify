export function isEmptyString(value: string): boolean {
	return value.length === 0;
}

export function hasStringContent(value: string): boolean {
	return value.trim().length > 0;
}

export function isIntegerString(value: string): boolean {
	const text = value.trim();
	return text.length > 0 && [...text].every(character => character >= '0' && character <= '9');
}

export function isStringAtLength(value: string, length: number, maxLength?: number): boolean {
	const text = value.trim();
	return maxLength === undefined || maxLength === null || maxLength === 0 || Number.isNaN(maxLength)
		? text.length === length
		: text.length >= length && text.length <= maxLength;
}

function getWebsiteBody(value: string): string {
	const text = value.trim();
	if (text.startsWith('http://')) {
		return text.slice(7);
	}

	if (text.startsWith('https://')) {
		return text.slice(8);
	}

	return '';
}

function isWebsiteBody(body: string): boolean {
	return body.length > 0 && !body.includes(' ') && !body.includes('"');
}

export function isWebsiteUrl(value: string): boolean {
	return isWebsiteBody(getWebsiteBody(value));
}

export function isOnlineImageUrl(value: string): boolean {
	const body = getWebsiteBody(value);
	return isWebsiteBody(body) && ['.png', '.jpg', '.jpeg'].some(extension => body.length > extension.length && body.endsWith(extension));
}
