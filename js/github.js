/* ===== GitHub = 共享数据库 =====
 * 读取：不用金钥，抓整个 repo 的目录（git tree），所有资料都从「文件路径」解析出来。
 * 写入：用「照片管理」里保存的金钥，透过 Contents API 新增 / 删除文件，每次都是一个 commit。
 * 路径格式见 KNOWLEDGE.md。
 */
/* Data lives on its own branch: GitHub Pages publishes main, so writing data does not redeploy the site */
var GH={owner:'fujason609-cmyk',repo:'hita-2027',branch:'data'};
var RAW_BASE='https://raw.githubusercontent.com/'+GH.owner+'/'+GH.repo+'/'+GH.branch+'/';
var TREE_TTL=180000;   /* 目录缓存 3 分钟（未登入的 API 每个 IP 每小时只有 60 次） */

/* 远端状态，每次读到新目录都会整组替换 */
var REMOTE={};          /* 地点 id → {refs:[...], shots:[...]} */
var VOTES={};           /* 地点 id → [{dev,by,val,path,sha}] */
var EXPS=[],MEMS=null,MEMMETA=null,PAIDS=[];
var MEMALIAS={};        /* 成员改名：旧名 → 新名（存在成员文件里） */
var TREE_SIG='';        /* 目录的指纹，用来判断有没有变 */
var TREE_PATHS=null;    /* 目录里所有文件路径（Set）；还没读到时是 null */
var LOAD_FAILED=false;   /* the last attempt to read the tree failed */
var NAME_MAX=255;       /* GitHub 单一文件名的长度上限 */

var WQ=Promise.resolve();
function ghFetch(path,opt){
  opt=opt||{};opt.headers=Object.assign({'Accept':'application/vnd.github+json'},opt.headers||{});var t=token();if(t)opt.headers.Authorization='Bearer '+t;
  var url='https://api.github.com/repos/'+GH.owner+'/'+GH.repo+path,m=(opt.method||'GET').toUpperCase();
  if(m!=='PUT'&&m!=='DELETE')return fetch(url,opt);
  /* 写入一次只跑一个；GitHub 回报分支被别人改了（409/422）或 5xx 时，稍等再试 */
  function attempt(n){return fetch(url,opt).then(function(r){if((r.status===409||r.status===422||r.status>=500)&&n<4){return new Promise(function(res){setTimeout(res,700*(n+1)+Math.random()*400);}).then(function(){return attempt(n+1);});}return r;});}
  var run=function(){return attempt(0);};var pr=WQ.then(run,run);WQ=pr.catch(function(){});return pr;
}
function okOrThrow(r){if(!r.ok)throw r.status;return r;}
/* 资料写在文件名里，太长 GitHub 会拒绝；写入前先检查（文件名全是 ASCII，长度 = 字节数） */
function nameFits(path){return path.split('/').pop().length<=NAME_MAX;}
/* 新增文件；content 是 base64。失败时 throw HTTP 状态码 */
function ghPut(path,content,message){
  return ghFetch('/contents/'+path,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:message,content:content,branch:GH.branch})}).then(okOrThrow);
}
/* 删除文件；lenient 时不检查 HTTP 状态 */
function ghDel(path,sha,message,lenient){
  var p=ghFetch('/contents/'+path,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:message,sha:sha,branch:GH.branch})});
  return lenient?p:p.then(okOrThrow);
}

/* ---- Safe replace: the new file is always written BEFORE the old one is deleted ----
 * If the connection drops in between, both files exist; the parsers keep the newest and list the rest in .old.
 */
/* Revision tag for a replacement file: base36 time, always higher than the one it replaces (even if this phone's clock is slow) */
function nextRev(prev){return Math.max(Date.now(),revNum(prev)+1).toString(36);}
/* No revision = 0. The guard matters: parseInt(undefined,36) reads the word "undefined" as a huge number */
function revNum(rev){return rev?parseInt(rev,36)||0:0;}
/* Delete files one after another. Stops at the first failure */
function ghDelAll(files,message){return files.reduce(function(p,f){return p.then(function(){return ghDel(f.path,f.sha,message);});},Promise.resolve());}
/* Delete replaced files after a successful write. A failure is harmless (the parsers hide them), so it is ignored */
function ghCleanup(files,message){return ghDelAll(files,message).catch(function(){});}
/* Every file behind an item, oldest leftovers first, so an interrupted delete never brings an old version back */
function filesOf(x){return (x.old||[]).concat([{path:x.path,sha:x.sha}]);}
/* Keep only the newest revision per key; the other files go into .old */
function newestOnly(list,keyOf){
  var by={},out=[];
  list.slice().sort(function(a,b){return revNum(a.rev)-revNum(b.rev)||(a.path<b.path?-1:1);}).forEach(function(x){var k=keyOf(x);(by[k]=by[k]||[]).push(x);});
  Object.keys(by).forEach(function(k){var g=by[k],x=g.pop();x.old=g.map(function(o){return {path:o.path,sha:o.sha};});out.push(x);});
  return out;
}

/* ---- 从目录解析各种资料 ---- */
/* photos/<地点id>/<refs|shots>/<UTC时间>-<随机>[__<base64名字>].jpg */
function parseTree(tree){
  var out={};
  (tree||[]).forEach(function(n){
    var m=n.type==='blob'&&/^photos\/([^\/]+)\/(refs|shots)\/([^\/]+\.(jpe?g|png|webp))$/i.exec(n.path);if(!m)return;
    var id=m[1],kind=m[2],f=m[3];var o=out[id]||(out[id]={refs:[],shots:[]});
    var src=RAW_BASE+n.path.split('/').map(encodeURIComponent).join('/');
    var t=/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/.exec(f);var at=t?(t[1]+'-'+t[2]+'-'+t[3]+'T'+t[4]+':'+t[5]+':'+t[6]+'Z'):null;
    var bm=/__([A-Za-z0-9_-]+)\.[a-z]+$/i.exec(f);o[kind].push({src:src,at:at,path:n.path,sha:n.sha,by:bm?unb64u(bm[1]):''});
  });
  Object.keys(out).forEach(function(id){['refs','shots'].forEach(function(k){out[id][k].sort(function(a,b){return a.path<b.path?-1:1;});});});
  return out;
}
/* votes/<地点id>/<设备id>__<base64名字>__<L|D>[.<rev>].txt */
function parseVotes(tree){
  var out={};
  (tree||[]).forEach(function(n){var m=n.type==='blob'&&/^votes\/([^\/]+)\/([a-z0-9]+)__([A-Za-z0-9_-]*)__(L|D)(?:\.([a-z0-9]+))?\.txt$/.exec(n.path);if(!m)return;(out[m[1]]=out[m[1]]||[]).push({dev:m[2],by:unb64u(m[3]),val:m[4],rev:m[5],path:n.path,sha:n.sha});});
  Object.keys(out).forEach(function(k){out[k]=newestOnly(out[k],function(v){return v.dev;}).sort(function(a,b){return a.path<b.path?-1:1;});});
  return out;
}
/* expenses/<UTC时间>-<随机>[.<rev>]__<base64 JSON>.e 和 expenses/_members_<UTC时间>__<base64 JSON>.m（取最新的一份）
 * 成员文件的 JSON：成员阵列，或有改过名时 {l:[成员], r:{旧名:新名}} */
function parseExp(tree){
  var out=[],mem=null;
  (tree||[]).forEach(function(n){if(n.type!=='blob')return;
    var m=/^expenses\/([0-9TZ]+-[a-z0-9]+)(?:\.([a-z0-9]+))?__([A-Za-z0-9_-]+)\.e$/.exec(n.path);
    if(m){try{var d=JSON.parse(unb64u(m[3]));d.id=m[1];d.rev=m[2];d.path=n.path;d.sha=n.sha;out.push(d);}catch(e){}return;}
    var mm=/^expenses\/_members_([0-9TZ]+)__([A-Za-z0-9_-]+)\.m$/.exec(n.path);
    if(mm){try{var j=JSON.parse(unb64u(mm[2]));var arr=Array.isArray(j)?j:j.l;if(Array.isArray(arr)&&(!mem||mm[1]>mem.t))mem={t:mm[1],list:arr,alias:(!Array.isArray(j)&&j.r)||{},path:n.path,sha:n.sha};}catch(e){}}});
  out=newestOnly(out,function(e){return e.id;});
  MEMALIAS=mem?mem.alias:{};
  out.forEach(function(e){e.p=alias(e.p);if(e.w)e.w=e.w.map(alias);if(e.by)e.by=alias(e.by);});
  out.sort(function(a,b){return (b.d||'')<(a.d||'')?-1:((b.d||'')>(a.d||'')?1:(a.id<b.id?1:-1));});
  EXPS=out;MEMS=mem?mem.list:null;MEMMETA=mem;return out;
}
/* 套用成员改名（旧名 → 现在的名字） */
function alias(n){for(var k=0;k<10&&Object.prototype.hasOwnProperty.call(MEMALIAS,n);k++)n=MEMALIAS[n];return n;}
/* expenses/_paid_<第几天>__<base64 {f,t,v,by}>.p */
function parsePaid(tree){
  var out=[];
  (tree||[]).forEach(function(n){var m=n.type==='blob'&&/^expenses\/_paid_([0-9]+)__([A-Za-z0-9_-]+)\.p$/.exec(n.path);if(!m)return;try{var d=JSON.parse(unb64u(m[2]));d.dy=m[1];d.f=alias(d.f);d.t=alias(d.t);d.path=n.path;d.sha=n.sha;out.push(d);}catch(e){}});
  PAIDS=out;return out;
}
function applyTree(tree){
  REMOTE=parseTree(tree);VOTES=parseVotes(tree);parseExp(tree);parsePaid(tree);
  TREE_SIG=(tree||[]).map(function(n){return n.path+'@'+n.sha;}).join('|');
  TREE_PATHS=new Set();(tree||[]).forEach(function(n){if(n.type==='blob')TREE_PATHS.add(n.path);});
}
/* 读取目录。force=false 时，缓存比 maxAge（预设 TREE_TTL）新就直接用。
 * 回传 true=读到新的、false=失败（用缓存）、undefined=直接用缓存 */
function loadRemote(force,maxAge){
  var cached=null;try{cached=JSON.parse(lsGet('gh-tree')||'null');}catch(e){}
  if(cached&&!force&&Date.now()-cached.t<(maxAge||TREE_TTL)){applyTree(cached.tree);return Promise.resolve();}
  return ghFetch('/git/trees/'+GH.branch+'?recursive=1&_='+Date.now(),{cache:'no-store'}).then(function(r){if(!r.ok)throw r.status;return r.json();}).then(function(j){
    lsSet('gh-tree',JSON.stringify({t:Date.now(),tree:j.tree}));
    applyTree(j.tree);LOAD_FAILED=false;return true;
  }).catch(function(){LOAD_FAILED=true;if(cached)applyTree(cached.tree);return false;});
}

/* Nothing to show: reading failed and this phone has no saved copy either */
function noData(){return LOAD_FAILED&&!TREE_PATHS;}

/* 某个地点的照片。refs=目的地照片（网址），shots=打卡照片（{src,at,by,...}）；*Meta 是对应的 GitHub 文件资料 */
function S(id){
  var r=REMOTE[id]||{refs:[],shots:[]};
  return {refs:r.refs.map(function(x){return x.src;}),refsMeta:r.refs.slice(),shots:r.shots.slice(),shotsMeta:r.shots.slice()};
}
