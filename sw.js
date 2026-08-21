/* Service worker: лише offline-кеш і додаткові HTTP-заголовки безпеки для
   навігаційних запитів. Раніше сюди ж (injectSecurityLayer) дописувались
   <script> теги security-модулів прямо в HTML — це працювало лише поки цей
   SW реально контролював сторінку (не на першому заході, не після
   жорсткого оновлення повз SW, не при відкритті через content:// на
   Android). Тепер усі ці файли — звичайні статичні <script> в index.html
   (завжди виконуються, незалежно від стану SW), а CSP — статичний
   <meta http-equiv> там само. SW далі лише додає ті заголовки безпеки, які
   в принципі не можна виставити через <meta> (X-Frame-Options,
   Referrer-Policy, X-Content-Type-Options, Permissions-Policy) — коли він
   контролює навігацію; якщо ні — сторінка все одно повністю робоча. */
const CACHE_NAME = 'lnet-baza-v66-2'; // виправлення BUG №1/№2 + перейменування проєкту
const CORE_ASSETS = [
  './','./index.html','./dogovor-secure.html','./d.html','./styles.css','./qrcode.js',
  './js/core-utils.js','./js/phone-utils.js','./js/data-utils.js','./js/finance-utils.js','./js/shift-utils.js','./js/report-utils.js',
  './js/backup-storage.js','./js/ticket-storage.js','./js/photo-storage.js','./js/local-state-storage.js','./js/ticket-state-storage.js',
  './js/apps-script-reference.js','./js/settings-render.js','./js/calculator-render.js','./js/tickets-render.js','./js/address-render.js','./js/calendar-stats-render.js','./js/shift-render.js','./js/naryad-render.js','./js/settings-catalog-bindings.js','./js/settings-local-lists-bindings.js','./js/ticket-form-domain.js',
  './js/security-hardening.js','./js/security-lock.js','./js/security-qr.js','./js/security-telegram.js','./js/security-backup-encryption.js','./js/security-backup-vault-hub.js','./js/security-backup-vault.js','./js/security-runtime-v65-9.js',
  './js/share-fix-v65-11.js','./js/share-photo-picker-v65-12.js','./js/share-multi-fix-v65-17-2.js','./js/telegram-backup-reliability-v65-13.js','./js/photo-data-fetch-v65-14.js','./js/security-backup-envelope-guard-v65-17.js','./js/security-dom-final-v65-18.js','./js/daily-physical-backup-v65-17-3.js','./js/security-audit-fixes-v65-18-9.js','./js/release-version-v65-17-2.js',
  './app.js','./manifest.json','./icon-192.png','./icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async()=>{
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
    await self.clients.claim();
    // NEW (виправлення BUG №2 з аудиту): раніше тут був примусовий
    // client.navigate() для всіх відкритих вкладок одразу при активації —
    // якщо монтажник у цю мить заповнював форму заявки, сторінку
    // перезавантажувало без попередження, і могло згубитись до ~30с
    // незбереженого вводу. Тепер лише повідомляємо клієнтів, що оновлення
    // готове — саме рішення "коли оновитись" лишається за app.js/користувачем.
    const clients = await self.clients.matchAll({type:'window', includeUncontrolled:true});
    clients.forEach((client) => {
      try{ client.postMessage({type:'sw-update-ready'}); }catch(e){}
    });
  })());
});

function withSecurityHeaders(response){
  if(!response) return response;
  try{
    const type = response.headers.get('content-type') || '';
    if(!type.includes('text/html')) return response;
    const headers = new Headers(response.headers);
    headers.set('X-Content-Type-Options', 'nosniff');
    headers.set('Referrer-Policy', 'no-referrer');
    headers.set('X-Frame-Options', 'DENY');
    headers.set('Permissions-Policy', 'camera=(self), geolocation=(self), microphone=()');
    return new Response(response.body, {status:response.status, statusText:response.statusText, headers});
  }catch(err){
    return response;
  }
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (e.request.method !== 'GET') return;
  if(e.request.mode === 'navigate'){
    e.respondWith((async()=>{
      let chosen = null;
      try{
        const fresh = await fetch(e.request, {cache:'no-store'});
        if(fresh && fresh.status === 200){
          chosen = fresh;
          const clone = fresh.clone();
          caches.open(CACHE_NAME).then((cache)=>cache.put(e.request, clone));
        }
      }catch(e){}
      if(!chosen) chosen = await caches.match(e.request) || await caches.match('./index.html');
      return withSecurityHeaders(chosen);
    })());
    return;
  }
  e.respondWith(caches.match(e.request).then(async (cached) => {
    const networkFetch = fetch(e.request).then((res) => {
      if (res && res.status === 200) {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache)=>cache.put(e.request, clone));
      }
      return res;
    }).catch(() => cached);
    return cached || await networkFetch;
  }));
});
