// Rules shared by Zimbra React Native apps. Rules that depend on an app's own
// folder layout, path aliases or design system stay in the consuming app.

export const reactNativeRules = {
	'no-console': ['error', { allow: ['warn', 'error'] }],
	'no-eval': 'error',
	'no-implied-eval': 'error',
	'no-new-func': 'error',
	'no-nested-ternary': 'warn',
	'no-param-reassign': [
		'error',
		{
			props: true,
			ignorePropertyModificationsFor: ['state']
		}
	],
	'max-lines': ['warn', { max: 1000, skipBlankLines: false, skipComments: false }],
	'max-lines-per-function': ['warn', { max: 80, skipBlankLines: true, skipComments: true, IIFEs: true }],

	'import/enforce-node-protocol-usage': ['error', 'always'],
	'import/newline-after-import': 'error',
	'import/no-extraneous-dependencies': [
		'error',
		{
			devDependencies: [
				'**/*.test.{js,jsx,ts,tsx}',
				'**/*.qaFixtures.ts',
				'**/__mocks__/**',
				'__tests__/**',
				'scripts/**',
				'jest.setup.js',
				'jest.config.js',
				'metro.config.js',
				'babel.config.js',
				'drizzle.config.ts',
				'eslint.config.{js,mjs,cjs}'
			]
		}
	],

	'react-hooks/rules-of-hooks': 'error',
	'react-hooks/exhaustive-deps': 'warn',
	'react/no-unstable-nested-components': ['error', { allowAsProps: true }],

	'react-native/no-inline-styles': 'warn',
	'react-native/no-color-literals': 'warn',
	'react-native/no-raw-text': ['error', { skip: ['Text'] }],
	'react-native/no-single-element-style-arrays': 'error',

	'react-redux/useSelector-prefer-selectors': 'warn',
	'react-redux/no-unused-prop-types': 'warn',
	'react-redux/connect-prefer-named-arguments': 'error',

	'@typescript-eslint/no-require-imports': 'warn'
};

export const reactNativeTypescriptRules = {
	'@typescript-eslint/no-explicit-any': 'error',
	'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
	'@typescript-eslint/no-floating-promises': 'warn',
	'@typescript-eslint/await-thenable': 'error'
};

export const reactNativeTestFiles = ['**/*.test.{js,jsx,ts,tsx}', '**/__mocks__/**', 'jest.setup.js', 'metro.config.js'];

export const reactNativeTestRules = {
	'no-console': 'off',
	'@typescript-eslint/no-explicit-any': 'off',
	'@typescript-eslint/no-require-imports': 'off',
	'@typescript-eslint/no-floating-promises': 'off',
	'@typescript-eslint/await-thenable': 'off'
};

export const reactNativeSizeExemptFiles = [
	'**/*.test.{js,jsx,ts,tsx}',
	'**/*.qaFixtures.ts',
	'**/__mocks__/**',
	'jest.setup.js'
];

export default reactNativeRules;
