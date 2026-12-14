// Kill switch for the old site's service worker (spec §2).
// Returning visitors still have the old worker, which can keep serving the
// old cached site. The browser checks /sw.js for updates, finds this one,
// and it clears every cache, unregisters itself and reloads open tabs.
// Keep it live until at least June 2027.

self.addEventListener('install', () => {
	self.skipWaiting();
});

self.addEventListener('activate', (event) => {
	event.waitUntil(
		(async () => {
			const keys = await caches.keys();
			await Promise.all(keys.map((key) => caches.delete(key)));
			await self.registration.unregister();

			const windows = await self.clients.matchAll({ type: 'window' });
			windows.forEach((client) => client.navigate(client.url));
		})(),
	);
});
