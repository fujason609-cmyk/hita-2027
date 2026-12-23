/* ===== 页面层：重画、捲动时的主题切换、首页动画、名字、照片管理 ===== */

/* 重画行程 + 分账，然后更新目前所在区块、出场动画、缩图状态。所有地方都呼叫这个 */
function build(){renderDays();curDay=null;spy();motion();markLoaded();dataNotice();}

/* Say so when no data could be read, otherwise the page looks as if everything had been deleted */
var noticeOn=false;
function dataNotice(){
  if(noData()){noticeOn=true;msg('暂时读不到照片、评价和分账资料（资料没有不见）。请检查网络，或过几分钟再按「↻ 更新照片」；酒店 Wi-Fi 可能被挡，可以改用手机流量。');}
  else if(noticeOn){noticeOn=false;msg('');}
}

/* ---- 捲动：判断现在看的是哪一天，切换 body 的主题 class 和上方导航 ---- */
var curDay=null,ticking=false;
function spy(){
  ticking=false;
  var bar=document.querySelector('.status');var off=(bar?bar.getBoundingClientRect().bottom:0)+24;
  var reached=function(id){var e=document.getElementById(id);return e&&e.getBoundingClientRect().top<=off;};
  var secs=[].slice.call(document.querySelectorAll('#days > div[id^="day-"]'));
  var act=null;
  secs.forEach(function(s){if(s.getBoundingClientRect().top<=off)act=s.id;});
  if(!act&&secs.length&&reached('route'))act=secs[0].id;
  ['split','supply','memoir'].forEach(function(id){if(reached(id))act=id;});
  var pha=document.getElementById('photoadmin');if(pha){var pr=pha.getBoundingClientRect();if(pr.top<=off||(innerHeight+scrollY>=document.documentElement.scrollHeight-4&&pr.top<innerHeight*.6))act='photoadmin';}
  if(act===curDay)return;curDay=act;
  var se=act&&document.getElementById(act);var th='';
  if(se)['kon','kyo','fuk'].forEach(function(t){if(!th&&se.classList.contains(t))th=t;});
  var bc=document.body.classList;
  bc.toggle('kon-on',th==='kon');bc.toggle('kyo-on',th==='kyo');bc.toggle('fuk-on',th==='fuk');document.body.setAttribute('data-th',th);
  bc.toggle('split-on',act==='split'||act==='memoir');bc.toggle('supply-on',act==='supply');bc.toggle('photo-on',act==='photoadmin');paintCount();
  var links=[].slice.call(document.querySelectorAll('#daynav a'));
  links.forEach(function(a){var on=act&&a.getAttribute('href')==='#'+act;a.classList.toggle('on',!!on);if(on){a.setAttribute('aria-current','true');var nav=a.parentNode;var l=a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2;nav.scrollTo?nav.scrollTo({left:l,behavior:'smooth'}):(nav.scrollLeft=l);}else a.removeAttribute('aria-current');});
  var lbl=document.getElementById('curday');if(lbl){var a2=links.filter(function(x){return x.classList.contains('on');})[0];lbl.textContent=a2?'现在：'+a2.textContent:'';}
}

/* ---- 出场动画；新打卡的地点盖章 ---- */
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var seenDone=null,io=null;
function motion(){
  var done={};[].forEach.call(document.querySelectorAll('.dossier'),function(d){if(d.querySelector('.stamp'))done[d.id]=1;});
  if(seenDone&&!RM){Object.keys(done).forEach(function(id){if(!seenDone[id]){var d=document.getElementById(id);var s=d&&d.querySelector('.stamp');if(s){s.classList.add('fresh');d.classList.add('hit');}}});}
  seenDone=done;
  if(RM||!('IntersectionObserver' in window))return;
  if(io)io.disconnect();
  io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08});
  [].forEach.call(document.querySelectorAll('.dossier,.util,.leg,.dayhead,.daytools'),function(n){if(n.classList.contains('in'))return;var r=n.getBoundingClientRect();if(r.top<innerHeight*0.92&&r.bottom>0){n.classList.add('rv','in');return;}n.classList.add('rv');io.observe(n);});
}

/* ---- Escape closes the topmost dialog by pressing its own cancel / close button ----
 * The photo viewer and the all-photos grid handle Escape themselves. First-time name registration has no cancel button, so it stays open.
 */
function closeTopDialog(){
  var ds=document.querySelectorAll('body > .namebox,body > .sh-ov,body > .memoir-ov,body > .fl-zoom');if(!ds.length)return;
  var b=ds[ds.length-1].querySelector('.nb-cancel,.pv-c,.gal-x,.mm-close,.fl-zx');if(b)b.click();
}

/* ---- 首页城墙：碎石、震动 ---- */
function placeRubble(){
  var w=document.querySelector('.wall'),b=w&&w.querySelector('.breach');if(!b)return;
  var wr=w.getBoundingClientRect(),br=b.getBoundingClientRect();if(!br.width)return;
  var hasArt=w.classList.contains('has-art');
  var x0=br.left-wr.left+br.width*(hasArt?.3:.15),xw=br.width*(hasArt?.4:.7);
  var y0=br.top-wr.top+br.height*(hasArt?.62:.1),yh=br.height*(hasArt?.2:.3);
  [].forEach.call(w.querySelectorAll('.rubble i'),function(q){q.style.left=(x0+xw*(+q.dataset.fx)).toFixed(0)+'px';q.style.top=(y0+yh*(+q.dataset.fy)).toFixed(0)+'px';});
}
function shake(w){w.classList.remove('shake');void w.offsetWidth;w.classList.add('shake');setTimeout(function(){w.classList.remove('shake');},800);}
function hero(){
  var w=document.querySelector('.wall');if(!w||RM)return;
  var rb=w.querySelector('.rubble');if(rb&&!rb.children.length){for(var i=0;i<16;i++){var q=document.createElement('i');if(i%3)q.className='s';q.dataset.fx=Math.random().toFixed(3);q.dataset.fy=Math.random().toFixed(3);q.style.setProperty('--dx',((Math.random()-.5)*80).toFixed(0)+'px');q.style.setProperty('--r',((Math.random()>.5?1:-1)*(180+Math.random()*400)).toFixed(0)+'deg');q.style.animationDuration=(2.6+Math.random()*3.4).toFixed(2)+'s';q.style.animationDelay=(Math.random()*5).toFixed(2)+'s';rb.appendChild(q);}}
  placeRubble();window.addEventListener('resize',placeRubble);
  setTimeout(function(){w.classList.add('shake');setTimeout(function(){w.classList.remove('shake');},800);},650);
  var last=0;w.addEventListener('click',function(){var t=Date.now();if(t-last<900)return;last=t;shake(w);});
}

/* ---- 可选的装饰图：repo 的 deco/<名字>.<副档名>，没有就移除 ----
 * 读到 GitHub 目录时，直接看目录里有没有这个文件；读不到目录时才逐一尝试各种副档名 */
var DECO_EXT=['png','webp','jpg','jpeg','PNG','JPG'];
function initDeco(){
  [].forEach.call(document.querySelectorAll('img[data-deco]'),function(img){
    var n=img.getAttribute('data-deco'),raw=RAW_BASE+'deco/';
    var cand=DECO_EXT;
    if(TREE_PATHS)cand=DECO_EXT.filter(function(e){return TREE_PATHS.has('deco/'+n+'.'+e);}).slice(0,1);
    /* 最后再试网站本身的 deco/<名字>.png（目录里确定没有这张图时就不必试） */
    var urls=cand.map(function(e){return raw+n+'.'+e;}).concat(cand.length||!TREE_PATHS?['deco/'+n+'.png']:[]),k=0;
    var wall=document.querySelector('.wall');
    function next(){if(k>=urls.length){if(n==='breach'&&wall)wall.classList.remove('pending');img.remove();return;}img.src=urls[k++]+(k===1?'?v='+Math.floor(Date.now()/600000):'');}
    img.onload=function(){img.classList.add('on');img.classList.remove('hidden');if(n==='breach'&&wall){wall.classList.add('has-art');wall.classList.remove('pending');requestAnimationFrame(placeRubble);}};
    img.onerror=next;next();
  });
}

/* ---- 「照片管理」：保存 / 清除金钥（会先确认有写入权限） ---- */
function setupAdmin(){
  var box=document.getElementById('admin');if(!box)return;
  var inp=box.querySelector('input'),st=box.querySelector('.ast');
  function show(){st.textContent=token()?'这台手机已经可以上传和删除照片。':'还没有设定，这台手机只能看照片。';inp.value='';}
  box.querySelector('.asave').onclick=function(){var v=inp.value.trim();if(!v)return;st.textContent='检查中……';
    fetch('https://api.github.com/repos/'+GH.owner+'/'+GH.repo,{headers:{Authorization:'Bearer '+v,Accept:'application/vnd.github+json'}}).then(function(r){return r.ok?r.json():Promise.reject(r.status);}).then(function(j){
      if(!(j.permissions&&j.permissions.push)){st.textContent='这个金钥没有写入权限。';return;}
      lsSet('gh-token',v);art={gh:true};show();build();
    }).catch(function(){st.textContent='金钥无效，请重新复制。';});};
  box.querySelector('.aclear').onclick=function(){lsDel('gh-token');art=null;show();build();};
  show();
}

/* ---- 「↻ 更新照片」：强制重新读取，之后 20 秒内不能再按 ---- */
function initRefresh(){
  var b=document.getElementById('refresh');if(!b)return;var lock=false;
  b.onclick=function(){if(lock)return;lock=true;b.disabled=true;b.textContent='更新中…';b.classList.add('spin');
    loadRemote(true).then(function(ok){b.classList.remove('spin');build();var t=new Date();b.textContent=ok?'✓ 已更新 '+pad2(t.getHours())+':'+pad2(t.getMinutes()):'暂时无法更新';
      if(!ok)msg('GitHub 暂时拒绝查询（同一个网络查询太多次），请过几分钟再试，或改用手机流量。');
      setTimeout(function(){lock=false;b.disabled=false;b.textContent='↻ 更新照片';},20000);});};
}

/* ---- 名字：状态列的名字按钮，以及第一次打开时的登记表（随所在区块换主题） ---- */
var NAMEBOX={
  '':{u:'调查兵团　入团登记',s:'入团',t:'报上你的名字',a:'调查兵团',m:'第 2027-11 次壁外调查　日田 · 京都',ok:'宣誓入团',c:''},
  kon:{u:'轻音部　入部申请书',s:'♪',t:'写下你的名字',a:'轻音部',m:'放学后的社团活动　京都',ok:'加入轻音部',c:' konsheet nbk-kon'},
  kyo:{u:'京都旅帖　参拜署名',s:'京',t:'署下你的名字',a:'旅人',m:'秋之京都巡礼',ok:'署名',c:' kyosheet nbk-kyo'},
  fuk:{u:'福冈旅の栞　旅人登记',s:'福',t:'你的名字是？',a:'三人旅',m:'福冈散步　美食 · 屋台 · 都市',ok:'出发吧！',c:' fuksheet nbk-fuk'},
  jp:{u:'大福帐　署名',s:'印',t:'署下你的名字',a:'三人旅',m:'二〇二七　秋',ok:'署名',c:' nbk-jp'}
};
function initNameChip(){
  var chip=document.getElementById('me');
  function paint(){var n=myName();if(chip){chip.textContent='';var s=document.createElement('span');s.className='me-ic';s.innerHTML=svgIcon('<circle cx="12" cy="8" r="3.6"/><path d="M5 20c1.2-3.8 4-5.6 7-5.6s5.8 1.8 7 5.6"/>');chip.appendChild(s);chip.appendChild(document.createTextNode(n||'未登记'));var e=document.createElement('i');e.textContent='✎';chip.appendChild(e);}}
  /* force：第一次打开、还没有名字时，不能取消，用预设主题 */
  function ask(force){
    var bc=document.body.classList;
    var cur=force?'':(bc.contains('split-on')||bc.contains('supply-on')||bc.contains('photo-on')?'jp':(document.body.getAttribute('data-th')||''));
    var NB=NAMEBOX[cur]||NAMEBOX[''];
    var ov=document.createElement('div');ov.className='namebox'+NB.c;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
    var card=document.createElement('div');card.className='nb-card';
    card.innerHTML='<p class="nb-unit">'+NB.u+'</p><span class="seal" data-t="'+NB.s+'" aria-hidden="true"></span><h3>'+NB.t+'</h3><p class="nb-sub">名字会存在这台手机，上传照片时会显示是谁上传的。</p>';
    var inp=document.createElement('input');inp.type='text';inp.maxLength=20;inp.placeholder='写下你的名字';inp.value=myName();inp.autocomplete='nickname';inp.setAttribute('aria-label','名字');
    var form=document.createElement('div');form.className='nb-form';
    var l1=document.createElement('label');l1.className='nb-line';l1.innerHTML='<b>姓名</b>';l1.appendChild(inp);
    var l2=document.createElement('div');l2.className='nb-line';l2.innerHTML='<b>所属</b><span>'+NB.a+'</span>';
    var l3=document.createElement('div');l3.className='nb-line';l3.innerHTML='<b>任务</b><span>'+NB.m+'</span>';
    var l4=document.createElement('div');l4.className='nb-line ln';l4.innerHTML='<b>文字</b><span class="langsw sm" role="group" aria-label="文字"><button type="button" data-lang="sc">简体</button><button type="button" data-lang="tc">繁體</button></span>';
    form.appendChild(l1);form.appendChild(l2);form.appendChild(l3);form.appendChild(l4);
    var err=document.createElement('p');err.className='nb-err';
    var row=document.createElement('div');row.className='nb-row';
    var ok=document.createElement('button');ok.type='button';ok.className='nb-ok';ok.textContent=NB.ok;
    row.appendChild(ok);
    if(!force){var cc=document.createElement('button');cc.type='button';cc.className='nb-cancel';cc.textContent='取消';cc.onclick=function(){ov.remove();};row.appendChild(cc);}
    card.appendChild(form);card.appendChild(err);card.appendChild(row);ov.appendChild(card);document.body.appendChild(ov);applyLang();
    function save(){var v=inp.value.trim().slice(0,20);if(!v){err.textContent='请填写名字';inp.focus();return;}lsSet('aot-name',v);ov.remove();paint();build();}
    ok.onclick=save;inp.addEventListener('keydown',function(e){if(e.key==='Enter')save();});
    setTimeout(function(){inp.focus();},50);
  }
  if(chip)chip.onclick=function(){ask(false);};
  paint();
  if(!myName())ask(true);
}
