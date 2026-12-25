/* 12/12/2026: chạy nền cho app Đại Bách Lâm – nhận thông báo đẩy (Android + iPhone đã thêm vào màn hình chính)
   25/12/2026 v2: bấm thông báo luôn mở app ở mục #mkt/chuong[/<link>] -> app tự đi đúng mục hoặc mở chuông + tô nổi tin mới (trước đây link rỗng chỉ về trang chủ) */
const SW_VER = 'v2-2512';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const opt = { body: d.body || 'Có thông báo mới', icon: 'icon-192.png', data: { link: d.link || '', page: d.page || '' } };
  if (d.tag) { opt.tag = d.tag; opt.renotify = true; }
  e.waitUntil(self.registration.showNotification(d.title || 'Đại Bách Lâm', opt));
});

// bấm thông báo -> mở đúng trang (app anh / trang nhân viên); app tự đi tới mục theo link hoặc mở chuông thông báo
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const d = e.notification.data || {};
  let base = String(d.page || '').split('#')[0];
  if (!base || base.indexOf(self.registration.scope) !== 0) base = self.registration.scope;   // trang đăng ký hỏng -> về gốc app (index.html)
  const link = String(d.link || '');
  const url = base + '#mkt/chuong' + (link ? '/' + encodeURIComponent(link) : '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((L) => {
    for (const c of L) {
      if (c.url.split('#')[0] === base && 'focus' in c) {
        return c.focus().then((w) => {
          const t = w || c;
          try { t.postMessage({ t: 'noti', link }); } catch (x) {}   // app đang mở: báo thẳng
          try { if (t.navigate) return t.navigate(url); } catch (x) {}   // dự phòng cho bản app cũ chưa biết nghe tin nhắn
          return t;
        });
      }
    }
    return self.clients.openWindow(url);
  }));
});
