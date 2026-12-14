// Serves build/client the way Netlify does, for the Playwright tests:
// /uses and /uses/ both serve uses/index.html, and a missing page gets the
// 404 page with a 404 status. Redirects are tested on deploy previews.

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(import.meta.dirname, '../../build/client');
const port = Number(process.env.PORT ?? 4173);

const types: Record<string, string> = {
	'.html': 'text/html; charset=utf-8',
	'.css': 'text/css',
	'.js': 'text/javascript',
	'.xml': 'application/xml',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.ico': 'image/x-icon',
	'.txt': 'text/plain',
	'.woff2': 'font/woff2',
};

const find = (pathname: string) => {
	const path = join(root, normalize(decodeURIComponent(pathname)));

	if (!path.startsWith(root)) {
		return undefined;
	}

	const candidates = [path, join(path, 'index.html')];
	return candidates.find((file) => existsSync(file) && statSync(file).isFile());
};

createServer((request, response) => {
	const { pathname } = new URL(request.url ?? '/', 'http://localhost');
	const file = find(pathname);
	const served = file ?? join(root, '404/index.html');

	response.writeHead(file ? 200 : 404, {
		'Content-Type': types[extname(served)] ?? 'application/octet-stream',
	});
	createReadStream(served).pipe(response);
}).listen(port, () => {
	process.stdout.write(`Serving build/client on http://localhost:${port}\n`);
});
