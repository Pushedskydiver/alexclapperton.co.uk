/** @type {import('stylelint').Config} */
export default {
	extends: ['stylelint-config-standard'],
	plugins: ['stylelint-use-logical'],
	ignoreFiles: ['app/styles/tokens.css', 'build/**', 'public/**'],
	rules: {
		// margin-inline, not margin-left: the layout follows the writing mode.
		'csstools/use-logical': 'always',
		// Classes become styles.camelCase in TypeScript.
		'selector-class-pattern': [
			'^[a-z][a-zA-Z0-9]*$',
			{ message: 'Use camelCase class names, like .heroTitle' },
		],
		// Colours come from tokens, never from a component.
		'color-no-hex': true,
		'color-named': 'never',
		'import-notation': 'string',
		'selector-pseudo-class-no-unknown': [
			true,
			{ ignorePseudoClasses: ['global'] },
		],
	},
};
