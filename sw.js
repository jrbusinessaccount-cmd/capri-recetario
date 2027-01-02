// El libro sin internet. La página siempre busca la versión nueva primero; las fotos salen de este equipo.
const PAG='libro-pagina',FOT='libro-fotos';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('libro-')&&k!==PAG&&k!==FOT)await caches.delete(k);await self.clients.claim()})()));
const conTope=(p,ms)=>new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('tarde')),ms);p.then(r=>{clearTimeout(t);ok(r)},x=>{clearTimeout(t);no(x)})});
async function primeroRed(req,llave,ms){const C=await caches.open(PAG),red=fetch(req).then(r=>{if(r.ok)C.put(llave,r.clone());return r});red.catch(()=>{});
  try{const r=await conTope(red,ms);if(r.ok||!(await C.match(llave)))return r;return await C.match(llave)}catch(e){const g=await C.match(llave);if(g)return g;return red}}
async function primeroEquipo(req,llave){const C=await caches.open(FOT),g=await C.match(llave);if(g)return g;const r=await fetch(req);if(r.ok&&r.status===200)C.put(llave,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url),raiz=new URL(self.registration.scope);if(u.origin!==raiz.origin||!u.pathname.startsWith(raiz.pathname))return;const p=u.pathname.slice(raiz.pathname.length);
  if(q.mode==='navigate'&&(p===''||p==='index.html')){e.respondWith(primeroRed(q,raiz.href,5000));return}
  if(p==='cambios.json'||p==='manifest.webmanifest'||p==='biblio.js'||p==='biblioteca.json'){e.respondWith(primeroRed(q,raiz.href+p,5000));return}
  if(p.startsWith('img/')){e.respondWith(primeroEquipo(q,raiz.href+p));return}});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil((async()=>{const v=await self.clients.matchAll({type:'window',includeUncontrolled:true});if(v[0])return v[0].focus();return self.clients.openWindow('./')})())});
