// Falah.io no longer ships a service worker. Browsers that installed the old
// offline worker fetch this file on their next visit; it clears the caches it
// left behind, unregisters itself and reloads open tabs onto the live site.
// Keep this file deployed for a few months so every old install is reached.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const tabs = await self.clients.matchAll({ type: "window" });
      tabs.forEach((tab) => tab.navigate(tab.url));
    })(),
  );
});
