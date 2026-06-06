/* ─────────────────────────────────────
   쉬어 PWA — Service Worker
   Cache-first strategy + background sync
───────────────────────────────────────*/

const CACHE_NAME = 'sueo-v1.0.0';
const FONT_CACHE = 'sueo-fonts-v1';

// 앱 실행에 필요한 핵심 파일 목록
const CORE_ASSETS = [
  '/index.html',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// Google Fonts (별도 캐시로 관리)
const FONT_ORIGINS = [
  'https://fonts.googleapis.com',
  'https://fonts.gstatic.com'
];

/* ── INSTALL: 핵심 파일 캐시 ── */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

/* ── ACTIVATE: 이전 캐시 정리 ── */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME && k !== FONT_CACHE)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

/* ── FETCH: 요청 처리 전략 ── */
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Google Fonts → Stale-while-revalidate
  if (FONT_ORIGINS.some(o => request.url.startsWith(o))) {
    event.respondWith(fontStrategy(request));
    return;
  }

  // 앱 파일 → Cache-first (오프라인 우선)
  if (url.origin === self.location.origin) {
    event.respondWith(cacheFirstStrategy(request));
    return;
  }

  // 나머지 → Network-first
  event.respondWith(networkFirstStrategy(request));
});

/* ── 전략 함수들 ── */

async function cacheFirstStrategy(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    // 오프라인이고 캐시도 없으면 오프라인 페이지
    return caches.match('/index.html');
  }
}

async function fontStrategy(request) {
  const cached = await caches.match(request);
  if (cached) {
    // 백그라운드에서 갱신
    caches.open(FONT_CACHE).then(c =>
      fetch(request).then(r => r.ok && c.put(request, r)).catch(() => {})
    );
    return cached;
  }
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(FONT_CACHE);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return new Response('', { status: 408 });
  }
}

async function networkFirstStrategy(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response.clone());
    }
    return response;
  } catch {
    return caches.match(request) || new Response('Offline', { status: 503 });
  }
}

/* ── PUSH NOTIFICATIONS (미래 확장용) ── */
self.addEventListener('push', event => {
  if (!event.data) return;
  const data = event.data.json();
  event.waitUntil(
    self.registration.showNotification(data.title || '쉬어', {
      body: data.body || '집중할 시간입니다.',
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      vibrate: [200, 100, 200],
      tag: 'sueo-reminder',
      renotify: true,
      data: { url: data.url || '/' }
    })
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil(
    clients.openWindow(event.notification.data?.url || '/')
  );
});
