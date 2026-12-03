/* eslint-disable no-restricted-globals */
// Service Worker for Adhithya Mohan Portfolio PWA (V3)
const CACHE_NAME = 'adhy-portfolio-v3';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.ico',
  '/logo192.png',
  '/dp.jpg'
];

// Install: Pre-cache core shell & skip waiting immediately
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

// Activate: Clean up old caches immediately to bust stale chunks while preserving active CACHE_NAME
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)));
    })
  );
  self.clients.claim();
});

// Fetch: Network-first for HTML / navigation requests, Stale-while-revalidate for static assets
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 1. Only process GET requests
  if (event.request.method !== 'GET') return;

  // 2. CRITICAL: Never intercept or cache serverless APIs (/api/spotify, /api/gemini, etc.)
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/studio')) {
    return;
  }

  // 3. Navigation requests (HTML pages): ALWAYS network-first so new releases load immediately!
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const responseToCache = response.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', responseToCache)).catch(() => {})
            );
          }
          return response;
        })
        .catch(() => {
          return caches.match('/index.html').then((cached) => {
            return cached || new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
          });
        })
    );
    return;
  }

  // 4. Static assets: Cache first with network fallback
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          const responseToCache = response.clone();
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache)).catch(() => {})
          );
          return response;
        });
      })
    );
  }
});

