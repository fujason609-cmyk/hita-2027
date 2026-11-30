/* ===== 基础工具 =====
 * 所有 js/*.js 都是普通 <script>（不是 module），按 index.html 里的顺序载入，
 * 顶层的 var / function 是全站共用的。载入时只「定义」，真正执行的初始化都在 main.js。
 */

/* ---- DOM ---- */
function el(t,c,txt){var e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;return e;}
function lnk(c,txt,href){var a=el('a',c,txt);a.href=href;a.target='_blank';a.rel='noopener';return a;}
function svgIcon(inner){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+inner+'</svg>';}
function ic(n){var s=el('span','ic');s.innerHTML=svgIcon(ICN[n]);return s;}
/* 图示 + 文字的连结按钮 */
function plate(c,n,txt,href){var a=lnk(c,'',href);a.appendChild(ic(n));a.appendChild(el('span','tx',txt));return a;}

/* ---- localStorage（私密浏览 / 被封锁时不会出错） ----
 * aot-name 名字 · aot-lang 简繁 · aot-dev 设备 id（评价用） · aot-rate 汇率 · aot-spday 分账选中的天
 * gh-token GitHub 金钥 · gh-tree 缓存的 repo 目录
 */
function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function lsDel(k){try{localStorage.removeItem(k);}catch(e){}}
function myName(){return (lsGet('aot-name')||'').trim();}
function token(){return lsGet('gh-token')||'';}
function devId(){try{var d=localStorage.getItem('aot-dev');if(!d){d=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);localStorage.setItem('aot-dev',d);}return d;}catch(e){return 'nodev';}}

/* ---- 编码：资料写在 GitHub 的文件名里，用 URL 安全的 base64 ---- */
function b64u(s){return btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unb64u(s){try{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return decodeURIComponent(escape(atob(s)));}catch(e){return '';}}

/* ---- 时间 ---- */
function pad2(n){return String(n).padStart(2,'0');}
function fmt(iso){try{var t=new Date(iso);return (t.getMonth()+1)+'/'+t.getDate()+' '+pad2(t.getHours())+':'+pad2(t.getMinutes());}catch(e){return '';}}
function fmtDate(iso){try{var t=new Date(iso);return t.getFullYear()+'.'+pad2(t.getMonth()+1)+'.'+pad2(t.getDate());}catch(e){return '';}}
/* UTC 时间戳，用在新文件名开头，例如 20271115T030000Z */
function stamp(){var d=new Date();return d.getUTCFullYear()+pad2(d.getUTCMonth()+1)+pad2(d.getUTCDate())+'T'+pad2(d.getUTCHours())+pad2(d.getUTCMinutes())+pad2(d.getUTCSeconds())+'Z';}

/* ---- 钱 ---- */
function yen(n){return '¥'+Math.round(n).toLocaleString('en-US');}
function rate(){var r=parseFloat(lsGet('aot-rate'));return r>0?r:0.031;}
function myr(n){return 'RM '+(n*rate()).toFixed(2);}

/* ---- 提示 ---- */
function msg(t){var m=document.getElementById('sysmsg');if(!m)return;m.textContent=t||'';m.classList.toggle('hidden',!t);}
function saving(on,txt){var o=document.getElementById('saving');if(on){if(!o){o=el('div','saving');o.id='saving';document.body.appendChild(o);}o.textContent=T(txt||'正在存档……');}else if(o)o.remove();}

/* 「日田站　角色立牌…」→「日田站」 */
function firstPart(name){return name.split('　')[0];}
