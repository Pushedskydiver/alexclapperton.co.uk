import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
	{ path: '/', heading: 'Alex Clapperton' },
	{ path: '/uses', heading: 'Uses' },
	{ path: '/404', heading: "You've crawled off the course." },
];

for (const { path, heading } of pages) {
	test.describe(path, () => {
		test('has its heading and no axe violations', async ({ page }) => {
			await page.goto(path);

			await expect(
				page.getByRole('heading', { level: 1, name: heading }),
			).toBeVisible();

			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
		});

		test('ships no JavaScript', async ({ page }) => {
			await page.goto(path);

			await expect(
				page.locator('script, link[rel="modulepreload"]'),
			).toHaveCount(0);
		});

		test('logs no console errors', async ({ page }) => {
			const errors: string[] = [];
			page.on('console', (message) => {
				if (message.type() === 'error') {
					errors.push(message.text());
				}
			});

			await page.goto(path);

			expect(errors).toEqual([]);
		});

		test('has no horizontal scroll at 320px wide', async ({ page }) => {
			await page.setViewportSize({ width: 320, height: 640 });
			await page.goto(path);

			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth > window.innerWidth,
			);
			expect(overflow).toBe(false);
		});
	});
}

test('a missing page gets the 404 page with a 404 status', async ({ page }) => {
	const response = await page.goto('/this-page-does-not-exist');

	expect(response?.status()).toBe(404);
	await expect(
		page.getByRole('link', { name: 'Back to the start' }),
	).toBeVisible();
});

test('the /j/ pages are still there, and not indexed', async ({ page }) => {
	for (const path of ['/j/', '/j/setup/']) {
		const response = await page.goto(path);

		expect(response?.status()).toBe(200);
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			'content',
			'noindex, nofollow',
		);
	}
});
