import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
	stories: ['../app/**/*.mdx', '../app/**/*.stories.tsx'],
	staticDirs: ['../public'],
	addons: ['@storybook/addon-a11y', '@storybook/addon-docs'],
	framework: '@storybook/react-vite',
	core: { disableTelemetry: true },
	// React Router's plugin builds the whole app. Storybook renders
	// components on their own, so it doesn't need it.
	viteFinal: (viteConfig) => ({
		...viteConfig,
		plugins: viteConfig.plugins
			?.flat()
			.filter(
				(plugin) =>
					!(
						plugin &&
						typeof plugin === 'object' &&
						'name' in plugin &&
						plugin.name.startsWith('react-router')
					),
			),
	}),
};

export default config;
