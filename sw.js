const CACHE_NAME = 'keng-thai-pwa-v10';

// รายการไฟล์ที่ต้องดาวน์โหลดลงเครื่องทันทีที่ติดตั้งแอป
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// 1. ขั้นตอนติดตั้ง: โหลดไฟล์เข้าแคช
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] กำลังดาวน์โหลดไฟล์ลงเครื่อง...');
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

// 2. ขั้นตอนเปิดใช้งาน: ล้างแคชเก่าทิ้งเมื่อมีการอัปเดตเวอร์ชัน
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[SW] ลบแคชเวอร์ชันเดิม:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. ขั้นตอนตอบสนอง: ดึงจากแคชก่อนเสมอ (Cache First) เพื่อใช้งาน Offline 100%
self.addEventListener('fetch', (event) => {
  // รองรับเฉพาะคำขอแบบ GET
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        return networkResponse;
      }).catch(() => {
        // หากออฟไลน์และไฟล์ไม่มีในแคช
        if (event.request.headers.get('accept').includes('text/html')) {
          return caches.match('./index.html');
        }
      });
    })
  );
});
