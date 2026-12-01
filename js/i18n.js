/* ===== 简体 / 繁体 =====
 * 页面文字全部用简体写。选了繁体时，convNode 把画面上的文字节点和 ATTRS 属性就地换成繁体，
 * 之后新加进来的节点由 MutationObserver 自动转换；切回简体时用 ORIG/ORIGA 还原。
 * 对照表在 js/data/tc.js。
 */
function lang(){return lsGet('aot-lang')==='tc'?'tc':'sc';}
function T(s){return lang()==='tc'?tcv(s):s;}

/* 词组按第一个字分组，组内由长到短（与逐一扫描整张排序表的结果相同，但快很多） */
var TCP=(function(){var g={};Object.keys(TC.p).sort(function(a,b){return b.length-a.length;}).forEach(function(w){(g[w[0]]=g[w[0]]||[]).push(w);});return g;})();
var TCMEMO=new Map();
function tcv(s){
  if(!s||!/[一-鿿]/.test(s))return s;
  var hit=TCMEMO.get(s);if(hit!==undefined)return hit;
  var out='',i=0;
  outer:while(i<s.length){
    var ws=TCP[s[i]];
    if(ws)for(var k=0;k<ws.length;k++){var w=ws[k];if(s.substr(i,w.length)===w){out+=TC.p[w];i+=w.length;continue outer;}}
    var c=s[i];out+=TC.c[c]||c;i++;
  }
  if(TCMEMO.size<5000)TCMEMO.set(s,out);
  return out;
}

var ATTRS=['placeholder','aria-label','title','data-t','alt'];
var ORIG=new WeakMap(),ORIGA=new WeakMap(),ORIGT=null,TCN=[],tcObs=null;
function convNode(n){
  if(n.nodeType===3){var v=n.nodeValue,t=tcv(v);if(t!==v){if(!ORIG.has(n))TCN.push(n);ORIG.set(n,v);n.nodeValue=t;}return;}
  if(n.nodeType!==1)return;var tg=n.tagName;if(tg==='SCRIPT'||tg==='STYLE'||tg==='TEMPLATE'||tg==='TEXTAREA')return;
  ATTRS.forEach(function(a){if(n.hasAttribute&&n.hasAttribute(a)){var v=n.getAttribute(a),t=tcv(v);if(t!==v){var o=ORIGA.get(n);if(!o){o={};ORIGA.set(n,o);TCN.push(n);}o[a]=v;n.setAttribute(a,t);}}});
  if(tg==='INPUT')return;
  for(var c=n.firstChild;c;c=c.nextSibling)convNode(c);
}
function applyLang(){
  var L=lang();document.documentElement.lang=L==='tc'?'zh-Hant':'zh-CN';
  [].forEach.call(document.querySelectorAll('.langsw button'),function(b){var on=b.getAttribute('data-lang')===L;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');});
  if(L!=='tc')return;
  convNode(document.body);if(ORIGT===null)ORIGT=document.title;document.title=tcv(document.title);
  if(!tcObs&&window.MutationObserver){
    tcObs=new MutationObserver(function(ms){ms.forEach(function(m){
      if(m.type==='characterData'||m.type==='attributes')convNode(m.target);
      else m.addedNodes.forEach(function(x){convNode(x);});});
      /* 每次重画都会产生新节点；已经不在画面上的旧节点不必再记着 */
      if(TCN.length>3000)TCN=TCN.filter(function(n){return n.isConnected;});});
    tcObs.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  }
}
function restoreSC(){
  if(tcObs){tcObs.disconnect();tcObs=null;}
  TCN.forEach(function(n){if(!n.isConnected)return;if(n.nodeType===3){var o=ORIG.get(n);if(o!=null)n.nodeValue=o;ORIG.delete(n);}else{var oa=ORIGA.get(n);if(oa){Object.keys(oa).forEach(function(a){if(n.hasAttribute(a))n.setAttribute(a,oa[a]);});ORIGA.delete(n);}}});
  TCN=[];if(ORIGT!==null){document.title=ORIGT;ORIGT=null;}
}
function setLang(L){if(L===lang())return;lsSet('aot-lang',L);if(L==='sc')restoreSC();applyLang();}
/* 对话框等新开的元素：繁体模式下立刻转换（不等 MutationObserver） */
function convIfTC(node){if(lang()==='tc')convNode(node);}
