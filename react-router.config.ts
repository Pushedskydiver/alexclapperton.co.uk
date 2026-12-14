import type { Config } from '@react-router/dev/config';

// Every page is prerendered to static HTML at build time, and only
// build/client is deployed. ssr: true makes no server: it stops React Router
// building an SPA fallback page, which would have to ship JavaScript.
// `npm run new:r` adds new routes to this list.
export const pages = ['/', '/uses', '/404'];

export default {
	ssr: true,
	prerender: [...pages, '/sitemap.xml'],
} satisfies Config;
