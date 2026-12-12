/* 12/12/2026: chạy nền cho app Đại Bách Lâm – nhận thông báo đẩy (Android + iPhone đã thêm vào màn hình chính) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const opt = { body: d.body || 'Có thông báo mới', icon: 'icon-192.png', data: { link: d.link || '', page: d.page || '' } };
  if (d.tag) { opt.tag = d.tag; opt.renotify = true; }
  e.waitUntil(self.registration.showNotification(d.title || 'Đại Bách Lâm', opt));
});

// bấm thông báo -> mở đúng trang (app anh / trang nhân viên) và đúng mục
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const d = e.notification.data || {};
  let base = String(d.page || '').split('#')[0];
  if (!base || base.indexOf(self.registration.scope) !== 0) base = self.registration.scope + 'mkt.html';
  const k = String(d.link || '').split(':')[0].replace(/[^a-z0-9]/gi, '');
  const url = base + (k ? '#mkt/' + k : '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => {
    for (const c of L) {
      if (c.url.split('#')[0] === base && 'focus' in c) {
        return c.focus().then((w) => { try { if (k && w && w.navigate) return w.navigate(url); } catch (x) {} return w; });
      }
    }
    return self.clients.openWindow(url);
  }));
});
