/* Orion service worker: shows notifications. It caches nothing, so every visit gets the newest version of Orion.
   A push carries no content; the message is fetched from Orion while signed in. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let items = [];
  try { const r = await fetch('/api/push/inbox', { credentials: 'include', headers: { 'X-Orion': '1' } }); if (r.ok) items = (await r.json()).items || []; } catch (x) {}
  if (!items.length) items = [{ id: 'orion', title: 'Orion', body: 'You have something new in Orion.', url: '/#orion' }];
  for (const n of items.slice(0, 3)) await self.registration.showNotification(n.title || 'Orion', { body: n.body, icon: '/icon-192.png', badge: '/favicon-32.png', tag: n.id, data: { url: n.url || '/#orion' } });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data && e.notification.data.url) || '/#orion';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) { c.navigate(url); return c.focus(); } return self.clients.openWindow(url); }));
});
/* lets the browser offer "Install Orion"; every request still goes straight to the network */
self.addEventListener('fetch', () => {});
