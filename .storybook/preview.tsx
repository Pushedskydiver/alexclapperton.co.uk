import type { Decorator, Preview } from '@storybook/react-vite';

import '../app/styles/global.css';

// Every colour token holds both modes through light-dark(), so switching
// color-scheme is all it takes to see a story in dark mode.
const withColorScheme: Decorator = (Story, { globals }) => {
	document.documentElement.style.colorScheme = globals.scheme ?? 'light dark';
	return <Story />;
};

const preview: Preview = {
	decorators: [withColorScheme],
	globalTypes: {
		scheme: {
			description: 'Colour scheme',
			toolbar: {
				title: 'Scheme',
				icon: 'contrast',
				items: [
					{ value: 'light dark', title: 'Follow the system' },
					{ value: 'light', title: 'Light' },
					{ value: 'dark', title: 'Dark' },
				],
				dynamicTitle: true,
			},
		},
	},
	parameters: {
		layout: 'centered',
		a11y: { test: 'error' },
		controls: { matchers: { color: /(background|color)$/i } },
	},
};

export default preview;
