/* Offline support: app files are kept up to date in the background, audio is stored once it has been played or downloaded. */
const SHELL='fh-shell-v3',AUDIO='fh-audio-v1';
const FILES=['./','index.html','manifest.webmanifest','jokes.js','grammar.js','grammar-a2.js','grammar-b1.js','grammar-b2.js','stories.js','stories-a2.js','stories-b1.js','stories-b2.js','exam.js','exam-a2.js','exam-b1.js','exam-b2.js','words.json','words-a2.json','words-b1.json','words-b2.json','audio/m.json','audio/f.json','fonts/fonts.css','fonts/Baloo2-600-latin.woff2','fonts/Baloo2-600-latin-ext.woff2','fonts/Baloo2-800-latin.woff2','fonts/Baloo2-800-latin-ext.woff2','fonts/Nunito-400-latin.woff2','fonts/Nunito-400-latin-ext.woff2','fonts/Nunito-600-latin.woff2','fonts/Nunito-600-latin-ext.woff2','fonts/Nunito-800-latin.woff2','fonts/Nunito-800-latin-ext.woff2','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','config.js','vendor/supabase.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==AUDIO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 const path=u.pathname.slice(self.registration.scope.length-location.origin.length);
 if(/^audio\/[mf]\/[0-9a-z]+\.mp3$/.test(path)){
  e.respondWith(caches.open(AUDIO).then(async c=>{const key=u.origin+u.pathname;let hit=await c.match(key);
   if(!hit){const res=await fetch(key);if(!res.ok)return res;await c.put(key,res.clone());hit=res}
   return ranged(r,hit)}));return}
 e.respondWith(caches.open(SHELL).then(async c=>{const key=r.mode==='navigate'?'index.html':r;const hit=await c.match(key,{ignoreSearch:true});
  const net=fetch(r).then(res=>{if(res.ok&&res.status===200&&!res.redirected)c.put(key,res.clone());return res}).catch(()=>null);
  if(hit){e.waitUntil(net);return hit}return (await net)||new Response('Offline',{status:503})}))});

/* Media elements ask for byte ranges (Safari requires a 206 answer), so cut the stored file to the asked range. */
async function ranged(req,res){const range=req.headers.get('range');if(!range)return res;
 const buf=await res.arrayBuffer();const n=buf.byteLength;const m=/bytes=(\d*)-(\d*)/.exec(range)||[];
 let start=m[1]?+m[1]:0,end=m[2]?Math.min(+m[2],n-1):n-1;if(!m[1]&&m[2]){start=Math.max(0,n-+m[2]);end=n-1}
 if(start>=n)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${n}`}});
 return new Response(buf.slice(start,end+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${start}-${end}/${n}`,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}})}
