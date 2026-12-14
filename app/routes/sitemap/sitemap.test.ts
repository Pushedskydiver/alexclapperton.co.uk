import { describe, expect, it } from 'vite-plus/test';

import { buildSitemap, loader } from './sitemap';

describe('sitemap', () => {
	it('lists each path on the live domain', () => {
		expect(buildSitemap(['/', '/uses'])).toContain(
			'<url><loc>https://www.alexclapperton.co.uk/uses</loc></url>',
		);
	});

	it('leaves the 404 page out', async () => {
		const xml = await loader().text();

		expect(xml).toContain('<loc>https://www.alexclapperton.co.uk/</loc>');
		expect(xml).not.toContain('/404');
	});
});
