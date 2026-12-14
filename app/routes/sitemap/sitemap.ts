import { pages } from '../../../react-router.config';

const origin = 'https://www.alexclapperton.co.uk';
const indexed = pages.filter((page) => page !== '/404');

export const buildSitemap = (paths: string[]) =>
	[
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...paths.map((path) => `\t<url><loc>${origin}${path}</loc></url>`),
		'</urlset>',
		'',
	].join('\n');

export const loader = () =>
	new Response(buildSitemap(indexed), {
		headers: { 'Content-Type': 'application/xml; charset=utf-8' },
	});
