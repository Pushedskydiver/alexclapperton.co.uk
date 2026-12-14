---
to: <%= folder %>/<%= name %>.stories.tsx
---
<% const Name = h.changeCase.pascal(name) -%>
import type { Meta, StoryObj } from '@storybook/react-vite';

import { <%= Name %> } from './<%= name %>';

const meta = {
	title: '<%= route ? `Routes/${h.changeCase.sentence(route)}/` : 'Components/' %><%= h.changeCase.sentence(name) %>',
	component: <%= Name %>,
	tags: ['autodocs'],
	args: {
		children: 'Hello',
	},
} satisfies Meta<typeof <%= Name %>>;

export default meta;

type TStory = StoryObj<typeof meta>;

export const Default: TStory = {};
