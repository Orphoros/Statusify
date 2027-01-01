import {heroui} from '@heroui/react';

/**
@type {import('tailwindcss').Config}
*/
const config = {
	content: [
		'./index.html',
		'./src/**/*.{js,jsx,ts,tsx}',
		'./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}',
	],

	important: true,

	darkMode: 'class',
	plugins: [heroui({
		themes: {
			light: {
				extend: 'light',
				layout: {},
				colors: {},
			},
			dark: {
				extend: 'dark',
				layout: {},
				colors: {},
			},
		},
	})],
};

export default config;
