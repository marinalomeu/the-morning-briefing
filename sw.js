// Rede primeiro, cópia guardada quando não há internet. Todas as edições ficam disponíveis offline.
const C='mb-1',BASE=['./','manifest.webmanifest','icones/icone-192.png','edicoes/index.json'];
const FONTES=['https://fonts.googleapis.com','https://fonts.gstatic.com'];
async function edicoes(c,d){
 await Promise.all(d.edicoes.map(async e=>{const u='edicoes/'+e.id+'.json';if(!await c.match(u))await c.add(u).catch(()=>{})}));
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(C);await c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})));
 await edicoes(c,await(await c.match('edicoes/index.json')).json());
 // Fontes: guarda o CSS e os arquivos que ele aponta.
 try{const h=await(await c.match('./')).text(),u=h.match(/https:\/\/fonts\.googleapis\.com[^"]+/)[0],r=await fetch(u);
  await c.put(u,r.clone());await Promise.all([...(await r.text()).matchAll(/url\((https:[^)]+)\)/g)].map(m=>c.add(m[1]).catch(()=>{})));}catch{}
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('mb-')&&k!==C)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(FONTES.includes(u.origin))return e.respondWith(caches.open(C).then(async c=>await c.match(q.url)||fetch(q)));
 if(u.origin!==location.origin)return;
 const chave=q.mode==='navigate'?'./':q.url;
 e.respondWith((async()=>{
  const c=await caches.open(C);
  try{
   const r=await fetch(q.mode==='navigate'?q.url:q,{cache:'no-cache',signal:AbortSignal.timeout(8000)});
   if(r.ok){
    await c.put(chave,r.clone());
    if(u.pathname.endsWith('/edicoes/index.json'))e.waitUntil(r.clone().json().then(d=>edicoes(c,d)).catch(()=>{}));
    return r;
   }
   return await c.match(chave)||r;
  }catch(x){const g=await c.match(chave);if(g)return g;throw x}
 })());
});
