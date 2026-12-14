// Commits read: `type: #12 - ✨ Subject` (spec §10).
const pattern = /^(\w+): (#\d+) - (\S+) (.+)$/u;

export default {
	extends: ['@commitlint/config-conventional'],
	parserPreset: {
		parserOpts: {
			headerPattern: pattern,
			headerCorrespondence: ['type', 'ticket', 'gitmoji', 'subject'],
		},
	},
	plugins: [
		{
			rules: {
				'header-format': ({ header }) => [
					pattern.test(header ?? ''),
					'write it as `type: #12 - ✨ Subject`',
				],
			},
		},
	],
	rules: {
		'header-format': [2, 'always'],
		'subject-case': [0],
		'header-max-length': [2, 'always', 100],
	},
};
