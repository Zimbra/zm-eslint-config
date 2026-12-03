import reactNativeFlat from '@react-native/eslint-config/flat';
import pluginTypescript from '@typescript-eslint/eslint-plugin';
import importPlugin from 'eslint-plugin-import';
import reactReduxPlugin from 'eslint-plugin-react-redux';

import {
	reactNativeRules,
	reactNativeTypescriptRules,
	reactNativeTestFiles,
	reactNativeTestRules,
	reactNativeSizeExemptFiles
} from '../rules/react-native.js';

const SOURCE_FILES = ['**/*.{js,jsx,ts,tsx}'];
const TYPESCRIPT_FILES = ['**/*.{ts,tsx}'];

// Collect the rules of a flat config array without registering its plugins
// again. The React Native preset already registers `@typescript-eslint`,
// `react`, `react-hooks` and `react-native`, and flat config rejects a second
// registration of the same plugin name with a different instance.
const collectRules = configs =>
	configs.reduce((rules, config) => ({ ...rules, ...(config.rules ?? {}) }), {});

const typescriptRecommendedRules = collectRules(pluginTypescript.configs['flat/recommended']);

export default [
	...reactNativeFlat,

	{
		files: SOURCE_FILES,
		plugins: {
			import: importPlugin,
			'react-redux': reactReduxPlugin
		},
		rules: {
			...typescriptRecommendedRules,
			...reactReduxPlugin.configs.recommended.rules,
			...reactNativeRules
		}
	},

	{
		files: TYPESCRIPT_FILES,
		languageOptions: {
			parserOptions: {
				project: true
			}
		},
		rules: reactNativeTypescriptRules
	},

	{
		files: reactNativeTestFiles,
		rules: reactNativeTestRules
	},

	{
		files: reactNativeSizeExemptFiles,
		rules: {
			'max-lines': 'off',
			'max-lines-per-function': 'off'
		}
	}
];
