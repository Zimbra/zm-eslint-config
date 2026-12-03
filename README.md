# @zimbra/eslint-config

**Comprehensive ESLint configuration used across Zimbra JavaScript and TypeScript projects.**

This package bundles a set of shareable ESLint configs and rule customizations so teams can apply a consistent linting standard across apps and libraries.

## **Table of contents**

- [Overview](#overview)
- [Quick start](#quick-start)
- [Installation](#installation)
- [Prettier integration (important)](#prettier-integration-important)
- [When should I integrate this?](#when-should-i-integrate-this)
- [What problem will it resolve?](#what-problem-will-it-resolve)
- [Usage examples](#usage-examples)
- [ESLint Flat Config example (eslint.config.mjs)](#eslint-flat-config-example-eslintconfigmjs)
- [Exports & configs](#exports--configs)
- [Architecture & rule organization](#architecture--rule-organization)
- [Scripts](#scripts)
- [Publishing](#publishing)
- [Contributing](#contributing)
- [License](#license)
- [Support](#support)

## **Overview**

This package provides:

- **A base ESLint config** (default export) customized or adapted specifically for Zimbra projects.
- **A TypeScript-focused config** (exported at `./typescript`).
- **A SonarJS quality gate config** (exported at `./sonarjs`) that keeps SonarJS fully enabled and disables overlapping base rules when placed later in the flat config array.
- **Curated configs** in `src/configs/` for special cases (automation, core-js, locale JSON, etc.).
- **Rule definitions and small custom plugins** under `src/rules/`, including `custom-rules` used internally.

## **Quick start**

1. Install the package as a dev dependency in your project.
2. Install `eslint` (peer dependency).
3. Extend `@zimbra/eslint-config` in your ESLint configuration.

## **Installation**

Install the config and core peer dependency:

```bash
npm install --save-dev @zimbra/eslint-config eslint
```

If you're using TypeScript:

```bash
npm install --save-dev @zimbra/eslint-config eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin
```

### **Note about consumer installation**

This package ships many commonly-used ESLint plugins and configs as regular dependencies, so in most cases a consumer project does **not** need to manually install every plugin listed below. However, the package lists core items such as `eslint` and `@typescript-eslint/eslint-plugin` as **peer dependencies** — you must install those in your project. If you rely on the TypeScript export, also install `@typescript-eslint/parser` and `typescript`.

Typical plugins/configs that are included or commonly required by the configs in this package:

- `eslint-plugin-react`
- `eslint-plugin-react-hooks`
- `eslint-plugin-import`
- `eslint-config-prettier` and `eslint-plugin-prettier`
- `eslint-plugin-i18n-json`

If you publish or use a custom registry where dependency resolution differs, you may need to install additional plugins in the consumer project. The safest minimal installs for a consumer are shown in the Installation section above (eslint + TypeScript plugin when relevant).

## **Prettier integration (important)**

This config integrates Prettier via `eslint-config-prettier` and `eslint-plugin-prettier` to avoid conflicting rules and to report formatting issues through ESLint. **Prettier rules will therefore be applicable to a consumer's code when they run ESLint with this config.**

Recommendation: install `prettier` in consumer projects if you want code formatted or want `eslint --fix` to apply Prettier-based changes. Example:

```bash
npm install --save-dev prettier
```

If a consumer prefers to keep Prettier separate from ESLint (for example, running Prettier via editor integration only), the config will still disable conflicting ESLint rules thanks to `eslint-config-prettier` so you won't get duplicate or contradictory diagnostics.

## **When should I integrate this?**

Integrate `@zimbra/eslint-config` into a project when:

- You want **consistent linting rules** across multiple Zimbra repositories or teams.
- You are starting a **new JavaScript/TypeScript project** and want a tested baseline of rules (React/Prettier/i18n/import rules already wired).
- You want to **centralize and reuse custom rules** implemented by Zimbra (for patterns like `no-direct-memoize`).
- You want a config that is compatible with **ESLint v9+ and the Flat Config** approach used by modern tooling.

Integration is low-risk: drop-in extend the base or TypeScript export in your ESLint config and run `eslint` to see the issues the rules detect.

## **What problem will it resolve?**

Using a centralized, shared ESLint config resolves several common problems:

- Inconsistent code style and rule application across teams and projects.
- Diverging local rule sets that make code reviews harder and increase cognitive load when switching repos.
- Missing project-specific checks for important areas like i18n, import ordering, React best practices, and automation/test patterns.
- Redundant or conflicting rule configurations — this package integrates Prettier properly and disables conflicting ESLint rules to avoid duplicate diagnostics.

Adopting this config helps maintain code quality, reduces time spent configuring tooling in each repository, and provides a shared place to evolve rules and custom checks.

## **Usage examples**

## **ESLint Flat Config example (eslint.config.mjs)**

If your project uses ESLint v9+ with the Flat Config (`eslint.config.mjs` / `eslint.config.cjs`), import the named config blocks exported by this package and add them to your exported array. Example JS project:

```js
// eslint.config.mjs
import { coreJsConfig, customConfig } from "@zimbra/eslint-config";

export default [
  coreJsConfig,
  customConfig,
  // Add local overrides or additional blocks here
  {
    files: ["**/*.js", "**/*.jsx"],
    rules: {
      // local rule overrides
    }
  }
];
```

Example React project with i18n support and locale JSON validation:

```js
// eslint.config.mjs
import { coreJsConfig, customConfig, reactConfig, preactI18nConfig, localeJsonConfig, translationJsonConfig } from "@zimbra/eslint-config";

export default [
  coreJsConfig,
  customConfig,
  reactConfig,
  preactI18nConfig,
  localeJsonConfig,
  translationJsonConfig,
  {
    files: ["**/*.jsx"],
    // local React overrides (if needed)
  }
];
```

JavaScript project with SonarJS quality checks enabled as a separate config block:

```js
// eslint.config.mjs
import { coreJsConfig, sonarjsConfig } from "@zimbra/eslint-config";

export default [
  coreJsConfig,
  sonarjsConfig,
  {
    files: ["**/*.{js,jsx,mjs,cjs}"],
    rules: {
      // local overrides
    }
  }
];
```

Place `sonarjsConfig` after `coreJsConfig` (and after `tsEslintConfig` when used) so its overlap shutdowns apply last and SonarJS remains the authoritative rule source for duplicated checks.

TypeScript project using the package TypeScript export:

```js
// eslint.config.mjs
import { coreJsConfig } from "@zimbra/eslint-config";
import { tsEslintConfig } from "@zimbra/eslint-config/typescript";
import sonarjsConfig from "@zimbra/eslint-config/sonarjs";

export default [
  coreJsConfig,
  ...tsEslintConfig,
  sonarjsConfig,
  {
    files: ["**/*.ts", "**/*.tsx"],
    // local TypeScript overrides (if needed)
  }
];
```

Notes:

- Ensure your project has `type: "module"` in `package.json` or use the `.mjs` extension for the config file so Node treats it as ESM.
- Install peer dependencies (`eslint`, `@typescript-eslint/*`, `prettier`) in the consumer project as described in the Installation section.
- Most exported config blocks (`coreJsConfig`, `customConfig`, etc.) are objects that represent a single ESLint config block — add them directly to your config array without spreading.

## **Exports & configs**

### Main exports from `src/index.js`

- **`coreJsConfig`** — Base JavaScript config with ESLint recommended rules, import rules, security, and style rules.
- **`customConfig`** — Custom Zimbra rules (includes `no-direct-memoize`, `no-unsafe-window-open` and other custom patterns).
- **`reactConfig`** — React and React Hooks rules (includes plugin setup and recommended rules).
- **`sonarjsConfig`** — SonarJS quality checks with SonarJS recommended rules left fully enabled while overlapping base ESLint rules are switched off in the later config block.
- **`preactI18nConfig`** — Preact i18n rules and configuration (requires `ESLINT_INTL_PATH` environment variable or defaults to `src/intl`).
- **`prettierConfig`** — Prettier integration (formatting rules and conflict resolution).
- **`automationConfig`** — Automation/TestCafe rules for test files.
- **`localeJsonConfig`** — i18n JSON validation rules for all JSON files.
- **`translationJsonConfig`** — Preact i18n translation-specific JSON validation rules for translation files (`intl/`, `i18n/`, `translations/` directories).

### Additional exports

- `./typescript` -> `src/typescript.js` (TypeScript-focused config — exports `tsEslintConfig`)
- `./sonarjs` -> `src/sonarjs.js` (SonarJS quality gate configuration; exports `sonarjsConfig`)
- `./react-native` -> `src/react-native.js` (React Native config for mobile apps; default export `reactNativeConfig`, also exports `sonarjsConfig`)

### React Native config

`reactNativeConfig` is a flat config array for React Native apps written in TypeScript. It builds on `@react-native/eslint-config/flat` and adds the TypeScript recommended rules, `react-redux` rules, import hygiene, size limits and the shared mobile rules from `src/rules/react-native.js`. Test files and mocks get relaxed rules.

Type-aware rules (`@typescript-eslint/no-floating-promises`, `@typescript-eslint/await-thenable`) need a `tsconfig.json` in the consuming project.

Rules that depend on an app's own folder layout, path aliases or design system are not part of this config. Add them in the app after the shared config.

```js
// eslint.config.mjs
import reactNativeConfig, { sonarjsConfig } from '@zimbra/eslint-config/react-native';

export default [
	...reactNativeConfig,
	// Optional: SonarJS quality checks
	sonarjsConfig,
	// App-specific rules
	{
		files: ['src/features/*/screens/**/*.{ts,tsx}'],
		rules: {
			'no-restricted-imports': ['error', { patterns: ['@services/*'] }]
		}
	}
];
```

Consumers install `eslint` 9 and `@typescript-eslint/eslint-plugin` as peer dependencies, plus `typescript` and `prettier`.

## **Architecture & rule organization**

The package follows a modular structure:

- **`src/rules/`** — Individual rule modules (react, style, security, import, etc.) that define which ESLint rules are enabled and their severity levels.
- **`src/configs/`** — Config modules that combine related rules and plugins into focused, reusable blocks. Each config handles a specific concern (e.g., React, i18n, Prettier, automation).
- **`src/plugin/`** — The Zimbra custom ESLint plugin: the plugin object (`index.js`) and its rule implementations (`rules/`), registered under the `custom/` namespace by `src/configs/custom-config.js`.
- **`src/index.js`** — Exports the themed configs for use in consumer projects.
- **`src/typescript.js`** — TypeScript-specific config export.

Rule details and descriptions have moved to [RULES.md](RULES.md). That file contains a complete list of rule modules and plain-language explanations of what each rule enforces or why a rule is disabled. It also reflects the latest updates in this branch, including converting numeric rule severity values (0/1/2) into explicit words (`off`, `warn`, `error`) for `src/rules/style.js` and `src/rules/security.js` rules. See [RULES.md](RULES.md) in the repo root for the authoritative list and examples.

### Custom rules

Custom rules live in the `src/plugin/` plugin (`src/plugin/rules/`) and are enabled via `src/configs/custom-config.js` under the `custom/` namespace:

- **`no-direct-memoize.js`** — Prevents direct wrapping of components in React.memo without considering performance implications. Use memoization only when genuinely needed.
- **`no-unsafe-window-open.js`** — Requires `noopener` (or `noreferrer`, which implies it) in the third argument of `window.open()` when the call opens a new browsing context, so the opened page cannot reach back through `window.opener`. Accepts the option `includeNamedTargets` (default `false`) to extend the check from `_blank` to named targets. A call that uses the window it returns gets a different message, because `window.open()` returns `null` once `noopener` is set — those sites need a manual decision, not an added flag.
- **`require-icon-import-suffix.js`** — Requires icon imports (from `lucide-preact` and `@zimbra/lucide-lab` by default) to be bound with an `Icon` suffix, e.g. `import { ChartPieIcon } from 'lucide-preact'` or `import { pdf as pdfIcon } from '@zimbra/lucide-lab'`.

See [RULES.md](RULES.md) for full descriptions, options, and examples.

## **Scripts**

This repository provides convenience scripts in `package.json` that are useful for developing the config itself:

- `npm run lint` — runs `eslint src`
- `npm run lint:fix` — runs `eslint src --fix`
- `npm test` — runs the custom-rule tests in `tests/` with ESLint's `RuleTester`

## **Publishing**

If you plan to publish this package to the npm registry, follow these recommended steps. This package is scoped to `@zimbra` in `package.json`, so scoped publishing requires publishing as public (unless your registry config differs).

1. Ensure `version` in `package.json` is updated (semantic versioning).
2. Run a local pack check:

```bash
npm pack --dry-run
```

3. Login to npm (if necessary):

```bash
npm login
```

4. Publish the package (scoped packages often require `--access public`):

```bash
npm publish --access public
```

5. After publishing, update any downstream repos to use the new version.

### Notes

- If you use a private registry (Artifactory/Nexus), adapt the publish commands and access settings to your registry's requirements.
- Consider automating the publish workflow via CI with a release job that runs tests, bump version, and publishes on tags.

## **Contributing**

- When adding or changing rules, update `src/rules` and corresponding configs in `src/configs/`.
- Run `npm run lint` before submitting changes.
- Provide unit tests for custom rules and document breaking changes clearly.

## **License**

This repository includes a `LICENSE` file at the project root. See `LICENSE` for the full terms.

## **Support**

Open an issue in this repository for questions, or contact the maintainers for onboarding help.
