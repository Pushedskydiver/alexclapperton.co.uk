import axe from 'axe-core';

/**
 * Runs axe on a rendered component and returns its violations as readable
 * lines, so a failing test says what's wrong.
 *
 * Colour contrast is off here because jsdom can't compute it. The token
 * tests and the Playwright tests cover it instead.
 */
export const axeViolations = async (container: Element) => {
	const { violations } = await axe.run(container, {
		rules: { 'color-contrast': { enabled: false } },
	});

	return violations.map(
		({ id, help, nodes }) => `${id}: ${help} (${nodes.length} found)`,
	);
};
