import assert from 'node:assert/strict';
import test from 'node:test';

import { ESLint } from 'eslint';

import reactNativeConfig from '../src/configs/react-native-config.js';
import sonarjsConfig from '../src/configs/sonarjs-config.js';

const createEslint = extraConfigs =>
	new ESLint({
		overrideConfigFile: true,
		overrideConfig: [
			...reactNativeConfig,
			...extraConfigs,
			{ languageOptions: { parserOptions: { project: null } } },
			{ files: ['**/*.{js,jsx}'], languageOptions: { parserOptions: { requireConfigFile: false } } }
		]
	});

const ruleSeverity = (config, name) => {
	const value = config.rules[name];
	return Array.isArray(value) ? value[0] : value;
};

test('react-native config loads without plugin redefinition errors', async () => {
	const eslint = createEslint([
		sonarjsConfig,
		{
			rules: {
				'@typescript-eslint/no-floating-promises': 'off',
				'@typescript-eslint/await-thenable': 'off'
			}
		}
	]);
	const results = await eslint.lintText('export const value = 1;\n', { filePath: 'src/sample.ts' });
	assert.equal(results[0].fatalErrorCount, 0);
});

test('react-native config lints JavaScript files without TypeScript plugin errors', async () => {
	const eslint = createEslint([sonarjsConfig]);
	for (const filePath of ['index.js', 'jest.setup.js', 'src/__mocks__/storage.js']) {
		const results = await eslint.lintText('export const value = 1;\n', { filePath });
		assert.equal(results[0].fatalErrorCount, 0, filePath);
	}
});

test('react-native config keeps TypeScript rules off JavaScript files', async () => {
	const config = await createEslint([]).calculateConfigForFile('index.js');
	assert.equal(config.rules['@typescript-eslint/no-explicit-any'], undefined);
	assert.equal(ruleSeverity(config, 'no-console'), 2);
});

test('react-native config applies the shared mobile rules to TypeScript files', async () => {
	const config = await createEslint([]).calculateConfigForFile('src/features/mail/MailList.tsx');
	assert.equal(ruleSeverity(config, 'no-console'), 2);
	assert.equal(ruleSeverity(config, 'react-native/no-raw-text'), 2);
	assert.equal(ruleSeverity(config, 'react-native/no-inline-styles'), 1);
	assert.equal(ruleSeverity(config, 'react-redux/connect-prefer-named-arguments'), 2);
	assert.equal(ruleSeverity(config, '@typescript-eslint/no-explicit-any'), 2);
	assert.equal(ruleSeverity(config, 'import/newline-after-import'), 2);
	assert.equal(ruleSeverity(config, 'max-lines-per-function'), 1);
});

test('react-native config relaxes test files', async () => {
	const config = await createEslint([]).calculateConfigForFile('src/features/mail/MailList.test.tsx');
	assert.equal(ruleSeverity(config, 'no-console'), 0);
	assert.equal(ruleSeverity(config, '@typescript-eslint/no-explicit-any'), 0);
	assert.equal(ruleSeverity(config, 'max-lines'), 0);
});

test('react-native config declares Jest globals in setup files', async () => {
	const results = await createEslint([]).lintText('jest.mock("./storage");\n', { filePath: 'jest.setup.js' });
	assert.equal(results[0].messages.filter(message => message.ruleId === 'no-undef').length, 0);
});
