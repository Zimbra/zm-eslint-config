import reactNativeFlat from '@react-native/eslint-config/flat';
import pluginTypescript from '@typescript-eslint/eslint-plugin';
import importPlugin from 'eslint-plugin-import';
import reactReduxPlugin from 'eslint-plugin-react-redux';
import globals from 'globals';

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

// The React Native preset registers `@typescript-eslint` for TypeScript files
// only, so its rules must not be applied to JavaScript files.
const TYPESCRIPT_RULE_PREFIX = '@typescript-eslint/';

const pickRules = (rules, keep) =>
	Object.fromEntries(Object.entries(rules).filter(([name]) => keep(name)));

const isTypescriptRule = name => name.startsWith(TYPESCRIPT_RULE_PREFIX);
const isNotTypescriptRule = name => !isTypescriptRule(name);

// The React Native preset enables `eslint-plugin-ft-flow` for JavaScript files.
// Its current release calls APIs removed in ESLint 9 and crashes while loading,
// and the mobile apps use TypeScript rather than Flow, so its rules are disabled.
const flowRulesOff = Object.fromEntries(
	Object.keys(collectRules(reactNativeFlat))
		.filter(name => name.startsWith('ft-flow/'))
		.map(name => [name, 'off'])
);

export default [
	...reactNativeFlat,

	{
		files: SOURCE_FILES,
		rules: flowRulesOff
	},

	{
		files: SOURCE_FILES,
		plugins: {
			import: importPlugin,
			'react-redux': reactReduxPlugin
		},
		rules: {
			...reactReduxPlugin.configs.recommended.rules,
			...pickRules(reactNativeRules, isNotTypescriptRule)
		}
	},

	{
		files: TYPESCRIPT_FILES,
		languageOptions: {
			parserOptions: {
				project: true
			}
		},
		rules: {
			...typescriptRecommendedRules,
			...pickRules(reactNativeRules, isTypescriptRule),
			...reactNativeTypescriptRules
		}
	},

	{
		files: reactNativeTestFiles,
		languageOptions: {
			globals: globals.jest
		},
		rules: pickRules(reactNativeTestRules, isNotTypescriptRule)
	},

	{
		files: reactNativeTestFiles,
		ignores: ['**/*.{js,jsx,mjs,cjs}'],
		rules: pickRules(reactNativeTestRules, isTypescriptRule)
	},

	{
		files: reactNativeSizeExemptFiles,
		rules: {
			'max-lines': 'off',
			'max-lines-per-function': 'off'
		}
	}
];
