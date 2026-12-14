import { reactRouter } from '@react-router/dev/vite';
import { defineConfig } from 'vite-plus';

const isTest = process.env.VITEST === 'true';

export default defineConfig({
	// React Router's plugin builds the app; Vitest renders components alone.
	plugins: isTest ? [] : [reactRouter()],
	test: {
		environment: 'jsdom',
		include: ['app/**/*.test.{ts,tsx}', 'tokens/**/*.test.ts'],
		setupFiles: ['app/test/setup.ts'],
		css: { modules: { classNameStrategy: 'non-scoped' } },
	},
	fmt: {
		useTabs: true,
		singleQuote: true,
		semi: true,
		trailingComma: 'all',
		printWidth: 80,
		// Type imports, then third-party, then local, then CSS side effects.
		sortImports: {
			groups: [
				'type',
				['builtin', 'external'],
				['internal', 'parent', 'sibling', 'index', 'style'],
				['side_effect', 'side_effect_style'],
				'unknown',
			],
			newlinesBetween: true,
		},
		ignorePatterns: [
			'build/**',
			'public/j/**',
			'.react-router/**',
			'.vscode/**',
			'docs/**',
		],
	},
	lint: {
		options: { typeAware: true, typeCheck: true },
		plugins: ['typescript', 'react', 'jsx-a11y', 'import'],
		categories: { correctness: 'error', suspicious: 'warn' },
		rules: {
			'react/rules-of-hooks': 'error',
			'react/exhaustive-deps': 'error',
			// The JSX transform doesn't need React in scope.
			'react/react-in-jsx-scope': 'off',
			'typescript/consistent-type-definitions': ['error', 'type'],
			// Types get their own `import type` line, so they sort first.
			'typescript/consistent-type-imports': [
				'error',
				{ prefer: 'type-imports', fixStyle: 'separate-type-imports' },
			],
			'import/consistent-type-specifier-style': ['error', 'prefer-top-level'],
			'import/no-default-export': 'error',
			'import/no-unassigned-import': [
				'warn',
				{ allow: ['**/*.css', '@testing-library/jest-dom/vitest'] },
			],
			'no-console': ['error', { allow: ['error'] }],
		},
		overrides: [
			{
				// Parsing our own token JSON: the files are the types' source.
				files: ['scripts/**', 'tokens/*.test.ts'],
				rules: { 'typescript/no-unsafe-type-assertion': 'off' },
			},
			{
				// React Router needs a default export from route modules and
				// from config files.
				files: [
					'app/root.tsx',
					'app/routes.ts',
					'app/routes/**/*.{ts,tsx}',
					'*.config.{ts,js}',
					'**/*.stories.tsx',
					'.storybook/*',
				],
				rules: { 'import/no-default-export': 'off' },
			},
		],
		ignorePatterns: ['build/**', 'public/**', '.react-router/**'],
	},
	staged: {
		'*.{ts,tsx,js,json,md}': 'vp check --fix',
		'*.css': 'stylelint --fix',
	},
});
