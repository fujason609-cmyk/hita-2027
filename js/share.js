/* ===== 分享图（IG 限时动态 9:16 / 贴文 4:5） =====
 * 流程：openSharePicker 选照片 → openShareEditor 调整每格的位置和缩放 → make*Poster 用 canvas 画 → showPoster 预览、保存。
 * 每个主题一种设计：makePoster（进击的巨人）、makeKonPoster、makeKyoPoster、makeFukIllus；makePlain 是纯拼图。
 * make* 的 mode==='bg' 时只画背景、回传每格位置，给编辑器当底图。
 */
function loadCORS(src){return new Promise(function(res,rej){var im=new Image();im.crossOrigin='anonymous';im.onload=function(){res(im);};im.onerror=function(){rej(src);};im.src=src+(src.indexOf('?')<0?'?':'&')+'cv=1';});}
function openSharePicker(id){
  var st=S(id),spot=spotById(id);if(!st.shots.length)return;
  var sel=[],fmtSel='story',styleSel='aot',isKon=themeOf(id);
  var ov=el('div','gal-ov sh-ov'+(isKon?' '+isKon+'ov':''));ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  var hd=el('div','gal-hd');var ht=el('div','gal-ht');ht.appendChild(el('p','gal-unit',(TH[isKon]||TH['']).unit+'　制作分享图'));ht.appendChild(el('h3',null,spot.name.split('　')[0]));var cnt=el('span','gal-n');ht.appendChild(cnt);hd.appendChild(ht);
  var x=el('button','gal-x','取消');x.type='button';x.onclick=function(){ov.remove();document.documentElement.style.overflow='';};hd.appendChild(x);ov.appendChild(hd);
  var opts=el('div','sh-opts');var fm=el('div','sh-fmt');
  [['story','限时动态','9:16'],['post','贴文','4:5']].forEach(function(o){var b=el('button',o[0]===fmtSel?'on':'');b.type='button';var fr=el('i','sh-shape '+o[0]);b.appendChild(fr);var t=el('span');t.appendChild(el('b',null,'IG '+o[1]));t.appendChild(el('small',null,o[2]));b.appendChild(t);
    b.onclick=function(){fmtSel=o[0];[].forEach.call(fm.children,function(c){c.classList.toggle('on',c===b);});};fm.appendChild(b);});
  opts.appendChild(fm);
  var sy=el('div','sh-style');[['aot',(TH[isKon]||TH['']).sty,'主题设计'],['plain','纯拼图','只拼照片']].forEach(function(o){var b=el('button',o[0]===styleSel?'on':'');b.type='button';var si=el('span','sty-in');si.appendChild(el('b',null,o[1]));si.appendChild(el('small',null,o[2]));b.appendChild(si);
    b.onclick=function(){styleSel=o[0];[].forEach.call(sy.children,function(c){c.classList.toggle('on',c===b);});};sy.appendChild(b);});
  opts.appendChild(sy);opts.appendChild(el('p','sh-tip','从零开始点选照片，最多 9 张，数字是排列顺序。'));ov.appendChild(opts);
  var g=el('div','gal-grid sh-grid');
  function paint(){cnt.textContent='已选 '+sel.length+' / 9';[].forEach.call(g.children,function(b,i){var k=sel.indexOf(i);b.classList.toggle('picked',k>=0);b.querySelector('.sh-no').textContent=k>=0?String(k+1):'';b.classList.toggle('dim',k<0&&sel.length>=9);});go.disabled=!sel.length;}
  st.shots.forEach(function(p,i){var b=el('button','gal-it');b.type='button';var im=el('img');im.src=p.src;im.alt='';im.loading='lazy';b.appendChild(im);b.appendChild(el('span','sh-no'));
    b.onclick=function(){var k=sel.indexOf(i);if(k>=0)sel.splice(k,1);else if(sel.length<9)sel.push(i);paint();};g.appendChild(b);});
  ov.appendChild(g);
  var ft=el('div','sh-foot');var go=el('button','sh-go');go.type='button';go.textContent='下一步：调整照片';ft.appendChild(go);ov.appendChild(ft);
  go.onclick=function(){if(!sel.length)return;ov.style.display='none';openShareEditor(id,sel.slice(),fmtSel,styleSel,isKon,function(){ov.style.display='';document.documentElement.style.overflow='hidden';});};
  document.body.appendChild(ov);document.documentElement.style.overflow='hidden';paint();markLoaded();
  convIfTC(ov);
}
function layoutRows(n,fmt){var S9={1:[1],2:[1,1],3:[1,2],4:[2,2],5:[1,2,2],6:[2,2,2],7:[1,3,3],8:[2,3,3],9:[3,3,3]};var P9={1:[1],2:[2],3:[1,2],4:[2,2],5:[2,3],6:[3,3],7:[2,2,3],8:[3,2,3],9:[3,3,3]};return (fmt==='story'?S9:P9)[n];}
function svgImg(svg){return new Promise(function(res){var im=new Image();im.onload=function(){res(im);};im.onerror=function(){res(null);};im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));});}

function makeKyoPoster(id,idxs,fmt,adj,mode){
  var st=S(id),spot=spotById(id);var W=1080,H=fmt==='story'?1920:1350;
  var shots=idxs.map(function(i){return st.shots[i];});
  var fontsP=(document.fonts&&document.fonts.load)?Promise.all(['400 120px "Ma Shan Zheng"','700 34px "Noto Serif SC"'].map(function(f){return document.fonts.load(f,T(spot.name)+'京都旅帖参拜完成地点');})).catch(function(){}):Promise.resolve();
  var keys=Object.keys(KYI);var iconsP=Promise.all(keys.map(function(k){return svgImg(KYI[k]);})).then(function(a){var o={};keys.forEach(function(k,i){o[k]=a[i];});return o;});
  return Promise.all([fontsP,iconsP].concat(shots.map(function(s){return loadCORS(s.src);}))).then(function(rs){
    var ic=rs[1],imgs=rs.slice(2);var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
    var BRUSH='"Ma Shan Zheng","Noto Serif SC",serif',SERIF='"Noto Serif SC","Songti SC",serif';var VER='#C8402B',IND='#2E4A7D',INK='#2A2620',GOLD='#B0894F';
    x.fillStyle='#F4EEE2';x.fillRect(0,0,W,H);
    for(var q=0;q<1800;q++){x.strokeStyle='rgba(160,140,110,'+(Math.random()*.08)+')';x.lineWidth=1;var fx=Math.random()*W,fy=Math.random()*H,fl=8+Math.random()*26,fa=Math.random()*Math.PI;x.beginPath();x.moveTo(fx,fy);x.lineTo(fx+Math.cos(fa)*fl,fy+Math.sin(fa)*fl);x.stroke();}
    /* seigaiha band */
    var bh=fmt==='story'?120:90;x.save();x.beginPath();x.rect(0,0,W,bh);x.clip();x.fillStyle=IND;x.fillRect(0,0,W,bh);x.strokeStyle='rgba(244,238,226,.35)';x.lineWidth=2;
    for(var ry=bh+20,row=0;ry>-40;ry-=18,row++){for(var rx=(row%2?0:30);rx<W+60;rx+=60){for(var rr=26;rr>4;rr-=7){x.beginPath();x.arc(rx,ry,rr,Math.PI,0);x.stroke();}}}x.restore();
    x.fillStyle=GOLD;x.fillRect(0,bh,W,6);
    /* frame */
    x.strokeStyle=IND;x.lineWidth=2;x.strokeRect(40,bh+30,W-80,H-bh-70);x.strokeStyle='rgba(46,74,125,.35)';x.strokeRect(50,bh+40,W-100,H-bh-90);
    /* title */
    var title=T(spot.name.split('　')[0]);var ts=fmt==='story'?140:110;x.font='400 '+ts+'px '+BRUSH;while(x.measureText(title).width>W-360&&ts>60){ts-=4;x.font='400 '+ts+'px '+BRUSH;}
    var ty=bh+60+ts;x.fillStyle=INK;x.fillText(title,96,ty);
    var sub=spot.name.split('　')[1]||'';x.font='700 '+(fmt==='story'?38:30)+'px '+SERIF;x.fillStyle=IND;var sy=ty+(fmt==='story'?62:48);x.fillText(T(sub),100,sy);
    x.font='700 '+(fmt==='story'?26:22)+'px '+SERIF;x.fillStyle=GOLD;var tag=T('京都旅帖　二〇二七　秋');var tx=100;for(var t=0;t<tag.length;t++){x.fillText(tag[t],tx,sy+(fmt==='story'?48:38));tx+=x.measureText(tag[t]).width+6;}
    var isz=fmt==='story'?120:96;if(ic.torii)x.drawImage(ic.torii,W-96-isz,bh+50,isz,isz);if(ic.maple){x.save();x.translate(W-96-isz-40,bh+60+isz);x.rotate(-.4);x.drawImage(ic.maple,-30,-30,60,60);x.restore();}
    x.strokeStyle=VER;x.lineWidth=3;x.beginPath();x.moveTo(100,sy+(fmt==='story'?78:62));x.lineTo(W-100,sy+(fmt==='story'?78:62));x.stroke();
    /* photos */
    var foot=fmt==='story'?220:170;var ax=100,ay=sy+(fmt==='story'?112:88),aw=W-200,ah=H-foot-ay,gap=fmt==='story'?24:20;
    var rows=layoutRows(imgs.length,fmt),rh=(ah-gap*(rows.length-1))/rows.length,k=0,inner=[];
    rows.forEach(function(cols,ri){var cw=(aw-gap*(cols-1))/cols;for(var ci=0;ci<cols;ci++){var im=imgs[k];var px=ax+ci*(cw+gap),py=ay+ri*(rh+gap);
      x.fillStyle='rgba(42,38,32,.12)';x.fillRect(px+5,py+6,cw,rh);x.fillStyle='#FFFDF8';x.fillRect(px,py,cw,rh);x.strokeStyle=IND;x.lineWidth=1.5;x.strokeRect(px,py,cw,rh);
      var m=10,ix=px+m,iy=py+m,iw=cw-m*2,ih=rh-m*2;inner.push({x:ix,y:iy,w:iw,h:ih});
      if(mode!=='bg')drawAdj(x,im,ix,iy,iw,ih,adj&&adj[k]);else{x.fillStyle='#E8E0D0';x.fillRect(ix,iy,iw,ih);}
      x.fillStyle=GOLD;[[px,py],[px+cw-14,py],[px,py+rh-14],[px+cw-14,py+rh-14]].forEach(function(q){x.fillRect(q[0],q[1],14,3);x.fillRect(q[0]+(q[0]>px?11:0),q[1],3,14);});k++;}});
    /* falling leaves */
    if(ic.maple){[[0.12,0.62,.6,38],[0.88,0.45,-.5,44],[0.07,0.86,.2,30]].forEach(function(q){x.save();x.translate(W*q[0],H*q[1]);x.rotate(q[2]);x.globalAlpha=.9;x.drawImage(ic.maple,-q[3]/2,-q[3]/2,q[3],q[3]);x.restore();});}
    /* hanko */
    var last=shots.map(function(s){return s.at;}).filter(Boolean).sort().pop();var S2=fmt==='story'?150:124,hx=W-110-S2,hy=ay-S2*.55;
    x.save();x.translate(hx+S2/2,hy+S2/2);x.rotate(-.08);x.globalAlpha=.92;x.strokeStyle=VER;x.lineWidth=6;x.strokeRect(-S2/2,-S2/2,S2,S2);x.lineWidth=2;x.strokeRect(-S2/2+9,-S2/2+9,S2-18,S2-18);
    x.fillStyle=VER;x.textAlign='center';x.font='400 '+Math.round(S2*.3)+'px '+BRUSH;var t1=T('参拜'),t2=T('完成');x.fillText(t1,0,-S2*.04);x.fillText(t2,0,S2*.28);
    x.font='700 '+Math.round(S2*.1)+'px '+SERIF;x.fillText(last?fmtDate(last):'2027',0,S2*.42);x.restore();x.textAlign='left';
    /* footer */
    var fy=H-foot+(fmt==='story'?70:54);x.fillStyle=VER;x.font='700 '+(fmt==='story'?24:20)+'px '+SERIF;x.fillText(T('参拜地点'),100,fy);
    if(spot.addr){x.fillStyle=INK;x.font='700 '+(fmt==='story'?32:26)+'px '+SERIF;var ad=T(spot.addr);while(x.measureText(ad).width>W-560&&ad.length>4)ad=ad.slice(0,-1);x.fillText(ad,100,fy+(fmt==='story'?48:38));}
    var bi=fmt==='story'?56:44,bx=W-100-bi*4-30;['lantern','fan','omamori','dango'].forEach(function(n,i){if(ic[n])x.drawImage(ic[n],bx+i*(bi+10),fy-bi*.6,bi,bi);});
    x.textAlign='right';x.font='400 '+(fmt==='story'?34:28)+'px '+BRUSH;x.fillStyle=IND;x.fillText(T('京都 · 2027'),W-100,fy+(fmt==='story'?60:48));x.textAlign='left';
    return finishCanvas(c,mode,inner,imgs,W,H);
  });
}

function makeFukIllus(id,idxs,fmt,adj,mode){
  var st=S(id),spot=spotById(id);var W=1080,H=fmt==='story'?1920:1350;var shots=idxs.map(function(i){return st.shots[i];});
  var fontsP=(document.fonts&&document.fonts.load)?Promise.all(['700 120px "Fredoka"','400 90px "ZCOOL KuaiLe"','700 30px "Noto Sans SC"'].map(function(f){return document.fonts.load(f,T(spot.name)+'FUKUOKA Food Yatai City TABI NO SHIORI 0123456789 福冈到访地点');})).catch(function(){}):Promise.resolve();
  var keys=Object.keys(FKI);var iconsP=Promise.all(keys.map(function(k){return svgImg(FKI[k]);}).concat([svgImg(FKSCENE)])).then(function(a){var o={};keys.forEach(function(k,i){o[k]=a[i];});o.scene=a[keys.length];return o;});
  return Promise.all([fontsP,iconsP].concat(shots.map(function(s){return loadCORS(s.src);}))).then(function(rs){
    var ic=rs[1],imgs=rs.slice(2);var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
    var ROUND='"Fredoka","ZCOOL KuaiLe","Noto Sans SC",sans-serif',CUTE='"ZCOOL KuaiLe","Fredoka","Noto Sans SC",sans-serif',SANS='"Noto Sans SC",sans-serif';var PK='#F28FA6',BL='#6FB3E0',BR='#A08C76',INK='#5A4636';
    x.fillStyle='#F8F1E4';x.fillRect(0,0,W,H);for(var q=0;q<3500;q++){x.fillStyle='rgba(160,140,118,'+(Math.random()*.06)+')';x.fillRect(Math.random()*W,Math.random()*H,2,2);}
    /* top: sky + sun + clouds */
    var sh=fmt==='story'?360:250;x.save();x.fillStyle='#BFE3F7';x.strokeStyle='#fff';x.lineWidth=10;x.beginPath();x.moveTo(60,sh);x.lineTo(60,140);x.bezierCurveTo(60,60,180,40,300,70);x.bezierCurveTo(420,10,620,20,700,70);x.bezierCurveTo(860,40,1020,90,1020,190);x.lineTo(1020,sh);x.closePath();x.fill();x.stroke();x.restore();
    function cloud(cx,cy,s){x.save();x.translate(cx,cy);x.scale(s,s);x.fillStyle='#fff';x.strokeStyle='#E6EEF5';x.lineWidth=3;x.beginPath();x.arc(0,0,34,Math.PI,0);x.arc(44,-14,40,Math.PI,0);x.arc(92,0,30,Math.PI,0);x.lineTo(122,20);x.lineTo(-34,20);x.closePath();x.fill();x.stroke();x.restore();}
    cloud(170,170,1);cloud(560,120,.8);cloud(860,230,.7);if(ic.sun)x.drawImage(ic.sun,W-300,60,190,190);
    /* blob trees corners */
    function blob(cx,cy,r,col){x.fillStyle=col;x.strokeStyle='#fff';x.lineWidth=8;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.fill();x.stroke();}
    /* photos area */
    var titleH=fmt==='story'?420:330;var ax=80,ay=sh-10,aw=W-160,ah=H-titleH-ay,gap=fmt==='story'?26:20;var frames=['#F4B6C2','#BFE3F7','#F6D77A','#A8D5A2'];
    var rows=layoutRows(imgs.length,fmt),rh=(ah-gap*(rows.length-1))/rows.length,k=0,inner=[];
    rows.forEach(function(cl,ri){var cw=(aw-gap*(cl-1))/cl;for(var ci=0;ci<cl;ci++){var px=ax+ci*(cw+gap),py=ay+ri*(rh+gap),col=frames[k%4];
      x.fillStyle=col;x.strokeStyle='#fff';x.lineWidth=10;x.beginPath();x.roundRect?x.roundRect(px,py,cw,rh,30):x.rect(px,py,cw,rh);x.fill();x.stroke();
      var m=18,ix=px+m,iy=py+m,iw=cw-m*2,ih=rh-m*2;inner.push({x:ix,y:iy,w:iw,h:ih});
      if(mode!=='bg'){x.save();x.beginPath();x.roundRect?x.roundRect(ix,iy,iw,ih,18):x.rect(ix,iy,iw,ih);x.clip();drawAdj(x,imgs[k],ix,iy,iw,ih,adj&&adj[k]);x.restore();x.strokeStyle='#fff';x.lineWidth=6;x.beginPath();x.roundRect?x.roundRect(ix,iy,iw,ih,18):x.rect(ix,iy,iw,ih);x.stroke();}else{x.fillStyle='#FFFDF7';x.fillRect(ix,iy,iw,ih);}k++;}});
    blob(60,ay+ah-20,70,'#A8D5A2');blob(150,ay+ah+30,52,'#F6D77A');blob(W-60,ay+ah-10,74,'#A8D5A2');blob(W-160,ay+ah+36,50,'#F4B6C2');
    /* stamp sticker */
    var last=shots.map(function(s){return s.at;}).filter(Boolean).sort().pop();var R=fmt==='story'?84:70;x.save();x.translate(130,ay+6);x.rotate(-.12);
    x.fillStyle='#fff';x.beginPath();x.arc(0,0,R+8,0,Math.PI*2);x.fill();x.fillStyle='#F9E08B';x.beginPath();x.arc(0,0,R,0,Math.PI*2);x.fill();
    x.textAlign='center';x.fillStyle=PK;x.font='400 '+Math.round(R*.36)+'px '+CUTE;x.fillText(T('福冈'),0,-R*.05);x.fillText(T('到访'),0,R*.32);x.fillStyle=BR;x.font='700 '+Math.round(R*.16)+'px '+ROUND;x.fillText(last?fmtDate(last):'2027',0,R*.6);x.restore();
    /* title block */
    var ty=H-titleH+(fmt==='story'?150:120);x.textAlign='center';x.lineJoin='round';
    var title=T(spot.name.split('　')[0]);var ts=fmt==='story'?120:96;x.font='400 '+ts+'px '+CUTE;while(x.measureText(title).width>W-140&&ts>56){ts-=4;x.font='400 '+ts+'px '+CUTE;}
    x.fillStyle='rgba(160,140,118,.25)';x.fillText(title,W/2+4,ty+6);x.strokeStyle='#fff';x.lineWidth=16;x.strokeText(title,W/2,ty);x.fillStyle=PK;x.fillText(title,W/2,ty);
    x.font='700 '+(fmt==='story'?60:48)+'px '+ROUND;x.lineWidth=10;x.strokeText('Fukuoka',W/2,ty+(fmt==='story'?80:64));x.fillStyle=BL;x.fillText('Fukuoka',W/2,ty+(fmt==='story'?80:64));
    x.font='600 '+(fmt==='story'?36:30)+'px '+ROUND;x.fillStyle=BL;x.fillText('Food - Yatai - City',W/2,ty+(fmt==='story'?140:112));
    x.font='700 '+(fmt==='story'?30:26)+'px '+ROUND;x.fillStyle=BR;x.fillText('\u2605  TABI NO SHIORI  \u2605',W/2,ty+(fmt==='story'?196:156));
    var dd=DAYS.filter(function(D){return D.stops.some(function(z){return z.id===id;});})[0];x.font='600 '+(fmt==='story'?24:20)+'px '+ROUND;x.fillText('2027   No.'+String(dd?dd.d:'').padStart(2,'0'),W/2,ty+(fmt==='story'?240:190));x.textAlign='left';
    blob(-10,H-10,90,'#A8D5A2');blob(110,H+20,60,'#BFE3F7');blob(W+10,H-10,90,'#F4B6C2');blob(W-110,H+24,60,'#F6D77A');
    return finishCanvas(c,mode,inner,imgs,W,H);
  });
}

function makeKonPoster(id,idxs,fmt,adj,mode){
  var st=S(id),spot=spotById(id);var W=1080,H=fmt==='story'?1920:1350;
  var shots=idxs.map(function(i){return st.shots[i];});
  var fontsP=(document.fonts&&document.fonts.load)?Promise.all(['400 120px "ZCOOL KuaiLe"','700 34px "Noto Sans SC"'].map(function(f){return document.fonts.load(f,T(spot.name)+'放学后的社团活动圣地巡礼京都活动地点');})).catch(function(){}):Promise.resolve();
  var iconsP=Promise.all(KSEQ.map(function(k){return svgImg(KICN[k]);})).then(function(a){var o={};KSEQ.forEach(function(k,i){o[k]=a[i];});return o;});
  return Promise.all([fontsP,iconsP].concat(shots.map(function(s){return loadCORS(s.src);}))).then(function(rs){
    var icons=rs[1],imgs=rs.slice(2);var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
    var CUTE='"ZCOOL KuaiLe","Noto Sans SC",sans-serif',SANS='"Noto Sans SC","PingFang SC",sans-serif';
    var PINK='#FF8FB1',PINK2='#FF6F9C',YEL='#FFD66B',MINT='#7ED7C1',SKY='#7CC3F0',INK='#4A3B4F';
    x.fillStyle='#FFFBF4';x.fillRect(0,0,W,H);
    x.fillStyle='rgba(255,143,177,.12)';for(var yy=20;yy<H;yy+=34)for(var xx=(yy/34%2?20:37);xx<W;xx+=34){x.beginPath();x.arc(xx,yy,3,0,Math.PI*2);x.fill();}
    x.strokeStyle='#DCEBF7';x.lineWidth=2;for(var ly=64;ly<H;ly+=48){x.beginPath();x.moveTo(0,ly);x.lineTo(W,ly);x.stroke();}
    x.strokeStyle='rgba(255,143,177,.6)';x.lineWidth=3;x.beginPath();x.moveTo(78,0);x.lineTo(78,H);x.stroke();
    x.fillStyle='#E9DFD3';for(var hy=70;hy<H-40;hy+=96){x.beginPath();x.arc(36,hy,11,0,Math.PI*2);x.fill();}
    function tape(cx,cy,w,hh,rot,col){x.save();x.translate(cx,cy);x.rotate(rot);x.globalAlpha=.88;x.fillStyle=col;x.fillRect(-w/2,-hh/2,w,hh);x.globalAlpha=.35;x.fillStyle='#fff';for(var t=-w/2;t<w/2;t+=18)x.fillRect(t,-hh/2,8,hh);x.restore();}
    var top=fmt==='story'?96:70;
    var stripe=[PINK,YEL,MINT,SKY];stripe.forEach(function(col,i){x.fillStyle=col;var sw=(W-210)/4;x.beginPath();x.roundRect?x.roundRect(120+i*(sw+10),top,sw-10,12,6):x.rect(120+i*(sw+10),top,sw-10,12);x.fill();});
    var title=T(spot.name.split('　')[0]);var ts=fmt==='story'?128:100;x.font='400 '+ts+'px '+CUTE;while(x.measureText(title).width>W-420&&ts>56){ts-=4;x.font='400 '+ts+'px '+CUTE;}
    var ty=top+ts+50;x.lineJoin='round';x.lineWidth=16;x.strokeStyle='#fff';x.strokeText(title,120,ty);x.fillStyle=PINK2;x.fillText(title,120,ty);
    var sub=spot.name.split('　')[1]||'';x.font='400 '+(fmt==='story'?40:32)+'px '+CUTE;x.fillStyle=INK;var sy=ty+(fmt==='story'?66:52);x.fillText(T(sub),122,sy);
    x.font='400 '+(fmt==='story'?30:26)+'px '+CUTE;x.fillStyle='#B98AA0';x.fillText('放課後ティータイム ♪',122,sy+(fmt==='story'?50:40));
    /* top-right icons */
    var isz=fmt==='story'?92:74;[[icons.guitar,W-140,top+ts*.55+40,-.2],[icons.tea,W-140-isz-10,top+ts*.55+60,.15]].forEach(function(q){if(!q[0])return;x.save();x.translate(q[1],q[2]);x.rotate(q[3]);x.drawImage(q[0],-isz/2,-isz/2,isz,isz);x.restore();});
    /* photos */
    var foot=fmt==='story'?230:170;var ax=120,ay=sy+(fmt==='story'?96:76),aw=W-200,ah=H-foot-ay,gap=fmt==='story'?34:28;
    var rows=layoutRows(imgs.length,fmt),rh=(ah-gap*(rows.length-1))/rows.length,k=0;var tcols=[YEL,MINT,SKY,PINK];var inner=[];
    rows.forEach(function(cols,ri){var cw=(aw-gap*(cols-1))/cols;for(var ci=0;ci<cols;ci++){var im=imgs[k];var px=ax+ci*(cw+gap),py=ay+ri*(rh+gap);var rot=((k%3)-1)*0.012;
      x.save();x.translate(px+cw/2,py+rh/2);x.rotate(rot);
      x.fillStyle='rgba(74,59,79,.12)';x.fillRect(-cw/2+6,-rh/2+8,cw,rh);
      x.fillStyle='#fff';x.fillRect(-cw/2,-rh/2,cw,rh);x.strokeStyle='#FFD3E0';x.lineWidth=3;x.strokeRect(-cw/2,-rh/2,cw,rh);
      var m=12,iw=cw-m*2,ih=rh-m*2;inner.push({x:px+m,y:py+m,w:iw,h:ih});if(mode!=='bg')drawAdj(x,im,-cw/2+m,-rh/2+m,iw,ih,adj&&adj[k]);else{x.fillStyle='#FFE6EE';x.fillRect(-cw/2+m,-rh/2+m,iw,ih);}
      x.restore();tape(px+cw/2,py+4,Math.min(130,cw*.42),30,((k%2)?.06:-.07),tcols[k%4]);k++;}});
    /* sticker stamp */
    var last=shots.map(function(s){return s.at;}).filter(Boolean).sort().pop();var R=fmt==='story'?86:72,scx=W-150,scy=ay-6;
    x.save();x.translate(scx,scy);x.rotate(.18);x.fillStyle='#fff';x.beginPath();x.arc(0,0,R+8,0,Math.PI*2);x.fill();x.fillStyle=PINK;x.beginPath();x.arc(0,0,R,0,Math.PI*2);x.fill();
    x.strokeStyle='rgba(255,255,255,.8)';x.lineWidth=3;x.setLineDash([8,7]);x.beginPath();x.arc(0,0,R-10,0,Math.PI*2);x.stroke();x.setLineDash([]);
    x.fillStyle='#fff';x.textAlign='center';x.font='400 '+Math.round(R*.42)+'px '+CUTE;x.fillText(T('部活完成'),0,R*.1);x.font='700 '+Math.round(R*.22)+'px '+SANS;x.fillText(last?fmtDate(last):'2027',0,R*.48);x.font='400 '+Math.round(R*.3)+'px '+CUTE;x.fillText('♪',0,-R*.42);x.restore();x.textAlign='left';
    /* footer */
    var fy=H-foot+(fmt==='story'?66:50);
    x.font='400 '+(fmt==='story'?26:22)+'px '+CUTE;x.fillStyle=PINK2;x.fillText(T('活动地点'),122,fy);
    if(spot.addr){x.font='700 '+(fmt==='story'?32:26)+'px '+SANS;x.fillStyle=INK;var ad=T(spot.addr);while(x.measureText(ad).width>W-560&&ad.length>4)ad=ad.slice(0,-1);x.fillText(ad,122,fy+(fmt==='story'?48:38));}
    var bi=fmt==='story'?58:46,bx=W-80-bi*4-30;[icons.rabbit,icons.bass,icons.keys,icons.turtle].forEach(function(icn,i){if(icn)x.drawImage(icn,bx+i*(bi+10),fy-bi*.55,bi,bi);});
    x.textAlign='right';x.font='400 '+(fmt==='story'?26:22)+'px '+CUTE;x.fillStyle='#B98AA0';x.fillText(T('京都 · 2027　轻音少女 圣地巡礼'),W-80,fy+(fmt==='story'?60:48));x.textAlign='left';
    return finishCanvas(c,mode,inner,imgs,W,H);
  });
}
/* draw image into rect with user adjustment a={s,ox,oy}; ox/oy in fraction of rect size */
function drawAdj(x,im,rx,ry,rw,rh,a){a=a||{s:1,ox:0,oy:0};var nw=im.naturalWidth,nh=im.naturalHeight;var sc=Math.max(rw/nw,rh/nh)*(a.s||1);var dw=nw*sc,dh=nh*sc;
  var mx=(dw-rw)/2,my=(dh-rh)/2;var px=Math.max(-mx,Math.min(mx,(a.ox||0)*rw)),py=Math.max(-my,Math.min(my,(a.oy||0)*rh));
  x.save();x.beginPath();x.rect(rx,ry,rw,rh);x.clip();x.drawImage(im,rx+(rw-dw)/2+px,ry+(rh-dh)/2+py,dw,dh);x.restore();}
function openShareEditor(id,sel,fmt,style,isKon,back){
  var spot=spotById(id);var adj=sel.map(function(){return {s:1,ox:0,oy:0};});
  var maker=style==='plain'?makePlain:(isKon==='kon'?makeKonPoster:(isKon==='kyo'?makeKyoPoster:(isKon==='fuk'?makeFukIllus:makePoster)));
  var ov=el('div','gal-ov sh-ov sh-ed'+(isKon?' '+isKon+'ov':''));ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  var hd=el('div','gal-hd');var ht=el('div','gal-ht');ht.appendChild(el('p','gal-unit',(TH[isKon]||TH['']).unit+'　调整照片'));ht.appendChild(el('h3',null,spot.name.split('　')[0]));hd.appendChild(ht);
  var bk=el('button','gal-x','上一步');bk.type='button';hd.appendChild(bk);ov.appendChild(hd);
  var tip=el('p','sh-tip ed-tip','点一格照片：拖动调整位置，双指或下方滑杆放大缩小。');ov.appendChild(tip);
  var stage=el('div','ed-stage');var board=el('div','ed-board');stage.appendChild(board);ov.appendChild(stage);
  var ld=el('div','ed-load','准备中…');board.appendChild(ld);
  var ctl=el('div','ed-ctl');var zl=el('span','ed-zl','缩放');var rng=el('input','ed-rng');rng.type='range';rng.min='100';rng.max='300';rng.value='100';rng.disabled=true;var rs=el('button','ed-rs','重置');rs.type='button';rs.disabled=true;
  ctl.appendChild(zl);ctl.appendChild(rng);ctl.appendChild(rs);ov.appendChild(ctl);
  var ft=el('div','sh-foot');var go=el('button','sh-go');go.type='button';go.textContent='生成分享图';go.disabled=true;ft.appendChild(go);ov.appendChild(ft);
  document.body.appendChild(ov);document.documentElement.style.overflow='hidden';convIfTC(ov);
  bk.onclick=function(){window.removeEventListener('resize',layout);ov.remove();back();};
  var cur=-1,cellEls=[],imgs=[],cells=[],W=1080,H=1920,k=1;
  function layout(){var bw=stage.clientWidth-24,bh=stage.clientHeight-24;k=Math.min(bw/W,bh/H);board.style.width=W*k+'px';board.style.height=H*k+'px';
    cellEls.forEach(function(ce,i){var c=cells[i];ce.style.left=c.x*k+'px';ce.style.top=c.y*k+'px';ce.style.width=c.w*k+'px';ce.style.height=c.h*k+'px';paintCell(i);});}
  function paintCell(i){var ce=cellEls[i],im=imgs[i],c=cells[i],a=adj[i];if(!ce)return;var rw=c.w*k,rh=c.h*k;var sc=Math.max(rw/im.naturalWidth,rh/im.naturalHeight)*a.s;var dw=im.naturalWidth*sc,dh=im.naturalHeight*sc;
    var mx=(dw-rw)/2,my=(dh-rh)/2;a.ox=Math.max(-mx,Math.min(mx,a.ox*rw))/rw;a.oy=Math.max(-my,Math.min(my,a.oy*rh))/rh;
    var img=ce.firstChild;img.style.width=dw+'px';img.style.height=dh+'px';img.style.left=((rw-dw)/2+a.ox*rw)+'px';img.style.top=((rh-dh)/2+a.oy*rh)+'px';}
  function select(i){cur=i;cellEls.forEach(function(ce,j){ce.classList.toggle('on',j===i);});rng.disabled=rs.disabled=i<0;if(i>=0)rng.value=String(Math.round(adj[i].s*100));}
  rng.oninput=function(){if(cur<0)return;adj[cur].s=+rng.value/100;paintCell(cur);};
  rs.onclick=function(){if(cur<0)return;adj[cur]={s:1,ox:0,oy:0};rng.value='100';paintCell(cur);};
  maker(id,sel,fmt,null,'bg').then(function(r){
    W=r.W;H=r.H;cells=r.cells;imgs=r.imgs;board.style.backgroundImage='url('+r.bg+')';ld.remove();
    cells.forEach(function(c,i){var ce=el('div','ed-cell');var img=el('img');img.src=imgs[i].src;img.alt='';img.draggable=false;ce.appendChild(img);ce.appendChild(el('span','ed-no',String(i+1)));board.appendChild(ce);cellEls.push(ce);
      var pts={},st0=null;
      ce.addEventListener('pointerdown',function(e){e.preventDefault();ce.setPointerCapture(e.pointerId);select(i);pts[e.pointerId]={x:e.clientX,y:e.clientY};var ids=Object.keys(pts);
        if(ids.length===1)st0={x:e.clientX,y:e.clientY,ox:adj[i].ox,oy:adj[i].oy};
        else if(ids.length===2){var a=pts[ids[0]],b=pts[ids[1]];st0={d:Math.hypot(a.x-b.x,a.y-b.y),s:adj[i].s};}});
      ce.addEventListener('pointermove',function(e){if(!pts[e.pointerId])return;pts[e.pointerId]={x:e.clientX,y:e.clientY};var ids=Object.keys(pts);var c=cells[i];
        if(ids.length===1&&st0&&st0.x!=null){adj[i].ox=st0.ox+(e.clientX-st0.x)/(c.w*k);adj[i].oy=st0.oy+(e.clientY-st0.y)/(c.h*k);paintCell(i);}
        else if(ids.length===2&&st0&&st0.d){var a=pts[ids[0]],b=pts[ids[1]];adj[i].s=Math.max(1,Math.min(3,st0.s*Math.hypot(a.x-b.x,a.y-b.y)/st0.d));rng.value=String(Math.round(adj[i].s*100));paintCell(i);}});
      function up(e){delete pts[e.pointerId];var ids=Object.keys(pts);if(ids.length===1){var p=pts[ids[0]];st0={x:p.x,y:p.y,ox:adj[i].ox,oy:adj[i].oy};}else st0=null;}
      ce.addEventListener('pointerup',up);ce.addEventListener('pointercancel',up);
      ce.addEventListener('wheel',function(e){e.preventDefault();select(i);adj[i].s=Math.max(1,Math.min(3,adj[i].s*Math.exp(-e.deltaY*0.0015)));rng.value=String(Math.round(adj[i].s*100));paintCell(i);},{passive:false});
    });
    layout();select(0);go.disabled=false;window.addEventListener('resize',layout);
  }).catch(function(e){ld.textContent=T(e==='taint'?'照片无法读取，请稍后再试。':'准备失败，请检查网络后再试。');});
  go.onclick=function(){go.disabled=true;go.textContent=T('制作中…');
    maker(id,sel,fmt,adj).then(function(r){go.disabled=false;go.textContent=T('生成分享图');showPoster(r,id,fmt,style,isKon);})
    .catch(function(e){go.disabled=false;go.textContent=T('生成分享图');msg(e==='taint'?'照片无法读取（跨网站限制），请稍后再试。':'制作失败，请检查网络后再试。');});};
}
function finishCanvas(c,mode,cells,imgs,W,H){
  if(mode==='bg')return Promise.resolve({bg:c.toDataURL('image/jpeg',.8),cells:cells,imgs:imgs,W:W,H:H});
  return new Promise(function(res,rej){try{c.toBlob(function(b){if(!b){rej('taint');return;}res({blob:b,url:URL.createObjectURL(b),w:W,h:H});},'image/jpeg',.92);}catch(e){rej('taint');}});
}
function makePlain(id,idxs,fmt,adj,mode){
  var st=S(id);var W=1080,H=fmt==='story'?1920:1350,G=0;
  return Promise.all(idxs.map(function(i){return loadCORS(st.shots[i].src);})).then(function(imgs){
    var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');x.fillStyle='#FFFFFF';x.fillRect(0,0,W,H);
    var rows=layoutRows(imgs.length,fmt),rh=(H-G*(rows.length+1))/rows.length,k=0,cells=[];
    rows.forEach(function(cols,ri){var cw=(W-G*(cols+1))/cols;for(var ci=0;ci<cols;ci++){var im=imgs[k];var cx=G+ci*(cw+G),cy=G+ri*(rh+G);cells.push({x:cx,y:cy,w:cw,h:rh});
      if(mode!=='bg')drawAdj(x,im,cx,cy,cw,rh,adj&&adj[k]);else{x.fillStyle='#EEE';x.fillRect(cx,cy,cw,rh);}k++;}});
    return finishCanvas(c,mode,cells,imgs,W,H);
  });
}
function makePoster(id,idxs,fmt,adj,mode){
  var st=S(id),spot=spotById(id);
  var W=1080,H=fmt==='story'?1920:1350;
  var shots=idxs.map(function(i){return {p:st.shots[i],m:st.shotsMeta[i]};});
  var fontsP=(document.fonts&&document.fonts.load)?Promise.all(['900 110px "Noto Serif SC"','700 34px "Noto Serif SC"','500 30px "Noto Sans SC"'].map(function(f){return document.fonts.load(f,T('日田站调查记录'));})).catch(function(){}):Promise.resolve();
  return Promise.all([fontsP].concat(shots.map(function(s){return loadCORS(s.p.src);}))).then(function(rs){
    var imgs=rs.slice(1);var c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d');
    var SERIF='"Noto Serif SC","Songti SC",serif',SANS='"Noto Sans SC","PingFang SC",sans-serif';
    /* background */
    var bg=x.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2A1512');bg.addColorStop(.28,'#221D17');bg.addColorStop(1,'#15130F');x.fillStyle=bg;x.fillRect(0,0,W,H);
    var rg=x.createRadialGradient(W*.72,H*.08,10,W*.72,H*.08,W*.9);rg.addColorStop(0,'rgba(142,27,20,.55)');rg.addColorStop(1,'rgba(142,27,20,0)');x.fillStyle=rg;x.fillRect(0,0,W,H);
    /* stone wall band behind header */
    var wy=fmt==='story'?236:176,rowsN=fmt==='story'?5:4,bh=42;x.save();x.strokeStyle='#8A857A';x.lineWidth=3;
    for(var r=0;r<rowsN;r++){var yy=wy+r*bh;x.globalAlpha=.2*Math.sin(Math.PI*(r+.5)/rowsN);x.beginPath();x.moveTo(0,yy);x.lineTo(W,yy);x.stroke();for(var xx=(r%2?-42:0);xx<W;xx+=84){x.beginPath();x.moveTo(xx,yy);x.lineTo(xx,yy+bh);x.stroke();}}x.restore();
    /* grain */
    x.save();for(var k=0;k<5000;k++){x.fillStyle='rgba(230,215,180,'+(Math.random()*.035)+')';x.fillRect(Math.random()*W,Math.random()*H,2,2);}x.restore();
    /* frame */
    x.strokeStyle='#B48A3A';x.lineWidth=3;x.strokeRect(34,34,W-68,H-68);x.strokeStyle='rgba(180,138,58,.45)';x.lineWidth=1.5;x.strokeRect(46,46,W-92,H-92);
    [[34,34,1,1],[W-34,34,-1,1],[34,H-34,1,-1],[W-34,H-34,-1,-1]].forEach(function(q){x.fillStyle='#D2AE55';x.fillRect(q[0]-(q[2]<0?40:0),q[1]-(q[3]<0?6:0),40,6);x.fillRect(q[0]-(q[2]<0?6:0),q[1]-(q[3]<0?40:0),6,40);});
    /* header text */
    var top=fmt==='story'?150:112;x.textBaseline='alphabetic';x.textAlign='left';
    function spaced(t,px,py,sp){for(var i=0;i<t.length;i++){x.fillText(t[i],px,py);px+=x.measureText(t[i]).width+sp;}return px;}
    x.fillStyle='#D2AE55';x.font='900 '+(fmt==='story'?30:26)+'px '+SERIF;spaced(T('壁外调查记录　第 2027-11 次'),88,top,6);
    var title=T(spot.name.split('　')[0]);var ts=fmt==='story'?124:96;x.font='900 '+ts+'px '+SERIF;while(x.measureText(title).width>W-176&&ts>56){ts-=4;x.font='900 '+ts+'px '+SERIF;}
    x.fillStyle='rgba(0,0,0,.55)';x.fillText(title,92,top+ts+14);x.fillStyle='#F2EBDA';x.fillText(title,88,top+ts+8);
    var sub=spot.name.split('　')[1];x.font='700 '+(fmt==='story'?36:30)+'px '+SERIF;x.fillStyle='#E3D7BA';
    var sy=top+ts+(fmt==='story'?72:58);x.fillText(T(sub||'进击的巨人 圣地巡礼'),88,sy);
    /* divider */
    var dy=sy+(fmt==='story'?44:34);x.strokeStyle='#B48A3A';x.lineWidth=2;x.beginPath();x.moveTo(88,dy);x.lineTo(W-88,dy);x.stroke();
    x.save();x.translate(W/2,dy);x.rotate(Math.PI/4);x.fillStyle='#D2AE55';x.fillRect(-8,-8,16,16);x.restore();
    /* photo area */
    var foot=fmt==='story'?250:190;var ax=88,ay=dy+(fmt==='story'?48:36),aw=W-176,ah=H-foot-ay;var gap=fmt==='story'?20:16;
    var rows=layoutRows(shots.length,fmt);var rh=(ah-gap*(rows.length-1))/rows.length;var n=0,cells=[];
    rows.forEach(function(cols,ri){var cw=(aw-gap*(cols-1))/cols;for(var ci=0;ci<cols;ci++){cells.push({x:ax+ci*(cw+gap),y:ay+ri*(rh+gap),w:cw,h:rh});}});
    var inner=[];cells.forEach(function(cl,i){var im=imgs[i],mat=10;
      x.fillStyle='rgba(0,0,0,.5)';x.fillRect(cl.x+6,cl.y+8,cl.w,cl.h);
      x.fillStyle='#E6D9B6';x.fillRect(cl.x,cl.y,cl.w,cl.h);
      var ix=cl.x+mat,iy=cl.y+mat,iw=cl.w-mat*2,ih=cl.h-mat*2;inner.push({x:ix,y:iy,w:iw,h:ih});
      if(mode!=='bg')drawAdj(x,im,ix,iy,iw,ih,adj&&adj[i]);else{x.fillStyle='#3a352b';x.fillRect(ix,iy,iw,ih);}
      x.strokeStyle='rgba(42,36,25,.55)';x.lineWidth=2;x.strokeRect(ix,iy,iw,ih);
    });
    /* stamp */
    var last=shots.map(function(s){return s.p.at;}).filter(Boolean).sort().pop();
    var scx=ax+aw-90,scy=ay-6,R=fmt==='story'?92:78;x.save();x.translate(scx,scy);x.rotate(-0.22);x.globalAlpha=.92;
    x.fillStyle='rgba(230,217,182,.92)';x.beginPath();x.arc(0,0,R+6,0,Math.PI*2);x.fill();
    x.strokeStyle='#9A1F16';x.lineWidth=7;x.beginPath();x.arc(0,0,R,0,Math.PI*2);x.stroke();x.lineWidth=2.5;x.beginPath();x.arc(0,0,R-14,0,Math.PI*2);x.stroke();
    x.fillStyle='#9A1F16';x.textAlign='center';x.font='900 '+Math.round(R*.46)+'px '+SERIF;x.fillText(T('已调查'),0,R*.12);
    x.font='700 '+Math.round(R*.22)+'px '+SERIF;x.fillText(last?fmtDate(last):'2027',0,R*.48);
    x.font='700 '+Math.round(R*.17)+'px '+SERIF;x.fillText('★ HITA ★',0,-R*.42);x.restore();x.textAlign='left';
    /* footer */
    var fy=H-foot+(fmt==='story'?70:56);
    x.fillStyle='#B48A3A';x.font='900 '+(fmt==='story'?26:22)+'px '+SERIF;spaced(T('调查地点'),88,fy,8);
    if(spot.addr){x.fillStyle='#EFE8D6';x.font='700 '+(fmt==='story'?34:28)+'px '+SERIF;var ad=T(spot.addr);while(x.measureText(ad).width>W-176-300&&ad.length>4)ad=ad.slice(0,-1);x.fillText(ad,88,fy+(fmt==='story'?52:42));}
    x.textAlign='right';x.fillStyle='#D2AE55';x.font='900 '+(fmt==='story'?30:26)+'px '+SERIF;x.fillText(T('日田 · 2027'),W-88,fy+(fmt==='story'?52:42));
    x.fillStyle='#A99E85';x.font='700 '+(fmt==='story'?22:19)+'px '+SERIF;x.fillText(T('进击的巨人 圣地巡礼'),W-88,fy+(fmt==='story'?100:80));x.textAlign='left';
    return finishCanvas(c,mode,inner,imgs,W,H);
  });
}
function showPoster(r,id,fmt,sty,kon){
  var spot=spotById(id);var fname=T(spot.name.split('　')[0])+'_'+T(sty==='plain'?'拼图':(TH[kon||'']||TH['']).sty)+'_'+(fmt==='story'?'Story':'Post')+'.jpg';
  var ov=el('div','namebox pv-ov'+(kon?' '+kon+'pv':''));ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  var box=el('div','pv-box');var sc=el('div','pv-sc');var im=el('img','pv-img');im.src=r.url;im.alt=fname;sc.appendChild(im);box.appendChild(sc);
  var hint=el('p','pv-hint','点图片放大查看');box.appendChild(hint);
  var row=el('div','pv-row');var cancel=el('button','pv-c','取消');cancel.type='button';var save=el('button','pv-s','保存到手机');save.type='button';row.appendChild(cancel);row.appendChild(save);box.appendChild(row);
  ov.appendChild(box);document.body.appendChild(ov);convIfTC(ov);
  var zoom=false;im.onclick=function(){zoom=!zoom;box.classList.toggle('zoom',zoom);hint.textContent=T(zoom?'拖动查看，点图片还原':'点图片放大查看');if(zoom)sc.scrollTo(sc.scrollWidth/2-sc.clientWidth/2,0);};
  cancel.onclick=function(){ov.remove();URL.revokeObjectURL(r.url);};
  save.onclick=function(){var file=null;try{file=new File([r.blob],fname,{type:'image/jpeg'});}catch(e){}
    if(file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:fname}).catch(function(){});return;}
    var a=document.createElement('a');a.href=r.url;a.download=fname;document.body.appendChild(a);a.click();a.remove();};
}
