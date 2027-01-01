// 게임 전체를 기기에 담아 두고, 인터넷이 없으면 담아 둔 것으로 연다.
// 새로 올릴 때마다 VERSION을 바꾼다. 담을 파일은 네 화면의 HTML에서 찾아낸다.
const VERSION='14',NAME='playground-'+VERSION,ROOT=new URL('./',self.location).href;
const PAGES=['','elevator/','laundry/','stream/'].map(p=>ROOT+p),MORE=['sound.bin?v=1','elevator/homes.bin?v=3'].map(p=>ROOT+p);
const get=async u=>{const r=await fetch(u,{cache:'reload'});if(!r.ok)throw Error(u);return r};
async function pack(){const all=new Map();for(const p of PAGES){const r=await get(p+'?sw='+VERSION),t=await r.text();all.set(p,new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}}));for(const m of t.matchAll(/<(?:script|link)[^>]*?(?:src|href)="([^"]+)"/g))all.set(new URL(m[1],p).href,null)}
 for(const u of MORE)all.set(u,null);await Promise.all([...all].map(async([u,r])=>{if(!r)all.set(u,await get(u))}));
 const c=await caches.open(NAME);await Promise.all([...all].map(([u,r])=>c.put(u,r)))}
self.addEventListener('install',e=>e.waitUntil(pack().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('playground-')&&k!=NAME)await caches.delete(k);await self.clients.claim()})()));
async function page(req){const u=new URL(req.url);let p=u.origin+u.pathname.replace(/index\.html$/,'');const kept=await caches.match(p)||await caches.match(p+'/');if(!kept)return fetch(req);
 // 인터넷이 있으면 새 화면을, 3초 안에 안 오면 담아 둔 화면을 연다
 let stop;const net=fetch(req).then(r=>r.ok||r.type=='opaqueredirect'?r:kept,()=>kept),late=new Promise(r=>stop=setTimeout(()=>r(kept),3000));const r=await Promise.race([net,late]);clearTimeout(stop);return r}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET'||!r.url.startsWith(ROOT))return;e.respondWith(r.mode=='navigate'?page(r):caches.match(r).then(c=>c||fetch(r)))});
