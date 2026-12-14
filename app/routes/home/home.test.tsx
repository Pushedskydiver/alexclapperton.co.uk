import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vite-plus/test';

import { axeViolations } from '../../test/axe';
import Home from './home';

describe('Home', () => {
	it("is headed with Alex's name", () => {
		render(<Home />);

		expect(
			screen.getByRole('heading', { level: 1, name: 'Alex Clapperton' }),
		).toBeInTheDocument();
	});

	it('has no axe violations', async () => {
		const { container } = render(<Home />);

		expect(await axeViolations(container)).toEqual([]);
	});
});
