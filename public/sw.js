/* Orion service worker: shows notifications (reminders get Done / Snooze buttons and a gentle buzz). It caches nothing, so every visit gets the newest version of Orion.
   A push carries no content; the message is fetched from Orion while signed in. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => e.waitUntil((async () => {
  let items = [];
  try { const r = await fetch('/api/push/inbox', { credentials: 'include', headers: { 'X-Orion': '1' } }); if (r.ok) items = (await r.json()).items || []; } catch (x) {}
  if (!items.length) items = [{ id: 'orion', title: 'Orion', body: 'You have something new in Orion.', url: '/#orion' }];
  for (const n of items.slice(0, 3)) {
    const rem = (String(n.url || '').match(/[?&]rem=([\w-]+)/) || [])[1];
    // reminders: Done and Snooze right on the notification, a gentle buzz, and it stays until you act
    await self.registration.showNotification(n.title || 'Orion', { body: n.body, icon: '/icon-192.png', badge: '/favicon-32.png', tag: rem ? 'rem-' + rem : n.id, renotify: !!rem,
      vibrate: rem ? [180, 80, 180] : [120], requireInteraction: !!rem, timestamp: Date.now(),
      actions: rem ? [{ action: 'done', title: '✓ Done' }, { action: 'snooze', title: 'Snooze 10 min' }] : [],
      data: { url: n.url || '/#orion', rem } });
  }
})()));
self.addEventListener('notificationclick', e => {
  const d = e.notification.data || {};
  if (d.rem && (e.action === 'done' || e.action === 'snooze')) {
    e.notification.close();
    e.waitUntil(fetch('/api/reminders/' + encodeURIComponent(d.rem) + '/' + e.action, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-Orion': '1' }, body: JSON.stringify(e.action === 'snooze' ? { minutes: 10 } : {}) })
      .then(r => r.ok ? null : self.registration.showNotification('Orion', { body: "Couldn't update that reminder. Open Orion to try again.", icon: '/icon-192.png', data: { url: '/#calendar' } })).catch(() => {}));
    return;
  }
  e.notification.close(); const url = d.url || '/#orion';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => { for (const c of cs) if ('focus' in c) { c.navigate(url); return c.focus(); } return self.clients.openWindow(url); }));
});
/* lets the browser offer "Install Orion"; every request still goes straight to the network */
self.addEventListener('fetch', () => {});
