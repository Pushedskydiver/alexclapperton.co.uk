import { defineConfig, devices } from '@playwright/test';

// Against a deploy preview: BASE_URL=https://deploy-preview-1--site.netlify.app
// Locally it builds nothing: run `npm run build` first.
const baseURL = process.env.BASE_URL ?? 'http://localhost:4173';

export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? 'github' : 'list',
	use: { baseURL, trace: 'on-first-retry' },
	projects: [
		{
			name: 'light',
			use: { ...devices['Desktop Chrome'], colorScheme: 'light' },
		},
		{
			name: 'dark',
			use: { ...devices['Desktop Chrome'], colorScheme: 'dark' },
		},
		{
			name: 'phone',
			use: { ...devices['Pixel 7'], colorScheme: 'light' },
		},
	],
	webServer: process.env.BASE_URL
		? undefined
		: {
				command: 'node tests/e2e/serve.ts',
				url: baseURL,
				reuseExistingServer: !process.env.CI,
			},
});
