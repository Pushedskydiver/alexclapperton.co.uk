import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { axeViolations } from '../../test/axe';
import NotFound, { meta } from './not-found';

describe('NotFound', () => {
	it('offers a way back to the home page', () => {
		render(<NotFound />);

		expect(
			screen.getByRole('link', { name: 'Back to the start' }),
		).toHaveAttribute('href', '/');
	});

	it('asks search engines not to index it', () => {
		expect(meta()).toContainEqual({
			name: 'robots',
			content: 'noindex',
		});
	});

	it('has no axe violations', async () => {
		const { container } = render(<NotFound />);

		expect(await axeViolations(container)).toEqual([]);
	});
});
