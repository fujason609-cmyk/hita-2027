/* 离线用：先走网络，失败时用缓存。新增 / 改名 css、js 文件时要更新 SHELL，并把版本号加一 */
const C='hita-v102';
const CSS=['base','route','gallery','motion','controls','overlays','theme-kon','theme-kyo','split','theme-fuk','sections','motion-layer','memoir'].map(n=>'css/'+n+'.css');
const JS=['data/tc','data/trip','data/icons','core','i18n','themes','github','maps','votes','itinerary','photos','split','memoir','share','ui','main','fx'].map(n=>'js/'+n+'.js');
const SHELL=['./','index.html','icon-180.png','icon-512.png','favicon-64.png','manifest.json'].concat(CSS,JS);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  const own=u.origin===location.origin, font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||u.hostname==='raw.githubusercontent.com';
  if(!own&&!font)return;
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
});
