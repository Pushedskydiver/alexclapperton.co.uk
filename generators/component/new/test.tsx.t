---
to: <%= folder %>/<%= name %>.test.tsx
---
<% const Name = h.changeCase.pascal(name) -%>
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { axeViolations } from '<%= toApp %>/test/axe';
import { <%= Name %> } from './<%= name %>';

describe('<%= Name %>', () => {
	// Test what a user sees and can do. "It renders" is not a test.
	it('shows its content', () => {
		render(<<%= Name %>>Hello</<%= Name %>>);

		expect(screen.getByText('Hello')).toBeInTheDocument();
	});

	it('has no axe violations', async () => {
		const { container } = render(<<%= Name %>>Hello</<%= Name %>>);

		expect(await axeViolations(container)).toEqual([]);
	});
});
