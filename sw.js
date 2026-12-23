/* Offline support: network first, cache as fallback.
 * When adding / renaming css or js files, update CSS / JS below and bump the version in C.
 * Photos live in their own cache (PHOTOS), so bumping C does not throw them away.
 */
const C='hita-v103';
const PHOTOS='hita-photos-v1',PHOTO_MAX=500;   /* the least recently viewed photos are dropped beyond this */
const CSS=['base','route','gallery','motion','controls','overlays','theme-kon','theme-kyo','split','theme-fuk','sections','motion-layer','memoir'].map(n=>'css/'+n+'.css');
const JS=['data/tc','data/trip','data/icons','core','i18n','themes','github','maps','votes','itinerary','photos','split','memoir','share','ui','main','fx'].map(n=>'js/'+n+'.js');
const SHELL=['./','index.html','icon-180.png','icon-512.png','favicon-64.png','manifest.json'].concat(CSS,JS);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==PHOTOS).map(k=>caches.delete(k)))));self.clients.claim();});

/* Store a copy; a full disk must never break the page */
async function save(name,key,res){
  try{
    const c=await caches.open(name);await c.put(key,res);
    if(name===PHOTOS){const ks=await c.keys();await Promise.all(ks.slice(0,Math.max(0,ks.length-PHOTO_MAX)).map(k=>c.delete(k)));}
  }catch(err){}
}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  const own=u.origin===location.origin, photo=u.hostname==='raw.githubusercontent.com', font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!own&&!photo&&!font)return;
  const name=photo?PHOTOS:C;
  /* Photo files never change, so ?cv=1 / ?v=… share one entry */
  const key=photo?u.origin+u.pathname:r;
  /* <img> requests are no-cors and hide the HTTP status; ask with CORS (these hosts allow it) so errors can be recognised */
  const net=own?fetch(r):fetch(r.url,{mode:'cors',credentials:'omit',cache:r.cache});
  e.respondWith((async()=>{
    const cached=async()=>(await caches.open(name)).match(key);
    try{
      const res=await net;
      if(res.status===200){e.waitUntil(save(name,key,res.clone()));return res;}
      /* Error page: never store it; show the saved copy if there is one */
      return (await cached())||res;
    }catch(err){
      return (await cached())||(r.mode==='navigate'&&await caches.match('index.html'))||Response.error();
    }
  })());
});
