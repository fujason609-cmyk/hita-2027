/* ===== 评价（每个地点最多 VMAX 人，喜欢 L / 不喜欢 D） ===== */
var VMAX=3;

/* 共用的小对话框外壳（评价用） */
function sheet(title,sub,kon){
  var th=TH[kon||'']||TH[''];
  var ov=el('div','namebox vsheet'+(kon?' '+kon+'sheet':''));ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  var c=el('div','nb-card');c.appendChild(el('p','nb-unit',th.sunit));var sl=el('span','seal');sl.setAttribute('data-t',th.seal);sl.setAttribute('aria-hidden','true');c.appendChild(sl);c.appendChild(el('h3',null,title));if(sub)c.appendChild(el('p','nb-sub',sub));
  ov.appendChild(c);ov.addEventListener('click',function(e){if(e.target===ov)ov.remove();});
  document.body.appendChild(ov);
  var x=el('button','nb-cancel vclose','关闭');x.type='button';x.onclick=function(){ov.remove();};
  return {ov:ov,card:c,close:function(){ov.remove();},closeBtn:x};
}
function voteCls(v){return v?(v.val==='L'?' like':' dis'):'';}
function voteTxt(v){return v.val==='L'?'喜欢':'不喜欢';}
function showVotes(s){
  var vs=VOTES[s.id]||[];var sh=sheet(firstPart(s.name),vs.length?vs.length+' / '+VMAX+' 人已评价':'还没有人评价',themeOf(s.id));
  var ul=el('div','vlist');
  for(var i=0;i<VMAX;i++){var v=vs[i];var r=el('div','vli');r.setAttribute('data-n','0'+(i+1));r.appendChild(el('i','vd'+voteCls(v)));
    r.appendChild(el('span','vn',v?(v.by||'某人'):'空位'));r.appendChild(el('span','vv'+voteCls(v),v?voteTxt(v):'—'));ul.appendChild(r);}
  sh.card.appendChild(ul);var row=el('div','nb-row');row.appendChild(sh.closeBtn);sh.card.appendChild(row);
}
function editVote(s){
  if(!token()){msg('要先在「照片管理」设定金钥才能评价。');return;}
  var vs=VOTES[s.id]||[],me=devId(),mine=vs.filter(function(v){return v.dev===me;})[0];
  var full=vs.length>=VMAX&&!mine;
  var sh=sheet(firstPart(s.name),full?'三个名额已经满了':(mine?'你目前的评价：'+voteTxt(mine)+'。再按一次同一个可以取消。':TT(s.id).ask),themeOf(s.id));
  var bt=el('div','vbtn vstamps');
  [['L','喜欢','值得一去'],['D','不喜欢','可以跳过']].forEach(function(o){var on=mine&&mine.val===o[0];var b=el('button',(o[0]==='L'?'vl':'vx')+(on?' on':''));b.type='button';b.disabled=full;b.setAttribute('aria-pressed',on?'true':'false');
    var st=el('span','stp');var ink=el('span','stp-ink');ink.appendChild(el('span','stp-star','★'));ink.appendChild(el('span','stp-t',o[1]));ink.appendChild(el('span','stp-star','★'));st.appendChild(ink);b.appendChild(st);
    b.appendChild(el('span','stp-cap',on?'✓ 你的评价':o[2]));
    b.onclick=function(){b.classList.add('press');setTimeout(function(){sh.close();vote(s.id,o[0]);},380);};bt.appendChild(b);});
  sh.card.appendChild(bt);var row=el('div','nb-row');row.appendChild(sh.closeBtn);sh.card.appendChild(row);
}
/* 卡片上的评价列：圆点（点开看详情）+ 编辑笔（有金钥才有） */
function voteBox(s){
  var vs=VOTES[s.id]||[],me=devId();
  var box=el('div','votes');var row=el('div','vrow');var KT=TT(s.id);var lb=el('span','vlab',KT.vlab);lb.appendChild(el('small',null,KT.vsub));row.appendChild(lb);
  var dots=el('button','vdots');dots.type='button';dots.setAttribute('aria-label','查看评价详情');dots.onclick=function(){showVotes(s);};
  for(var i=0;i<VMAX;i++){var v=vs[i];dots.appendChild(el('i','vd'+voteCls(v)+(v&&v.dev===me?' mine':'')));}
  row.appendChild(dots);
  if(token()){var pen=el('button','vpen');pen.type='button';pen.setAttribute('aria-label','编辑我的评价');pen.innerHTML=svgIcon('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>');pen.onclick=function(){editVote(s);};row.appendChild(pen);}
  box.appendChild(row);return box;
}
/* Same button again = cancel (delete). Otherwise write the new vote first, then delete the old one */
function vote(id,val){
  if(!token()){msg('要先在「照片管理」设定金钥才能评价。');return;}
  var vs=VOTES[id]||[],me=devId(),mine=vs.filter(function(v){return v.dev===me;})[0];
  if(!mine&&vs.length>=VMAX){msg('这个地点的三个评价名额已经满了。');return;}
  saving(true);
  var p;
  if(mine&&mine.val===val)p=ghDelAll(filesOf(mine),'unvote');
  else p=ghPut('votes/'+id+'/'+me+'__'+b64u(myName().slice(0,20))+'__'+val+(mine?'.'+nextRev(mine.rev):'')+'.txt',btoa(val),'vote '+id).then(function(){if(mine)return ghCleanup(filesOf(mine),'unvote');});
  p.then(function(){return loadRemote(true);}).then(function(){saving(false);build();})
   .catch(function(e){saving(false);msg(e===401||e===403?'金钥无效或没有写入权限。':'评价失败，请检查网络后再试。');loadRemote(true).then(build);});
}
