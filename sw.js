/* Deja el juego guardado en el iPad para jugar sin internet. */
const VERSION = 'super-mimi-7';
const PROPIOS = ['./', 'index.html', 'estilos.css', 'motor.js', 'cine.js', 'munecos.js', 'escultura.js', 'rostros.js', 'moto-mimi.js', 'paisaje.js', 'horizonte-playa.jpg', 'mundo.js', 'sonido.js', 'app.js', 'manifest.webmanifest', 'pista-patinodromo.jpg', 'pista-playa.jpg', 'pista-sabana.jpg', 'pista-velitas.jpg', 'pista-casa.jpg', 'icono-180.png', 'icono-512.png',
  'retratos/colibri-0.webp', 'retratos/condor-0.webp', 'retratos/delfin-0.webp', 'retratos/jaguar-0.webp', 'retratos/kata-0.webp', 'retratos/kata-1.webp', 'retratos/kira-0.webp', 'retratos/kira-1.webp', 'retratos/maycol-0.webp', 'retratos/maycol-1.webp', 'retratos/michael-0.webp', 'retratos/michael-1.webp', 'retratos/mimi-0.webp', 'retratos/mimi-1.webp', 'retratos/mimi-2.webp', 'retratos/mimi-3.webp', 'retratos/mimi-4.webp', 'retratos/papa-0.webp', 'retratos/papa-1.webp', 'retratos/pipo-0.webp', 'retratos/pipo-1.webp', 'retratos/santi-0.webp', 'retratos/santi-1.webp', 'retratos/sara-0.webp', 'retratos/sara-1.webp'];
const DE_FUERA = ['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'];
const LETRA = 'https://fonts.googleapis.com/css2?family=Kanit:ital,wght@0,500;0,700;1,800&display=swap';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(VERSION);
  await c.addAll(PROPIOS.map(u => new Request(u, { cache: 'reload' })));
  await Promise.all(DE_FUERA.map(async u => { const r = await fetch(u, { mode: 'cors' }); if (r.ok) await c.put(u, r); }));
  try { // letra: la hoja y sus archivos, para que sin internet se vea igual
    const r = await fetch(LETRA, { mode: 'cors' }), t = await r.clone().text(); await c.put(LETRA, r);
    await Promise.all([...t.matchAll(/url\((https:[^)]+)\)/g)].map(async m => { const f = await fetch(m[1], { mode: 'cors' }); if (f.ok) await c.put(m[1], f); }));
  } catch (x) { /* sin la letra se usa la del sistema */ }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION && k.startsWith('super-mimi-')) await caches.delete(k);
  await self.clients.claim();
})()));

// lo guardado manda: así no se mezclan versiones. Para actualizar, cambiar VERSION
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const letra = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname), propio = u.origin === location.origin;
  if (!propio && !letra && !DE_FUERA.includes(u.href)) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hay = await c.match(e.request, { ignoreSearch: propio, ignoreVary: true });
    if (hay) return hay;
    const r = await fetch(e.request);
    if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
    return r;
  })());
});
