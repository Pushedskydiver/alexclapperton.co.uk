import { expect, test } from '@playwright/test';

// Netlify's _redirects only run on Netlify, so these run against a deploy
// preview: BASE_URL=https://deploy-preview-1--site.netlify.app npm run test:e2e
test.skip(!process.env.BASE_URL, 'Needs a Netlify deploy preview (BASE_URL)');

const moved = [
	['/about-me/', '/#about'],
	['/contact/', '/#contact'],
	['/portfolio/', '/'],
	['/portfolio/some-project/', '/'],
	['/articles/', '/'],
	['/articles/some-article/', '/'],
	['/topics/css/', '/'],
	['/offline/', '/'],
] as const;

for (const [from, to] of moved) {
	test(`${from} moves permanently to ${to}`, async ({ request }) => {
		const response = await request.get(from, { maxRedirects: 0 });

		const location = new URL(response.headers().location ?? '', response.url());

		expect(response.status()).toBe(301);
		expect(location.pathname + location.hash).toBe(to);
	});
}

for (const path of ['/feed.xml', '/api/new-push-user']) {
	test(`${path} is gone`, async ({ request }) => {
		const response = await request.get(path, { maxRedirects: 0 });

		expect(response.status()).toBe(410);
	});
}

test('/sw.js is the kill switch, never cached', async ({ request }) => {
	const response = await request.get('/sw.js');

	expect(response.status()).toBe(200);
	expect(response.headers()['cache-control']).toContain('no-cache');
	expect(await response.text()).toContain('registration.unregister()');
});
