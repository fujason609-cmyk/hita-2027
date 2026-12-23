/* ===== 启动 =====
 * 顺序有关系：先放进页面外壳，再画行程，然后读取 GitHub 资料后再画一次。
 */
(function(){
  /* 简繁切换按钮（页首、登记表里都有） */
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.langsw button');if(b)setLang(b.getAttribute('data-lang'));});
  /* 页面外壳 */
  document.body.insertAdjacentHTML('afterbegin',document.getElementById('shell').innerHTML);
  initPicker();
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!e.isComposing&&!lb&&!gov)closeTopDialog();});
  /* 缩图载入完成（捕获阶段，才收得到 img 的 load / error） */
  document.addEventListener('load',function(e){if(e.target&&e.target.tagName==='IMG')markImg(e.target);},true);
  document.addEventListener('error',function(e){if(e.target&&e.target.tagName==='IMG')markImg(e.target);},true);
  /* 手机 / 桌面宽度切换时，缩图栏数不同，要重画 */
  if(MQ){var onMQ=function(){build();};MQ.addEventListener?MQ.addEventListener('change',onMQ):MQ.addListener(onMQ);}
  window.addEventListener('scroll',function(){if(!ticking){ticking=true;requestAnimationFrame(spy);}},{passive:true});
  window.addEventListener('resize',function(){curDay=null;spy();});

  art=token()?{gh:true}:null;
  build();
  document.addEventListener('click',function(e){if(e.target&&e.target.id==='mm-open')openMemoir();});
  setupAdmin();hero();applyLang();
  initNameChip();
  initRefresh();

  /* 读取 GitHub 资料（装饰图要看目录里有哪些文件，所以在这之后）；
   * 之后每 3 分钟检查一次，目录有变才重画。缓存期限也是 3 分钟，检查时留 15 秒余量，不然会刚好差一点没过期而跳过 */
  var decoStarted=false;function deco(){if(!decoStarted){decoStarted=true;initDeco();}}
  loadRemote(false).then(function(){build();deco();});
  setTimeout(deco,3000);   /* 网络很慢时不要一直等目录，改用逐一尝试 */
  setInterval(function(){if(document.hidden)return;var before=TREE_SIG;loadRemote(false,TREE_TTL-15000).then(function(){if(TREE_SIG!==before)build();});},TREE_TTL);
  if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){});}
})();
