---
to: app/routes/<%= name %>/<%= name %>.test.tsx
---
<% const Name = h.changeCase.pascal(name) -%>
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { axeViolations } from '../../test/axe';
import <%= Name %> from './<%= name %>';

describe('<%= Name %>', () => {
	it('has one main heading', () => {
		render(<<%= Name %> />);

		expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
	});

	it('has no axe violations', async () => {
		const { container } = render(<<%= Name %> />);

		expect(await axeViolations(container)).toEqual([]);
	});
});
