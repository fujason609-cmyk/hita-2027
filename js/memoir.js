/* ===== 旅の栞 纪念册 =====
 * openMemoir 把打卡照片、评价和分账排成 A5 页面（.mm-page），
 * buildFlip 在萤幕上做成可翻页的书（宽萤幕两页对开，手机一次一页），打印时直接印 .mm-book。
 */
var PAGE_W=559,PAGE_H=794;   /* A5 页面在萤幕上的基准尺寸（px） */

/* 回传清理函数（移除 resize 监听） */
function buildFlip(ov,pages){
  var spread=window.innerWidth>=1000;var PW=PAGE_W,PH=PAGE_H;
  var wrap=el('div','fl-wrap');var stage=el('div','fl-stage'+(spread?' spread':' single'));wrap.appendChild(stage);
  function face(p,back){var f=p?p.cloneNode(true):el('section','mm-page fl-blank');f.classList.add('fl-face');if(back)f.classList.add('fl-back');[].forEach.call(f.querySelectorAll('img'),function(i){i.decoding='async';});return f;}
  var leaves=[],N,f=0,busy=false,cur=null;
  if(spread){for(var j=0;j<pages.length;j+=2){var lf=el('div','fl-leaf');lf.appendChild(face(pages[j],false));lf.appendChild(face(pages[j+1]||null,true));lf.appendChild(el('i','fl-shade'));leaves.push(lf);stage.appendChild(lf);}N=leaves.length;}
  else{N=pages.length;cur=face(pages[0],false);cur.classList.add('fl-cur');stage.appendChild(cur);}
  var nav=el('div','fl-nav');var pv=el('button','fl-btn prev');pv.type='button';pv.setAttribute('aria-label','上一页');pv.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
  var ind=el('span','fl-ind');var zb=el('button','fl-btn zoom');zb.type='button';zb.setAttribute('aria-label','放大这一页');zb.innerHTML='<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5M11 8v6M8 11h6"/></svg>';
  var nx=el('button','fl-btn next');nx.type='button';nx.setAttribute('aria-label','下一页');nx.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>';
  nav.appendChild(pv);nav.appendChild(ind);nav.appendChild(zb);nav.appendChild(nx);wrap.appendChild(nav);
  wrap.appendChild(el('p','fl-hint',spread?'点右页翻下一页，点左页翻回去；放大镜可以放大看':'左右滑动翻页；想看清楚细节，按放大镜'));
  ov.insertBefore(wrap,ov.querySelector('.mm-book'));
  var maxF=spread?N:N-1;
  function label(){if(spread){var L=f*2,R=f*2+1;return (f===0?'封面':(f>=N?'封底':L+' – '+Math.min(R,pages.length)))+' / '+pages.length;}return (f+1)+' / '+N;}
  function paint(){if(spread){leaves.forEach(function(lf,i){var on=i<f;lf.classList.toggle('flipped',on);lf.style.zIndex=on?(i+1):(N-i+N);lf.style.display=Math.abs(i-f)>2?'none':'';});stage.classList.toggle('closed-l',f===0);stage.classList.toggle('closed-r',f>=N);}
    pv.disabled=f<=0;nx.disabled=f>=maxF;ind.textContent=T(label());fit();}
  function goSpread(d){var nf=f+d;if(nf<0||nf>maxF)return;var lf=leaves[d>0?f:nf];lf.style.display='';lf.style.zIndex=999;lf.classList.add('turning');setTimeout(function(){lf.classList.remove('turning');},900);f=nf;paint();lf.style.zIndex=999;setTimeout(paint,880);}
  function goSingle(d){var nf=f+d;if(busy||nf<0||nf>maxF)return;busy=true;var nxt=face(pages[nf],false);nxt.classList.add('fl-cur');
    if(d>0){stage.insertBefore(nxt,cur);var old=cur;old.classList.add('fl-out');setTimeout(function(){old.remove();busy=false;},560);}
    else{nxt.classList.add('fl-in');stage.appendChild(nxt);var old2=cur;requestAnimationFrame(function(){requestAnimationFrame(function(){nxt.classList.remove('fl-in');});});setTimeout(function(){old2.remove();busy=false;},560);}
    cur=nxt;f=nf;paint();convIfTC(nxt);}
  function go(d){if(spread)goSpread(d);else goSingle(d);}
  pv.onclick=function(){go(-1);};nx.onclick=function(){go(1);};
  stage.addEventListener('click',function(e){if(!spread)return;var r=stage.getBoundingClientRect();if(e.clientX>r.left+r.width/2)go(1);else go(-1);});
  var sx=null;stage.addEventListener('pointerdown',function(e){sx=e.clientX;});stage.addEventListener('pointerup',function(e){if(sx===null)return;var dx=e.clientX-sx;sx=null;if(Math.abs(dx)>40){e.stopPropagation();go(dx<0?1:-1);}},true);
  ov.addEventListener('keydown',function(e){if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);});ov.tabIndex=-1;ov.focus();
  /* 挡掉浏览器本身的双指缩放（iPhone 会记忆体不足），改用放大镜 */
  ['gesturestart','gesturechange','gestureend'].forEach(function(t){ov.addEventListener(t,function(e){e.preventDefault();},{passive:false});});
  ov.addEventListener('touchmove',function(e){if(e.touches&&e.touches.length>1)e.preventDefault();},{passive:false});
  zb.onclick=function(){openPageZoom(spread?[f>0?pages[f*2-1]:null,f<N?pages[f*2]:null].filter(Boolean):[pages[f]]);};
  function fit(){var aw=window.innerWidth-(spread?140:24),ah=window.innerHeight-200;var w=spread?PW*2:PW;var s=Math.min(aw/w,ah/PH,1.25);stage.style.setProperty('--s',s);wrap.style.height=(PH*s+90)+'px';
    var shift=0;if(spread){if(f===0)shift=-PW/2;else if(f>=N)shift=PW/2;}stage.style.setProperty('--x',shift+'px');}
  window.addEventListener('resize',fit);paint();
  return function(){window.removeEventListener('resize',fit);};
}
/* 放大镜：把目前的页面放大到可以捲动看 */
function openPageZoom(list){
  var z=el('div','fl-zoom');z.setAttribute('role','dialog');var bar=el('div','fl-zbar');var minus=el('button',null,'－');var lvl=el('span',null,'');var plus=el('button',null,'＋');var cls=el('button','fl-zx','关闭');[minus,plus,cls].forEach(function(b){b.type='button';});
  bar.appendChild(minus);bar.appendChild(lvl);bar.appendChild(plus);bar.appendChild(cls);z.appendChild(bar);
  var sc=el('div','fl-zsc');var inner=el('div','fl-zin');list.forEach(function(p){var c=p.cloneNode(true);c.classList.add('fl-zpage');inner.appendChild(c);});sc.appendChild(inner);z.appendChild(sc);
  var k=1;var base=Math.min((window.innerWidth-20)/(PAGE_W*list.length),1.6);
  function set(){var s=base*k;inner.style.width=(PAGE_W*list.length*s)+'px';inner.style.height=(PAGE_H*s)+'px';[].forEach.call(inner.children,function(c,i){c.style.transform='scale('+s+')';c.style.left=(PAGE_W*s*i)+'px';});lvl.textContent=Math.round(k*100)+'%';minus.disabled=k<=1;plus.disabled=k>=3;}
  minus.onclick=function(){k=Math.max(1,k-.5);set();};plus.onclick=function(){k=Math.min(3,k+.5);set();};cls.onclick=function(){z.remove();};
  ['gesturestart','gesturechange'].forEach(function(t){z.addEventListener(t,function(e){e.preventDefault();},{passive:false});});
  z.addEventListener('touchmove',function(e){if(e.touches&&e.touches.length>1)e.preventDefault();},{passive:false});
  var lastTap=0;sc.addEventListener('click',function(){var n=Date.now();if(n-lastTap<300){k=k>1?1:2;set();}lastTap=n;});
  document.body.appendChild(z);set();convIfTC(z);
}
function openMemoir(){
  var ov=el('div','memoir-ov');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  var bar=el('div','mm-bar');bar.appendChild(el('b',null,'旅の栞 · 纪念册'));var st=el('span','mm-st','整理中…');bar.appendChild(st);
  var pr=el('button','mm-print','打印 / 存成 PDF');pr.type='button';pr.disabled=true;pr.onclick=function(){window.print();};bar.appendChild(pr);
  var cleanup=null;
  var cl=el('button','mm-close','关闭');cl.type='button';cl.onclick=function(){if(cleanup)cleanup();ov.remove();document.documentElement.style.overflow='';document.body.classList.remove('mm-open');};bar.appendChild(cl);ov.appendChild(bar);
  var book=el('div','mm-book');ov.appendChild(book);book.appendChild(el('div','mm-spacer'));
  var pages=[];function page(cls){var p=el('section','mm-page '+(cls||''));book.appendChild(p);pages.push(p);return p;}
  var allShots=[],visited=0;SPOTS.forEach(function(s){var x=S(s.id);if(x.shots.length)visited++;x.shots.forEach(function(p){allShots.push(p.at||'');});});
  var dates=allShots.filter(Boolean).sort();var mem=(MEMS&&MEMS.length?MEMS:[]);
  function md(iso){try{var t=new Date(iso);return (t.getMonth()+1)+'.'+pad2(t.getDate());}catch(e){return '';}}
  function voteCount(id){var vs=VOTES[id]||[];return {l:vs.filter(function(v){return v.val==='L';}).length,d:vs.filter(function(v){return v.val==='D';}).length};}
  /* 封面：布面相簿 */
  var c=page('mm-cover');var plate=el('div','mm-plate');plate.appendChild(el('p','mm-c-k','PHOTO ALBUM　二〇二七'));plate.appendChild(el('h1',null,'旅の栞'));plate.appendChild(el('p','mm-c-sub','日田 · 京都 · 福冈'));c.appendChild(plate);
  var ci=el('img','mm-c-logo');ci.src='icon-512.png';ci.alt='';c.appendChild(ci);
  if(mem.length)c.appendChild(el('p','mm-c-mem',mem.join('　·　')));
  /* 扉页 */
  var ep=page('mm-endpaper');var epl=el('div','mm-ep-label');epl.appendChild(el('span',null,'この本は'));epl.appendChild(el('b',null,(mem.length?mem.join('、'):'我们')+' 的'));epl.appendChild(el('span',null,'二〇二七年 秋の旅の記録です'));
  if(dates.length)epl.appendChild(el('em',null,fmtDate(dates[0])+' ～ '+fmtDate(dates[dates.length-1])));
  var stt=el('div','mm-ep-stats');[[String(visited),'个地方'],[String(allShots.length),'张照片'],['11','天']].forEach(function(q){var d=el('div');d.appendChild(el('b',null,q[0]));d.appendChild(el('span',null,q[1]));stt.appendChild(d);});epl.appendChild(stt);ep.appendChild(epl);
  /* 目录（页码最后才填） */
  var t=page('mm-toc');t.appendChild(el('h2',null,'もくじ'));t.appendChild(el('p','mm-h2s','目录'));var tl=el('ol','mm-toc-l');t.appendChild(tl);
  /* 每天：一页最多 3 个地点 */
  var dayFirst={};
  DAYS.forEach(function(D){var C=MMC[D.theme||'']||MMC[''];var sp=D.stops.filter(function(z){return z.kind!=='util';});
    var done=sp.filter(function(z){return S(z.id).shots.length;}),miss=sp.filter(function(z){return !S(z.id).shots.length;});
    var chunks=[];for(var i=0;i<done.length;i+=3)chunks.push(done.slice(i,i+3));if(!chunks.length)chunks=[[]];
    chunks.forEach(function(ch,ci2){var p=page('mm-day'+(ci2?' cont':''));p.style.setProperty('--tc',C.c);p.style.setProperty('--tt',C.t);p.style.setProperty('--tk',C.k);
      if(ci2===0)dayFirst[D.d]=pages.length;
      var tab=el('div','mm-tab');tab.appendChild(el('b',null,D.d));tab.appendChild(el('span',null,'DAY'));p.appendChild(tab);
      var hd=el('header','mm-dh');hd.appendChild(el('span','mm-dk',C.nm+'　'+D.lab+(ci2?'　つづき':'')));hd.appendChild(el('h3',null,D.title));if(D.sub&&!ci2)hd.appendChild(el('p','mm-dsub',D.sub));p.appendChild(hd);
      if(!ch.length){var em=el('div','mm-emptyday');em.appendChild(el('span',null,sp.length?'这一天的照片还没贴上来':'这一天在路上'));em.appendChild(el('small',null,sp.length?'回来后记得补上打卡照片':'移动日 · 自由行'));p.appendChild(em);}
      ch.forEach(function(s,k){var x=S(s.id);var blk=el('article','mm-spot '+(k%2?'r':'l'));
        var main=el('figure','mm-print-photo');var im=el('img');im.src=x.shots[0].src;im.alt='';main.appendChild(im);['a','b','c','d'].forEach(function(q){main.appendChild(el('i','mm-corner '+q));});blk.appendChild(main);
        var side=el('div','mm-side');var cap=el('div','mm-cap');cap.appendChild(el('h4',null,firstPart(s.name)));var sub=s.name.split('　')[1];if(sub)cap.appendChild(el('p','mm-sub',sub));
        var at=x.shots.map(function(q){return q.at;}).filter(Boolean).sort();if(at.length)cap.appendChild(el('span','mm-date',md(at[0])));
        var vc=voteCount(s.id);
        if(vc.l||vc.d){var vb=el('div','mm-votes');if(vc.l)vb.appendChild(el('span','mm-like','♥ '+vc.l));if(vc.d)vb.appendChild(el('span','mm-dis','✕ '+vc.d));cap.appendChild(vb);}
        side.appendChild(cap);
        var minis=[];if(x.shots.length>1)minis.push(x.shots[x.shots.length-1]);if(x.shots.length>2)minis.push(x.shots[Math.floor(x.shots.length/2)]);
        if(minis.length){var mr=el('div','mm-minis');minis.forEach(function(q,j){var f=el('figure','mm-mini m'+j);var mi=el('img');mi.src=q.src;mi.alt='';f.appendChild(mi);mr.appendChild(f);});side.appendChild(mr);}
        if(x.shots.length>3)side.appendChild(el('p','mm-more','还有 '+(x.shots.length-3)+' 张'));
        blk.appendChild(side);p.appendChild(blk);});
      if(ci2===chunks.length-1&&miss.length&&ch.length<3){p.appendChild(el('p','mm-miss','下次再来：'+miss.map(function(z){return firstPart(z.name);}).join('、')));}
      p.appendChild(el('footer','mm-run','旅の栞　·　'+D.lab+'　'+D.w));});});
  /* 大家最喜欢的地方 */
  var NM=(MEMS&&MEMS.length)||3;var rank=SPOTS.map(function(s){var vc=voteCount(s.id);return {s:s,l:vc.l,d:vc.d,net:vc.l-vc.d,n:S(s.id).shots.length};}).filter(function(r){return r.net>0;}).sort(function(a,b){return b.net-a.net||b.l-a.l||b.n-a.n;}).slice(0,6);
  var fv=page('mm-fav');fv.appendChild(el('h2',null,'お気に入り'));fv.appendChild(el('p','mm-h2s','大家最喜欢的地方'));var fg=el('div','mm-favgrid');
  if(!rank.length)fv.appendChild(el('p','mm-miss','还没有大家都喜欢的地方，回来后记得评价。'));
  rank.forEach(function(r,i){var f=el('figure','mm-fav-it');var x=S(r.s.id);if(x.shots.length){var im=el('img');im.src=x.shots[0].src;im.alt='';f.appendChild(im);}else f.appendChild(el('span','mm-noimg'));
    f.appendChild(el('b','mm-rank',String(i+1)));if(r.l>=NM&&r.d===0)f.appendChild(el('span','mm-allrec','全员推荐'));var fc=el('figcaption');fc.appendChild(el('span',null,firstPart(r.s.name)));fc.appendChild(el('em',null,'♥ '+r.l+(r.d?'　✕ '+r.d:'')));f.appendChild(fc);fg.appendChild(f);});fv.appendChild(fg);
  /* 旅费总结 */
  if(MEMS&&MEMS.length>1&&EXPS.length){var mp=page('mm-money');mp.appendChild(el('h2',null,'旅のおかね'));mp.appendChild(el('p','mm-h2s','旅费总结'));var tot=sumOf(EXPS);
    var big=el('div','mm-total');big.appendChild(el('span',null,'全程合计'));big.appendChild(el('b',null,yen(tot)));big.appendChild(el('small',null,'约 '+myr(tot)+'　·　'+EXPS.length+' 笔'));mp.appendChild(big);
    var SA=settleList(EXPS);var tb=el('div','mm-tbl');[['','付了','该分']].concat(MEMS.map(function(m){return [m,yen(SA.paid[m]),yen(SA.share[m])];})).forEach(function(r,ri){var row=el('div','mm-row'+(ri?'':' hd'));r.forEach(function(v){row.appendChild(el('span',null,v));});tb.appendChild(row);});mp.appendChild(tb);
    var mx=0,per=DAYS.map(function(D){var s=sumOf(dayExps(D.d));mx=Math.max(mx,s);return [D,s];});
    var chb=el('div','mm-bars');per.forEach(function(q){var C=MMC[q[0].theme||'']||MMC[''];var r=el('div','mm-bar-r');r.appendChild(el('span',null,q[0].lab));var tr=el('i');var f=el('em');f.style.width=(mx?q[1]/mx*100:0)+'%';f.style.background=C.c;tr.appendChild(f);r.appendChild(tr);r.appendChild(el('b',null,q[1]?yen(q[1]):'—'));chb.appendChild(r);});mp.appendChild(chb);}
  /* 封底 */
  var bk=page('mm-back');var bp=el('div','mm-plate small');bp.appendChild(el('h2',null,'おつかれさまでした'));bp.appendChild(el('p',null,'旅はまだ続く。下一趟旅行见。'));bk.appendChild(bp);bk.appendChild(el('p','mm-c-k','旅の栞　二〇二七'));
  /* 目录页码、页码、左右页 */
  DAYS.forEach(function(D){var C=MMC[D.theme||'']||MMC[''];var li=el('li');var dot=el('i');dot.style.background=C.c;li.appendChild(dot);li.appendChild(el('b',null,D.lab));li.appendChild(el('span',null,D.title));li.appendChild(el('u'));li.appendChild(el('em',null,String(dayFirst[D.d]||'')));tl.appendChild(li);});
  pages.forEach(function(p,i){if(i>1&&i<pages.length-1){p.appendChild(el('span','mm-pn',String(i+1)));}if(i%2===1)p.classList.add('even');});
  document.body.appendChild(ov);document.body.classList.add('mm-open');document.documentElement.style.overflow='hidden';convIfTC(ov);cleanup=buildFlip(ov,pages);
  /* 照片全部载入后才能打印 */
  var imgs=[].slice.call(book.querySelectorAll('img')),left=imgs.length;function tick(){left--;st.textContent=T(left>0?'照片载入中 '+(imgs.length-left)+' / '+imgs.length:'共 '+pages.length+' 页，可以打印了');if(left<=0)pr.disabled=false;}
  if(!left){st.textContent=T('共 '+pages.length+' 页，可以打印了');pr.disabled=false;}imgs.forEach(function(im){if(im.complete)tick();else{im.onload=tick;im.onerror=function(){im.classList.add('mm-bad');tick();};}});
}
