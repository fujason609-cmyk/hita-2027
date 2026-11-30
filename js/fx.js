/* ===== 动态效果（与资料无关，可以整个拿掉） =====
 * 捲动出场、按钮水波纹、首页视差、回到顶部（系统设定「减少动态效果」时不执行），
 * 以及画面外的区块暂停背景动画（一律执行，省电）。
 */
(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(RM)return;
  document.documentElement.classList.add('anim');
  /* reveal on scroll */
  var SEL='.dayhead,.leg,.sp-strip,.k-wb,.k-band,.ky-torii,.il-top,.cd-band,.shead,#supply .tbl tr,#photoadmin .admin,.gal .lead .stamp';var settled=false;setTimeout(function(){settled=true;},1800);
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in-v');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.08}):null;
  function scan(){[].forEach.call(document.querySelectorAll(SEL),function(el,i){if(el.classList.contains('mv'))return;if(settled){var r=el.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){el.classList.add('mv','in-v','still');return;}}el.classList.add('mv');el.style.setProperty('--d',(i%4*60)+'ms');if(io)io.observe(el);else el.classList.add('in-v');});}
  scan();new MutationObserver(function(){clearTimeout(scan._t);scan._t=setTimeout(scan,60);}).observe(document.body,{childList:true,subtree:true});
  /* ripple */
  var RIP='.nx-b a,.acts .up,.lgbtn,.tools3 .tool,.sp-btn,.sp-st-add,.nb-ok,.sh-go,.pv-s,.refresh,.sp-dpb,.sh-btn,#daynav a';
  document.addEventListener('pointerdown',function(e){var t=e.target.closest&&e.target.closest(RIP);if(!t)return;var r=t.getBoundingClientRect(),s=Math.max(r.width,r.height)*1.6;var sp=document.createElement('span');sp.className='rip';
    sp.style.width=sp.style.height=s+'px';sp.style.left=(e.clientX-r.left-s/2)+'px';sp.style.top=(e.clientY-r.top-s/2)+'px';t.classList.add('rip-host');t.appendChild(sp);setTimeout(function(){sp.remove();},650);},{passive:true});
  /* hero parallax */
  var wall=document.querySelector('.wall'),inner=wall&&wall.querySelector('.inner'),breach=wall&&wall.querySelector('.breach'),bricks=wall&&wall.querySelector('.bricks');var tick=false;
  function par(){tick=false;var y=window.scrollY;if(!wall||y>wall.offsetHeight*1.2)return;if(inner){inner.style.translate='0 '+(y*.25)+'px';inner.style.opacity=String(Math.max(0,1-y/(wall.offsetHeight*.9)));}if(breach)breach.style.translate='0 '+(y*.12)+'px';if(bricks)bricks.style.translate='0 '+(y*.06)+'px';}
  window.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(par);}},{passive:true});
  /* back to top */
  var top=document.createElement('button');top.type='button';top.className='to-top';top.setAttribute('aria-label','回到顶部');top.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 14l6-6 6 6"/><path d="M12 8v12"/></svg>';top.onclick=function(){window.scrollTo({top:0,behavior:'smooth'});};document.body.appendChild(top);
  window.addEventListener('scroll',function(){top.classList.toggle('show',window.scrollY>900);},{passive:true});
})();

/* pause ambient animations of off-screen sections */
(function(){if(!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('paused',!e.isIntersecting);});},{rootMargin:'120px 0px 120px 0px'});
  function watch(){[].forEach.call(document.querySelectorAll('.wall,[id^="day-"],#split,#supply,#photoadmin'),function(el){if(el.__pw)return;el.__pw=1;io.observe(el);});}
  watch();new MutationObserver(function(){clearTimeout(watch._t);watch._t=setTimeout(watch,80);}).observe(document.body,{childList:true,subtree:true});
})();
