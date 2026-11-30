/* ===== 行程：每天的区块、地点档案卡、路段 ===== */
var MQ=window.matchMedia?matchMedia('(max-width:560px)'):null;   /* iPhone 宽度 */
function shotCols(){return MQ&&MQ.matches?3:4;}
var art=null;            /* 有金钥时 {gh:true}：显示上传 / 删除按钮 */
var PROGRESS=null;       /* [已打卡, 总数] */

/* 当天第一段路的出发点（DAYS 里 from 的经纬度） */
var ORIGINS={'33.3170211':{jp:'日田駅',name:'日田站',pid:'ChIJG4EC2BdqQTURjvPBA4DW9Yg'},'33.2406418':{jp:'奥日田温泉うめひびき',name:'うめひびき',pid:'ChIJc0shDHRAQTURaWhxgCY1_bY'}};
function originOf(s){var o=ORIGINS[s.from[0]]||{jp:null,name:'出发点',pid:null};return {jp:o.jp,name:o.name,lat:s.from[0],lng:s.from[1],pid:o.pid};}

/* 目的地照片：大图 + 缩图列；没有照片时整块连到 Google Maps */
function gallery(s,st){
  var gal=el('div','gal ref');var lead=el('div','lead');
  if(st.refs.length){var li=el('img');li.src=st.refs[0];li.alt=s.name+' 目的地照片';lead.appendChild(li);lead.onclick=function(){openLB(s.id,'refs',0);};}
  else{
    var e=el('div','empty');e.style.cssText='position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#B9AC8C;font-size:13px;text-align:center;padding:16px;background:repeating-linear-gradient(135deg,#3a352b 0 10px,#342f26 10px 20px)';
    e.appendChild(el('strong',null,'目的地照片'));
    var g=place(s);
    e.appendChild(el('span',null,g?'点这里打开 Google Maps 看实景照片':'尚无照片'));
    if(g){var ov=lnk(null,'',g);ov.setAttribute('aria-label','在 Google Maps 看 '+s.name+' 的照片');ov.style.cssText='position:absolute;inset:0;z-index:1';lead.style.cursor='pointer';lead.appendChild(ov);}else lead.style.cursor='default';
    lead.appendChild(e);
  }
  if(st.shots.length){var KT=TT(s.id);var sp=el('div','stamp'+KT.stc,KT.stamp);sp.appendChild(el('small',null,fmt(st.shots[0].at)));lead.appendChild(sp);}
  gal.appendChild(lead);
  if(st.refs.length>1){
    var cols=(MQ&&MQ.matches)?4:6,rest=st.refs.length-1,showN=rest>cols?cols-1:rest;
    var th=el('div','thumbs rthumbs');th.style.gridTemplateColumns='repeat('+cols+',1fr)';
    for(var ti=1;ti<=showN;ti++){(function(i){var b=el('button');b.type='button';b.setAttribute('aria-label','目的地照片 '+(i+1));var im=el('img');im.src=st.refs[i];im.alt='';im.loading='lazy';b.appendChild(im);b.onclick=function(){openLB(s.id,'refs',i);};th.appendChild(b);})(ti);}
    if(rest>cols)th.appendChild(moreBtn('查看全部 '+st.refs.length+' 张目的地照片',st.refs[showN+1],rest-showN,'全部',function(){openGallery(s.id,'refs');}));
    gal.appendChild(th);
    var cnt=el('span','lead-n');cnt.textContent=st.refs.length+' 张';lead.appendChild(cnt);
  }
  return gal;
}
/* 「+N 更多」格子：模糊的背景图 + 数字 */
function moreBtn(label,bgSrc,n,word,onclick){
  var mb=el('button','more');mb.type='button';mb.setAttribute('aria-label',label);var bg=el('img');bg.src=bgSrc;bg.alt='';bg.loading='lazy';mb.appendChild(bg);
  var ml=el('span','more-l');ml.appendChild(el('b',null,'+'+n));ml.appendChild(el('span',null,word));mb.appendChild(ml);mb.onclick=onclick;return mb;
}

/* 打卡地点的档案卡 */
function card(s,no,mode){
  var st=S(s.id),KT=TT(s.id);
  var d=el('article','dossier');d.id='spot-'+s.id;
  var f=el('div','file');f.appendChild(el('b',null,KT.file+no));f.appendChild(el('span',null,st.shots.length?KT.done:KT.undone));d.appendChild(f);
  d.appendChild(gallery(s,st));
  var body=el('div','body');var h4=el('h4');if(s.t)h4.appendChild(el('span','time',s.t));h4.appendChild(document.createTextNode(s.name));if(s.flag)h4.appendChild(el('span','flag',s.flag));
  body.appendChild(h4);body.appendChild(el('p',null,s.note));
  if(s.addr)body.appendChild(lnk('addr','📍 '+s.addr,place(s)));
  if(s.tel){var tl=el('a','telk','📞 '+s.tel);tl.href='tel:'+s.tel.replace(/-/g,'');body.appendChild(tl);}
  if(s.ginfo)body.appendChild(el('div','tel ginfo',s.ginfo));
  body.appendChild(voteBox(s));
  d.appendChild(body);
  /* 打卡照片 */
  var gl=el('div','glabel');gl.appendChild(el('span',null,'打卡照片　'+st.shots.length+' 张'));
  if(st.shots.length){var sb=el('button','sh-btn');sb.type='button';sb.innerHTML=svgIcon('<rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M9 8h6M9 12h6M9 16h3"/>');sb.appendChild(document.createTextNode('制作分享图'));sb.onclick=function(){openSharePicker(s.id);};gl.appendChild(sb);}
  d.appendChild(gl);
  var sh=el('div','shots');
  if(!st.shots.length)sh.appendChild(el('div','none','还没有人来调查过。'));
  var cols=shotCols(),n=st.shots.length,showN=n>cols?cols-1:n;
  st.shots.slice(0,showN).forEach(function(p,i){var b=el('button');b.type='button';b.setAttribute('aria-label','打卡照片 '+(i+1));var im=el('img');im.src=p.src;im.alt='';im.loading='lazy';b.appendChild(im);b.onclick=function(){openLB(s.id,'shots',i);};sh.appendChild(b);});
  if(n>cols)sh.appendChild(moreBtn('查看全部 '+n+' 张打卡照片',st.shots[showN].src,n-showN,'更多',function(){openGallery(s.id);}));
  sh.style.gridTemplateColumns='repeat('+cols+',1fr)';
  d.appendChild(sh);
  if(s.lat)d.appendChild(goBlock(s,mode));
  if(art){var acts=el('div','acts');var up=el('button','up');up.appendChild(ic('camera'));up.appendChild(el('span','tx','上传打卡照片'));up.type='button';up.onclick=function(){pick(s.id,'shots');};acts.appendChild(up);d.appendChild(acts);}
  /* 底部小工具 */
  var t3=el('div','tools3');var g=place(s);
  function tool(node,icn,txt){node.className='tool';node.appendChild(ic(icn));node.appendChild(el('span',null,txt));t3.appendChild(node);}
  if(g)tool(lnk(null,'',g),'photo','Google 照片');
  if(s.off)tool(lnk(null,'',s.off),'scroll','官方页面');
  if(art){var rf=el('button');rf.type='button';rf.onclick=function(){pick(s.id,'refs');};tool(rf,'plus','加目的地照片');}
  if(t3.children.length){t3.style.gridTemplateColumns='repeat('+t3.children.length+',1fr)';d.appendChild(t3);}else{var spc=el('div');spc.style.height='12px';d.appendChild(spc);}
  return d;
}

/* 不打卡的交通 / 取车站 */
function utilCard(s,mode){
  var d=el('div','util');var hh=el('h4');if(s.t)hh.appendChild(el('span','time',s.t));hh.appendChild(document.createTextNode(s.name));d.appendChild(hh);d.appendChild(el('p',null,s.note));
  if(s.addr)d.appendChild(lnk('addr','📍 '+s.addr,place(s)));
  if(s.q){var nb=el('div','nx-b one');nb.appendChild(plate(null,'route','Google Maps 查路线',s.transit?dir(s.from.join(','),s.q,'transit'):go({q:s.q},mode)));d.appendChild(nb);}
  else if(s.lat)d.appendChild(goBlock(s,mode));
  return d;
}

/* 两站之间的路段：移动方式、估计时间距离、查看地图 */
function leg(a,b,mode,s){
  var m=s.mode||(s.walkFromPrev?'walking':mode);
  var e=est([a.lat,a.lng],[b.lat,b.lng],m);if(s.offMin&&(!s.from||a.lat===s.from[0]||s.id==='clover'))e.min=s.offMin;
  var box=el('div','leg');var nm=el('div','lgn');nm.appendChild(el('span',null,short(a.name||'出发点')));nm.appendChild(el('i',null,' → '));nm.appendChild(el('span',null,short(b.name)));box.appendChild(nm);var t=el('div','lg');
  if(s.same){t.appendChild(el('b',null,'同一地点'));t.appendChild(el('small',null,'博物馆就在道之驿里面'));box.appendChild(t);return box;}
  var how=s.ferry?'渡船':(m==='walking'?'步行':(m==='transit'?'电车':'开车'));
  t.appendChild(el('b',null,how+' 约 '+e.min+' 分钟'));t.appendChild(document.createTextNode('　'+kmTxt(e.km)));
  var note=s.official?s.official:(s.fromNote&&!s._inner?s.fromNote+'。估计值':'估计值，按导航看实时路况');
  if(s.taxi)note='步行较远，打车约 '+Math.max(5,Math.round(e.km/25*60)+3)+' 分钟。'+note;
  t.appendChild(el('small',null,note));box.appendChild(t);
  var lr=el('div','lgr');lr.appendChild(plate('lgbtn','route','查看地图距离',route(a,b,m)));box.appendChild(lr);
  return box;
}

/* ---- 各主题的装饰 ---- */
function fukTop(D){
  var ilt=el('div','il-top');ilt.setAttribute('aria-hidden','true');ilt.innerHTML=FKSCENE;
  var tb=el('div','il-title');tb.appendChild(el('b',null,'FUKUOKA'));tb.appendChild(el('span','il-sub','Food - Yatai - City'));tb.appendChild(el('span','il-brand','★ TABI NO SHIORI ★'));tb.appendChild(el('span','il-no','2027  No.'+String(D.d).padStart(2,'0')));ilt.appendChild(tb);
  return ilt;
}
function kyoDecor(sec){
  var lv=el('div','ky-leaves');lv.setAttribute('aria-hidden','true');
  for(var li=0;li<6;li++){var lf=el('span');lf.innerHTML=KYI.maple;lf.style.left=(8+li*16)+'%';lf.style.animationDelay=(li*1.7)+'s';lf.style.animationDuration=(9+li%3*2)+'s';lv.appendChild(lf);}
  sec.appendChild(lv);
  var tb=el('div','ky-torii');tb.setAttribute('aria-hidden','true');tb.innerHTML=new Array(9).join(KYI.torii);sec.appendChild(tb);
}
function konDecor(sec,D){
  var kn=el('div','k-notes');kn.setAttribute('aria-hidden','true');['♪','♫','♪','♬'].forEach(function(c){kn.appendChild(el('span',null,c));});sec.appendChild(kn);
  var tp=el('div','k-tape');tp.setAttribute('aria-hidden','true');for(var q=0;q<4;q++)tp.appendChild(el('i'));sec.appendChild(tp);
  /* 白板：本日部活清单 */
  var wb=el('div','k-wb');var wi=el('div','k-wb-in');wi.appendChild(el('p','k-wb-t','本日部活 ♪'));var ol=el('ol');var items=D.stops.filter(function(z){return z.kind!=='util';});
  items.slice(0,6).forEach(function(z,ii){var li=el('li','m'+(ii%3));li.textContent=firstPart(z.name).replace(/（.*?）/,'');ol.appendChild(li);});
  if(items.length>6)ol.appendChild(el('li','m2','…还有 '+(items.length-6)+' 处'));
  wi.appendChild(ol);wi.appendChild(el('p','k-wb-s','放課後ティータイム'));var dood=el('span','k-wb-d');dood.innerHTML=KICN.tea;wi.appendChild(dood);wb.appendChild(wi);
  var tray=el('div','k-wb-tray');['#2D6FD1','#E2556A','#333'].forEach(function(c){var mk=el('i');mk.style.background=c;tray.appendChild(mk);});wb.appendChild(tray);sec.appendChild(wb);
  var bw=el('div','k-bandw');var band=el('div','k-band');band.setAttribute('aria-hidden','true');band.innerHTML=['rabbit','guitar','bass','keys','drums','tea','turtle'].map(function(k){return KICN[k];}).join('');bw.appendChild(band);bw.appendChild(el('span','k-cap','楼梯扶手上的兔子和乌龟，也在等你们练团 ♪'));sec.appendChild(bw);
}
/* 卡片右上角的主题贴纸 */
function sticker(theme,no){
  if(theme==='kon')return stk('k-stk',KICN[KSEQ[no%KSEQ.length]]);
  if(theme==='fuk')return stk('fk-stk',FKI[FKSEQ[no%FKSEQ.length]]);
  if(theme==='kyo')return stk('ky-stk',KYI[KYSEQ[no%KYSEQ.length]]);
  return null;
  function stk(c,svg){var x=el('span',c);x.setAttribute('aria-hidden','true');x.innerHTML=svg;return x;}
}
/* 整天路线 + 全天移动估计（不含 transit 日） */
function dayTools(D,pts){
  var tools=el('div','daytools');
  if(pts.length>=2&&D.mode!=='transit'){
    tools.appendChild(plate(null,'route','整天路线',dayRoute(pts,D.mode)));
    var tot=0,tm=0;
    if(pts[0].from){var e0=est(pts[0].from,[pts[0].lat,pts[0].lng],D.mode);tot+=e0.km;tm+=e0.min;}
    for(var i=1;i<pts.length;i++){if(pts[i].same)continue;var e=est([pts[i-1].lat,pts[i-1].lng],[pts[i].lat,pts[i].lng],pts[i].mode||(pts[i].walkFromPrev?'walking':D.mode));if(pts[i].offMin)e.min=pts[i].offMin;tot+=e.km;tm+=e.min;}
    tools.appendChild(el('span',null,'全天移动约 '+tot.toFixed(1)+' 公里，'+(D.mode==='walking'?'步行':(D.mode==='transit'?'交通':'车程'))+'约 '+tm+' 分钟（估计）'));
  }
  return tools;
}
/* 每天区块里的分账小条 */
function dayStrip(D){
  var st=dayStatus(D.d);var sum=st.sum||0;
  var strip=el('div','sp-strip');var tx=el('div','sp-st-t');
  tx.appendChild(el('span',null,D.theme==='kon'?'今日社费':(D.theme==='kyo'?'本日旅费':(D.theme==='fuk'?FK.day:'本日开销'))));tx.appendChild(el('b',null,yen(sum)));
  tx.appendChild(el('small',null,st.n?(st.tx.length?(st.left?'还有 '+st.left+' 笔没付':'✓ 已结清'):'刚好打平'):'还没有开销'));strip.appendChild(tx);
  var bx=el('div','sp-st-b');var vw=el('a','sp-st-v','结账');vw.href='#split';vw.onclick=function(){selectSplitDay(D.d);};bx.appendChild(vw);
  if(token()){var ad=el('button','sp-st-add','＋ 记一笔');ad.type='button';ad.onclick=function(){expenseEditor(null,D);};bx.appendChild(ad);}
  strip.appendChild(bx);if(st.n&&st.tx.length&&!st.left)strip.classList.add('done');
  return strip;
}

/* 重画整个行程（以及分账、进度条）。外部一律呼叫 build()（在 ui.js），它会再处理捲动 / 动画 */
function renderDays(){
  var root=document.getElementById('days');root.textContent='';
  var dn=document.getElementById('daynav');if(dn)dn.textContent='';
  var no=0,done=0;
  DAYS.forEach(function(D){
    var sec=el('div');sec.id='day-'+D.d;if(D.theme)sec.className=D.theme;
    if(dn){var a=el('a',null,D.lab+' '+D.w);a.href='#day-'+D.d;dn.appendChild(a);}
    var hd=el('div','dayhead');hd.appendChild(el('span','dd',D.lab));hd.appendChild(el('h3',null,D.w+'　'+D.title));hd.appendChild(el('small',null,D.sub));
    if(D.theme==='fuk')sec.appendChild(fukTop(D));
    sec.appendChild(hd);
    if(D.theme==='kyo')kyoDecor(sec);
    if(D.theme==='kon')konDecor(sec,D);
    var pts=D.stops.filter(function(s){return s.lat;});
    var tools=dayTools(D,pts);if(tools.children.length)sec.appendChild(tools);
    if(MEMS&&MEMS.length>=2)sec.appendChild(dayStrip(D));
    var r=el('div','route');var prev=null;
    D.stops.forEach(function(s){
      if(s.from&&s.lat&&!prev)r.appendChild(leg(originOf(s),s,D.mode,s));
      if(prev&&s.lat)r.appendChild(leg(prev,s,D.mode,s));
      if(s.kind==='util')r.appendChild(utilCard(s,D.mode));
      else{no++;if(S(s.id).shots.length)done++;var cd=card(s,String(no).padStart(2,'0'),D.mode);var sk=sticker(D.theme,no);if(sk)cd.appendChild(sk);r.appendChild(cd);}
      if(s.lat)prev=s;
    });
    sec.appendChild(r);root.appendChild(sec);
  });
  renderSplit();if(dn){var sa=el('a',null,'分账');sa.href='#split';dn.appendChild(sa);}
  PROGRESS=[done,SPOTS.length];paintCount();
  document.getElementById('fill').style.width=(done/SPOTS.length*100)+'%';
  var m=document.getElementById('meter');if(m)m.classList.toggle('hidden',!art);
}
/* 状态列的进度文字（随目前所在的主题换说法） */
function paintCount(){var c=document.getElementById('count');if(!c||!PROGRESS)return;var t=document.body.getAttribute('data-th')||'';c.textContent=(TH[t]||TH['']).cnt+PROGRESS[0]+' / '+PROGRESS[1];}
