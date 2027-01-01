import {defineConfig} from 'eslint/config';
import {fixupConfigRules} from '@eslint/compat';
import xo from 'eslint-config-xo';
import react from 'eslint-plugin-react';
import globals from 'globals';

export default defineConfig([
	{ignores: [
		'dist/**',
		'node_modules/**',
		'src-tauri/**',
		'**/*.md',
	]},
	...xo({browser: true}),
	{
		files: ['tailwind.config.js'],
		languageOptions: {globals: {require: 'readonly'}},
	},
	{
		files: ['**/*.{js,jsx,ts,tsx}'],
		extends: fixupConfigRules([react.configs.flat.recommended, react.configs.flat['jsx-runtime']]),
		languageOptions: {globals: globals.browser},
		settings: {
			react: {
				version: 'detect',
			},
		},
		rules: {
			'no-control-regex': 'off',
			complexity: [
				'error',
				40,
			],
			'no-extend-native': 'off',
			'max-params': [
				'error',
				5,
			],
		},
	},
	{
		files: ['**/*.{ts,tsx}'],
		rules: {
			'@typescript-eslint/no-unsafe-call': 'off',
		},
	},
	{
		files: [
			'src/**/*.ts',
			'src/**/*.tsx',
		],
		rules: {
			'@typescript-eslint/use-unknown-in-catch-callback-variable': 'off',
			'@typescript-eslint/restrict-template-expressions': 'off',
		},
	},
]);
