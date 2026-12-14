import type { RouteConfig } from '@react-router/dev/routes';

import { index, route } from '@react-router/dev/routes';

export default [
	index('routes/home/home.tsx'),
	route('uses', 'routes/uses/uses.tsx'),
	route('404', 'routes/not-found/not-found.tsx'),
	route('sitemap.xml', 'routes/sitemap/sitemap.ts'),
] satisfies RouteConfig;
