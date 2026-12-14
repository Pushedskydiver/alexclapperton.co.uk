import type { Meta, StoryObj } from '@storybook/react-vite';

import styles from './foundations.module.css';

// The semantic colours, read straight from the tokens, in whichever
// scheme the toolbar is set to.
const colors = [
	'surface-page',
	'surface-raised',
	'surface-accent',
	'surface-accent-hover',
	'text-default',
	'text-muted',
	'text-accent',
	'text-on-accent',
	'border-subtle',
	'border-strong',
	'focus-ring',
];

const Colours = () => (
	<ul className={styles.swatches}>
		{colors.map((name) => (
			<li key={name} className={styles.swatch}>
				<span
					className={styles.chip}
					style={{ background: `var(--color-${name})` }}
				/>
				<code>--color-{name}</code>
			</li>
		))}
	</ul>
);

const meta = {
	title: 'Foundations/Colours',
	component: Colours,
	parameters: { layout: 'padded' },
} satisfies Meta<typeof Colours>;

export default meta;

export const Semantic: StoryObj<typeof meta> = {};
