/* ===== 照片：上传、照片浏览器（lightbox）、全部照片 ===== */

/* ---- 上传 ---- */
var picker=null,pending=null;
function initPicker(){
  picker=document.createElement('input');picker.type='file';picker.accept='image/*';picker.multiple=true;picker.className='hidden';document.body.appendChild(picker);
  picker.addEventListener('change',function(){var fs=[].slice.call(picker.files||[]);if(!fs.length||!pending)return;var p=pending;pending=null;uploadPhotos(p.id,p.kind,fs);});
}
function pick(id,kind){pending={id:id,kind:kind};picker.value='';picker.click();}
/* 长边缩到 1280px、JPEG 0.72，回传 data URL */
function shrink(file){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=function(){rej('read');};fr.onload=function(){var img=new Image();img.onload=function(){var max=1280,w=img.naturalWidth,h=img.naturalHeight,k=Math.min(1,max/Math.max(w,h));var c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(h*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',0.72));};img.onerror=function(){rej('decode');};img.src=fr.result;};fr.readAsDataURL(file);});}
/* At most 8 at a time, written one by one to photos/<id>/<kind>/. Says so when some were left out, unreadable or failed */
var UPLOAD_MAX=8;
function uploadPhotos(id,kind,files){
  if(!token()){msg('要先在页面最下方的「照片管理」填入 GitHub 金钥。');return;}
  saving(true);
  var extra=Math.max(0,files.length-UPLOAD_MAX);
  Promise.all(files.slice(0,UPLOAD_MAX).map(function(f){return shrink(f).catch(function(){return null;});})).then(function(urls){
    var picked=urls.length;urls=urls.filter(Boolean);var unread=picked-urls.length,done=0;
    if(!urls.length){saving(false);msg('这些照片无法读取，请换 JPG 或 PNG。');return;}
    var base=stamp();
    return urls.reduce(function(pr,u,i){return pr.then(function(){
      var nm=myName();var path='photos/'+id+'/'+kind+'/'+base+'-'+i+Math.random().toString(36).slice(2,6)+(nm?'__'+b64u(nm.slice(0,20)):'')+'.jpg';
      return ghPut(path,u.split(',')[1],'photo '+id).then(function(){done++;});
    });},Promise.resolve()).then(function(){return loadRemote(true);}).then(function(){saving(false);build();
      var notes=[];
      if(unread)notes.push('有 '+unread+' 张照片无法读取，请换 JPG 或 PNG。');
      if(extra)notes.push('一次最多 '+UPLOAD_MAX+' 张，还有 '+extra+' 张没有上传，请再选一次。');
      msg(notes.length?'已上传 '+done+' 张。'+notes.join(''):'');})
    .catch(function(e){saving(false);msg(e===401||e===403?'GitHub 金钥无效或没有写入权限，请检查「照片管理」。':(done?'只上传了前 '+done+' 张，后面 '+(urls.length-done+extra)+' 张没有成功，请检查网络后再选那几张。':'上传失败，请检查网络后再试一次。'));loadRemote(true).then(build);});
  });
}

/* ---- 缩图载入完成：拿掉闪烁的占位底色 ---- */
function markImg(img){var p=img.closest&&img.closest('.shots > button,.gal-it,.gal .lead');if(p)p.classList.add('ok');}
function markLoaded(){[].forEach.call(document.querySelectorAll('.shots > button img,.gal-it img,.gal .lead img'),function(im){if(im.complete)markImg(im);});}

/* ---- 照片浏览器：滑动换张、双击 / 双指 / 滚轮放大、拖动、下滑关闭 ---- */
var lb=null;
function closeLB(){if(lb){if(lb._cleanup)lb._cleanup();lb.remove();lb=null;if(!gov)document.documentElement.style.overflow='';}}
function openLB(id,kind,i){
  var st=S(id),list=st[kind];if(!list.length)return;
  var spot=spotById(id),metas=kind==='refs'?st.refsMeta:st.shotsMeta;
  var LT=themeOf(id),TL=TH[LT]||TH[''];closeLB();lb=el('div','lb lb2'+(LT?' '+LT+'lb':''));lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');
  var top=el('div','lb-top');var info=el('div','lb-info');
  info.appendChild(el('p','lb-unit',TL.unit+'　'+(kind==='refs'?'目的地照片':'打卡照片')));info.appendChild(el('h3','lb-title',firstPart(spot.name)));var meta=el('p','lb-meta');info.appendChild(meta);top.appendChild(info);
  var tools=el('div','lb-tools');var del=null;
  if(art){
    del=el('button','lb-ico lb-del');del.type='button';del.setAttribute('aria-label','删除这张照片');del.innerHTML=svgIcon('<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v6M14 11v6"/>')+'<span class="lb-dt">确认删除？</span>';
    var armed=false,tmr=null;
    del.onclick=function(){
      if(!armed){armed=true;del.classList.add('armed');tmr=setTimeout(function(){armed=false;del.classList.remove('armed');},4000);return;}
      clearTimeout(tmr);var mt=metas[i];
      closeLB();closeGallery();saving(true);ghDel(mt.path,mt.sha,'delete photo').then(function(){return loadRemote(true);}).then(function(){saving(false);build();}).catch(function(){saving(false);msg('删除失败，请检查网络或金钥后再试。');});
    };
    tools.appendChild(del);
  }
  var x=el('button','lb-ico lb-x');x.type='button';x.setAttribute('aria-label','关闭');x.innerHTML=svgIcon('<path d="M6 6l12 12M18 6 6 18"/>');x.onclick=closeLB;tools.appendChild(x);
  top.appendChild(tools);lb.appendChild(top);
  var stage=el('div','lb-stage');var fr=el('div','lb-frame');var im=el('img','lb-img');im.draggable=false;fr.appendChild(im);stage.appendChild(fr);
  var ld=el('div','lb-load');ld.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="g1" cx="24" cy="24" r="15"/><circle class="g2" cx="24" cy="24" r="7"/><circle class="g3" cx="24" cy="24" r="2.4"/></svg><span>冲洗照片中…</span>';stage.appendChild(ld);
  lb.appendChild(stage);
  var bot=el('div','lb-bot');
  var pv=el('button','lb-nav');pv.type='button';pv.setAttribute('aria-label','上一张');pv.innerHTML=svgIcon('<path d="M15 5l-7 7 7 7"/>');
  var mid=el('div','lb-mid');var ct=el('div','lb-count');var hint=el('div','lb-hint',(window.matchMedia&&matchMedia('(hover:hover)').matches)?'双击或滚轮放大，拖动查看':'双击或双指放大');mid.appendChild(ct);mid.appendChild(hint);
  var nx=el('button','lb-nav');nx.type='button';nx.setAttribute('aria-label','下一张');nx.innerHTML=svgIcon('<path d="M9 5l7 7-7 7"/>');
  bot.appendChild(pv);bot.appendChild(mid);bot.appendChild(nx);lb.appendChild(bot);
  /* ---- fit & zoom ---- */
  var z=1,tx=0,ty=0,bw=0,bh=0;
  function fit(){if(!im.naturalWidth)return;var sw=stage.clientWidth-28-12,sh=stage.clientHeight-28-12;var k=Math.min(sw/im.naturalWidth,sh/im.naturalHeight,1.6);bw=Math.max(40,Math.round(im.naturalWidth*k));bh=Math.max(40,Math.round(im.naturalHeight*k));im.style.width=bw+'px';im.style.height=bh+'px';clamp();apply();}
  function clamp(){var fw=(bw+12)*z,fh=(bh+12)*z,mx=Math.max(0,(fw-stage.clientWidth)/2),my=Math.max(0,(fh-stage.clientHeight)/2);tx=Math.max(-mx,Math.min(mx,tx));ty=Math.max(-my,Math.min(my,ty));if(z<=1.001){tx=0;ty=0;}}
  function apply(anim){fr.style.transition=anim?'transform .25s ease-out':'none';fr.style.transform='translate('+tx+'px,'+ty+'px) scale('+z+')';lb.classList.toggle('zoomed',z>1.01);}
  function zoomAt(nz,cx,cy,anim){nz=Math.max(1,Math.min(5,nz));var r=stage.getBoundingClientRect();var ox=cx-(r.left+r.width/2),oy=cy-(r.top+r.height/2);tx=ox-(ox-tx)*(nz/z);ty=oy-(oy-ty)*(nz/z);z=nz;clamp();apply(anim);}
  function reset(){z=1;tx=0;ty=0;apply();}
  stage.addEventListener('wheel',function(e){e.preventDefault();zoomAt(z*Math.exp(-e.deltaY*0.0022),e.clientX,e.clientY);},{passive:false});
  stage.addEventListener('dblclick',function(e){zoomAt(z>1.01?1:2.6,e.clientX,e.clientY,true);});
  /* 滑鼠拖动（放大后） */
  var drag=null;
  stage.addEventListener('mousedown',function(e){if(z<=1.01)return;drag={x:e.clientX,y:e.clientY,tx:tx,ty:ty};e.preventDefault();});
  var onMove=function(e){if(!drag)return;tx=drag.tx+e.clientX-drag.x;ty=drag.ty+e.clientY-drag.y;clamp();apply();};
  var onUp=function(){drag=null;};
  window.addEventListener('mousemove',onMove);window.addEventListener('mouseup',onUp);
  /* 触控：双指放大、拖动、双击、左右滑换张、下滑关闭 */
  var t0=null,pinch=null,lastTap=0,moved=false;
  stage.addEventListener('touchstart',function(e){
    if(e.touches.length===2){var a=e.touches[0],b=e.touches[1];pinch={d:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),z:z,cx:(a.clientX+b.clientX)/2,cy:(a.clientY+b.clientY)/2};t0=null;return;}
    var t=e.touches[0];t0={x:t.clientX,y:t.clientY,tx:tx,ty:ty,t:Date.now()};moved=false;},{passive:true});
  stage.addEventListener('touchmove',function(e){
    if(pinch&&e.touches.length===2){e.preventDefault();var a=e.touches[0],b=e.touches[1];var d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);zoomAt(pinch.z*d/pinch.d,pinch.cx,pinch.cy);return;}
    if(!t0)return;var t=e.touches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y;if(Math.abs(dx)>6||Math.abs(dy)>6)moved=true;
    if(z>1.01){e.preventDefault();tx=t0.tx+dx;ty=t0.ty+dy;clamp();apply();}},{passive:false});
  stage.addEventListener('touchend',function(e){
    if(pinch){if(e.touches.length<2)pinch=null;if(z<1.05)reset();return;}
    if(!t0)return;var t=e.changedTouches[0],dx=t.clientX-t0.x,dy=t.clientY-t0.y,dt=Date.now()-t0.t;t0=null;
    if(!moved&&dt<300){var now=Date.now();if(now-lastTap<320){lastTap=0;zoomAt(z>1.01?1:2.6,t.clientX,t.clientY,true);}else lastTap=now;return;}
    if(z>1.01)return;
    if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3){if(dx<0)nx.click();else pv.click();}
    else if(dy>90&&Math.abs(dy)>Math.abs(dx)*1.5)closeLB();},{passive:true});
  stage.addEventListener('click',function(e){if(e.target===stage&&z<=1.01)closeLB();});
  var onR=function(){fit();};window.addEventListener('resize',onR);
  lb._cleanup=function(){window.removeEventListener('resize',onR);window.removeEventListener('mousemove',onMove);window.removeEventListener('mouseup',onUp);};
  /* ---- show ---- */
  function show(){var it=list[i];reset();lb.classList.add('loading');im.classList.remove('ok');im.style.width='';im.style.height='';
    im.onload=function(){lb.classList.remove('loading');fit();im.classList.add('ok');fr.classList.remove('flip');void fr.offsetWidth;fr.classList.add('flip');};
    im.onerror=function(){lb.classList.remove('loading');ld.querySelector('span').textContent='照片载入失败';lb.classList.add('failed');};
    lb.classList.remove('failed');ld.querySelector('span').textContent=TL.lbload;
    im.src=kind==='refs'?it:it.src;im.alt=spot.name;if(im.complete&&im.naturalWidth)im.onload();
    var mt=metas[i];var parts=[];if(kind!=='refs'&&it.at)parts.push(fmt(it.at));if(mt&&mt.by)parts.push('由 '+mt.by+' 上传');meta.textContent=parts.join('　·　');meta.style.display=parts.length?'':'none';
    ct.innerHTML='';ct.appendChild(el('b',null,String(i+1)));ct.appendChild(el('span',null,' / '+list.length));
    pv.disabled=i<=0;nx.disabled=i>=list.length-1;pv.style.visibility=nx.style.visibility=list.length>1?'visible':'hidden';if(list.length<2)ct.style.visibility='hidden';
    if(del)del.classList.remove('armed');}
  pv.onclick=function(){if(i>0){i--;show();}};nx.onclick=function(){if(i<list.length-1){i++;show();}};
  lb.addEventListener('keydown',function(e){if(e.key==='Escape')closeLB();if(e.key==='ArrowLeft')pv.click();if(e.key==='ArrowRight')nx.click();});
  document.body.appendChild(lb);document.documentElement.style.overflow='hidden';show();x.focus();
}

/* ---- 全部照片（格状） ---- */
var gov=null;
function closeGallery(){if(gov){gov.remove();gov=null;document.documentElement.style.overflow='';}}
function openGallery(id,kind){
  kind=kind||'shots';closeGallery();var st=S(id),spot=spotById(id);var list=st[kind],meta=kind==='refs'?st.refsMeta:st.shotsMeta;
  var th=themeOf(id);gov=el('div','gal-ov'+(th?' '+th+'ov':''));gov.setAttribute('role','dialog');gov.setAttribute('aria-modal','true');
  var hd=el('div','gal-hd');var ht=el('div','gal-ht');ht.appendChild(el('p','gal-unit',TT(id).unit+'　'+(kind==='refs'?'目的地照片':'打卡照片')));ht.appendChild(el('h3',null,firstPart(spot.name)));ht.appendChild(el('span','gal-n',list.length+' 张'));hd.appendChild(ht);
  var x=el('button','gal-x','关闭');x.type='button';x.onclick=closeGallery;hd.appendChild(x);gov.appendChild(hd);
  var g=el('div','gal-grid');
  list.forEach(function(p,i){var b=el('button','gal-it');b.type='button';var im=el('img');im.src=kind==='refs'?p:p.src;im.alt='';im.loading='lazy';b.appendChild(im);
    var mt=meta[i];var ctext=kind==='refs'?(mt&&mt.by?'由 '+mt.by+' 上传':''):((mt&&mt.by?mt.by+' · ':'')+fmt(p.at));if(ctext){var cap=el('span','gal-cap');cap.textContent=ctext;b.appendChild(cap);}
    b.onclick=function(){openLB(id,kind,i);};g.appendChild(b);});
  gov.appendChild(g);document.body.appendChild(gov);markLoaded();document.documentElement.style.overflow='hidden';x.focus();
  gov.addEventListener('keydown',function(e){if(e.key==='Escape'&&!lb)closeGallery();});
}
