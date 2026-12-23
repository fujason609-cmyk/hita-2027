/* ===== 旅费分账 =====
 * 每笔开销 {a 金额(日元), c 类别, p 谁付, w 谁分, n 备注, dy 第几天, by 谁记的} 写成 expenses/ 下的一个文件。
 * 按天结账：settleList 算出最少的转帐笔数；「已付」标记写成 expenses/_paid_<天>__… 文件。
 */
var CATS=[['car','租车'],['gas','油费'],['toll','过路费'],['ticket','门票'],['food','餐费'],['train','交通'],['hotel','住宿'],['shop','购物'],['other','其他']];
function catName(c){for(var i=0;i<CATS.length;i++)if(CATS[i][0]===c)return CATS[i][1];return '其他';}
function cico(c){return svgIcon(CATI[c]||CATI.other);}
function avatar(n){var s=el('span','sp-av');s.textContent=(n||'?').trim().charAt(0).toUpperCase();return s;}
var SPDAY=lsGet('aot-spday')||'';   /* 分账区目前选的那一天 */
function selectSplitDay(d){SPDAY=d;lsSet('aot-spday',d);renderSplit();}

/* ---- 计算 ---- */
/* 把金额 a 分给 w：付钱的人也在 w 里时，零头算在付钱的人身上；否则前几个人各多 1 日元 */
function splitShares(a,w,p){
  var n=w.length,out=[];
  if(w.indexOf(p)>=0){var each=Math.round(a/n),used=0;w.forEach(function(x){if(x!==p){out.push([x,each]);used+=each;}});out.push([p,a-used]);return out;}
  var base=Math.floor(a/n),rem=a-base*n;w.forEach(function(x,i){out.push([x,base+(i<rem?1:0)]);});return out;
}
/* 回传每人付了 / 该分 / 差额，以及谁该转给谁（大额先配对） */
function settleList(list){
  var mem=MEMS||[],bal={},paid={},share={};mem.forEach(function(m){bal[m]=0;paid[m]=0;share[m]=0;});
  list.forEach(function(e){var w=(e.w&&e.w.length?e.w:mem).filter(function(x){return x in bal;});if(!(e.p in bal)||!w.length)return;paid[e.p]+=e.a;bal[e.p]+=e.a;splitShares(e.a,w,e.p).forEach(function(q){share[q[0]]+=q[1];bal[q[0]]-=q[1];});});
  var cr=[],db=[];mem.forEach(function(m){var b=Math.round(bal[m]);if(b>0)cr.push({m:m,v:b});else if(b<0)db.push({m:m,v:-b});});
  cr.sort(function(a,b){return b.v-a.v;});db.sort(function(a,b){return b.v-a.v;});var tx=[];
  while(cr.length&&db.length){var c=cr[0],d=db[0],v=Math.min(c.v,d.v);if(v>0)tx.push({from:d.m,to:c.m,v:v});c.v-=v;d.v-=v;if(c.v<=0)cr.shift();if(d.v<=0)db.shift();}
  return {paid:paid,share:share,bal:bal,tx:tx};
}
function sumOf(list){return list.reduce(function(a,e){return a+e.a;},0);}
function dayExps(dy){return EXPS.filter(function(e){return (e.dy||'')===dy;});}
/* All paid marks for a transfer (normally one; an interrupted update can leave an outdated one behind) */
function paidMarks(dy,t){return PAIDS.filter(function(p){return p.dy===dy&&p.f===t.from&&p.t===t.to;});}
/* The mark to show: one with the current amount if there is one, otherwise an outdated one */
function paidMark(dy,t){var ms=paidMarks(dy,t);return ms.filter(function(p){return p.v===t.v;})[0]||ms[0]||null;}
/* 一天的状态：n 笔数、tx 要转的帐、left 还没标记已付（或金额已变）的笔数、sum 合计 */
function dayStatus(dy){var ex=dayExps(dy);if(!ex.length)return {n:0,tx:[],left:0};var s=settleList(ex);var left=0;s.tx.forEach(function(t){var m=paidMark(dy,t);if(!m||m.v!==t.v)left++;});return {n:ex.length,tx:s.tx,left:left,sum:sumOf(ex)};}

/* Does this member appear in any expense, as payer or sharer? (no sharer list = everyone) */
function hasExps(m){return EXPS.some(function(e){return e.p===m||!(e.w&&e.w.length)||e.w.indexOf(m)>=0;});}

/* ---- 写入 ---- */
/* Edit = write a new revision with the same id, then delete the old file. Rejects with 'toolong' before touching anything */
function expPut(obj,oldMeta){
  var id=oldMeta?oldMeta.id+'.'+nextRev(oldMeta.rev):stamp()+'-'+Math.random().toString(36).slice(2,6);
  var path='expenses/'+id+'__'+b64u(JSON.stringify(obj))+'.e';
  if(!nameFits(path))return Promise.reject('toolong');
  return ghPut(path,btoa('e'),oldMeta?'edit expense':'expense').then(function(){if(oldMeta)return ghCleanup(filesOf(oldMeta),'edit expense');});
}
/* 成员文件；alias 是累计的改名对照（没有改名时只存阵列，和旧格式相同） */
function memPut(list,aliasMap){
  var data=Object.keys(aliasMap||{}).length?{l:list,r:aliasMap}:list;
  var path='expenses/_members_'+stamp()+'__'+b64u(JSON.stringify(data))+'.m';var old=MEMMETA;
  if(!nameFits(path))return Promise.reject('toolong');
  return ghPut(path,btoa('m'),'members').then(function(){if(old)return ghDel(old.path,old.sha,'members old',true);});
}
/* 把这次的改名（旧名 → 新名）并进现有的对照表 */
function mergeAlias(base,renames,members){
  var r={};Object.keys(base).forEach(function(k){r[k]=base[k];});
  Object.keys(renames).forEach(function(o){var n=renames[o];
    Object.keys(r).forEach(function(k){if(r[k]===o)r[k]=n;});
    r[o]=n;delete r[n];});
  /* 现有成员的名字不能当旧名（例如改名后又加了一个同名的新成员） */
  Object.keys(r).forEach(function(k){if(r[k]===k||members.indexOf(k)>=0)delete r[k];});
  return r;
}
function togglePaid(dy,t){
  if(!token()){msg('要先在「照片管理」设定金钥才能标记。');return;}
  var ms=paidMarks(dy,t),m=paidMark(dy,t);var undo=m&&m.v===t.v;
  var path='expenses/_paid_'+dy+'__'+b64u(JSON.stringify({f:t.from,t:t.to,v:t.v,by:myName()}))+'.p';
  if(!undo&&!nameFits(path)){msg('名字太长，无法标记。请在「编辑成员」把名字改短一点。');return;}
  saving(true,undo?'取消已付中……':'标记已付中……');
  /* Undo: outdated marks first, the current one last. Mark: write the new one, then clean up */
  var p=undo?ghDelAll(ms.filter(function(x){return x!==m;}).concat([m]),'unpaid'):ghPut(path,btoa('p'),'paid').then(function(){return ghCleanup(ms,'unpaid');});
  p.then(function(){return loadRemote(true);}).then(function(){saving(false);build();})
   .catch(function(){saving(false);msg(undo?'取消失败，请检查网络或金钥。':'标记失败，请检查网络或金钥。');loadRemote(true).then(function(){build();});});
}
function delExpense(e,btn){
  if(!btn.classList.contains('armed')){btn.classList.add('armed');btn.textContent='再按一次删除';setTimeout(function(){btn.classList.remove('armed');btn.textContent='删除';},4000);return;}
  saving(true,'删除中……');ghDelAll(filesOf(e),'delete expense').then(function(){return loadRemote(true);}).then(function(){saving(false);build();}).catch(function(){saving(false);msg('删除失败，请检查网络或金钥。');loadRemote(true).then(build);});
}

/* ---- 对话框 ---- */
function splitSheet(title,unit,th){
  var ov=el('div','namebox vsheet spsheet'+(th?' '+th+'sheet '+th+'-sp':''));ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  var c=el('div','nb-card');c.appendChild(el('p','nb-unit',unit||'旅费分账'));var sl=el('span','seal');sl.setAttribute('data-t',th==='kon'?'♪':(th==='kyo'?'銭':(th==='fuk'?FK.seal:'¥')));sl.setAttribute('aria-hidden','true');c.appendChild(sl);c.appendChild(el('h3',null,title));
  ov.appendChild(c);ov.addEventListener('click',function(e){if(e.target===ov)ov.remove();});document.body.appendChild(ov);convIfTC(ov);return {ov:ov,card:c};
}
/* 底部「确定 / 取消」 */
function okCancel(card,okTxt,ov){
  var row=el('div','nb-row');var ok=el('button','nb-ok',okTxt);ok.type='button';var cc=el('button','nb-cancel','取消');cc.type='button';cc.onclick=function(){ov.remove();};row.appendChild(ok);row.appendChild(cc);card.appendChild(row);return ok;
}
function memberEditor(){
  if(!token()){msg('要先在「照片管理」设定金钥才能编辑成员。');return;}
  if(!TREE_PATHS){msg('还没读到分账资料，请先更新再编辑成员。');return;}   /* saving now would replace the real member list */
  var sh=splitSheet('分账成员','旅费分账　成员');
  /* 每一列记住原本的名字（o），保存时原名被改掉就当作改名，旧开销会自动换成新名字 */
  var list=(MEMS||[myName()].filter(Boolean)).map(function(n){return {n:n,o:MEMS?n:null};});
  sh.card.appendChild(el('p','nb-sub','一起分钱的人，名字要和大家登记的名字一样。'));
  var box=el('div','sp-mem');sh.card.appendChild(box);
  /* Removing someone who has expenses would drop what they paid and shift their share to the others */
  function keepMsg(n){return n+' 已经有开销，不能删除，只能改名。';}
  function paint(){box.innerHTML='';list.forEach(function(it,i){var r=el('div','sp-mrow');var inp=el('input');inp.type='text';inp.maxLength=20;inp.value=it.n;inp.oninput=function(){it.n=inp.value;};r.appendChild(inp);
      var x=el('button','sp-mx','删除');x.type='button';x.onclick=function(){if(it.o&&hasExps(it.o)){err.textContent=keepMsg(it.o);return;}err.textContent='';list.splice(i,1);paint();};r.appendChild(x);box.appendChild(r);});
    if(list.length<8){var a=el('button','sp-add','＋ 加一个人');a.type='button';a.onclick=function(){list.push({n:'',o:null});paint();var rows=box.querySelectorAll('.sp-mrow');rows[rows.length-1].querySelector('input').focus();};box.appendChild(a);}}
  paint();var err=el('p','nb-err');sh.card.appendChild(err);
  var ok=okCancel(sh.card,'保存成员',sh.ov);
  ok.onclick=function(){var clean=[],renames={},kept={};
    list.forEach(function(it){var n=(it.n||'').trim().slice(0,20);if(n&&clean.indexOf(n)<0){clean.push(n);if(it.o){kept[it.o]=1;if(it.o!==n)renames[it.o]=n;}}});
    /* also catches a cleared name, or a rename to a name that is already taken */
    var lost=(MEMS||[]).filter(function(m){return !kept[m]&&hasExps(m);});
    if(lost.length){err.textContent=keepMsg(lost[0])+'名字也不能留空或重复。';return;}
    if(clean.length<2){err.textContent='至少要两个人。';return;}
    ok.disabled=true;ok.textContent='保存中…';
    memPut(clean,mergeAlias(MEMALIAS,renames,clean)).then(function(){return loadRemote(true);}).then(function(){sh.ov.remove();build();})
      .catch(function(e){ok.disabled=false;ok.textContent='保存成员';err.textContent=e==='toolong'?'名字太长或人数太多，请把名字改短一点。':'保存失败，请检查网络或金钥。';});};
}
/* 新增（old=null）或修改一笔；dayD 是从哪一天按进来的 */
function expenseEditor(old,dayD){
  if(!token()){msg('要先在「照片管理」设定金钥才能记账。');return;}
  var mem=MEMS||[];if(mem.length<2){memberEditor();return;}
  var v=old?JSON.parse(JSON.stringify(old)):{a:'',c:'food',p:(mem.indexOf(myName())>=0?myName():mem[0]),w:mem.slice(),n:'',dy:dayD?dayD.d:''};
  var DD=dayOf(v.dy)||dayD;var TH2=DD&&DD.theme||'';
  var sh=splitSheet(old?'修改这一笔':'记一笔',SPUNIT[TH2]+(old?'　修改':'　新增'),TH2);
  var f=el('div','sp-form');sh.card.appendChild(f);
  function lab(t){var p=el('p','sp-lab',t);f.appendChild(p);return p;}
  function onlyOn(group,b){[].forEach.call(group.children,function(x){x.classList.toggle('on',x===b);});}
  function person(m,cls){var b=el('button',cls);b.type='button';b.appendChild(avatar(m));b.appendChild(el('span','sp-pn',m));return b;}
  /* 金额 */
  var ab=el('div','sp-amtbox');ab.appendChild(el('span','sp-yen','¥'));var amt=el('input','sp-amt');amt.type='number';amt.inputMode='numeric';amt.min='1';amt.placeholder='0';amt.value=v.a||'';ab.appendChild(amt);f.appendChild(ab);
  var each=el('p','sp-each');f.appendChild(each);
  /* 类别 */
  lab('类别');var cg=el('div','sp-cats');CATS.forEach(function(c){var b=el('button','sp-catb'+(c[0]===v.c?' on':''));b.type='button';b.innerHTML=cico(c[0]);b.appendChild(el('span',null,c[1]));b.onclick=function(){v.c=c[0];onlyOn(cg,b);};cg.appendChild(b);});f.appendChild(cg);
  /* 谁付的 */
  lab('谁付的');var pg=el('div','sp-people');mem.forEach(function(m){var b=person(m,'sp-pb'+(m===v.p?' on':''));b.onclick=function(){v.p=m;onlyOn(pg,b);};pg.appendChild(b);});f.appendChild(pg);
  /* 谁要分 */
  var wl=lab('谁要分');var all=el('button','sp-all','全选');all.type='button';wl.appendChild(all);
  var wg=el('div','sp-people multi');mem.forEach(function(m){var b=person(m,'sp-pb'+(v.w.indexOf(m)>=0?' on':''));b.appendChild(el('i','sp-ck','✓'));b.onclick=function(){var k=v.w.indexOf(m);if(k>=0)v.w.splice(k,1);else v.w.push(m);b.classList.toggle('on');upd();};wg.appendChild(b);});f.appendChild(wg);
  all.onclick=function(){v.w=mem.slice();[].forEach.call(wg.children,function(x){x.classList.add('on');});upd();};
  /* 哪一天 */
  lab('哪一天');var dg=el('div','sp-dgrid');DAYS.forEach(function(D){var b=el('button',D.d===v.dy?'on':'');b.type='button';b.appendChild(el('b',null,D.lab.replace('第','').replace('天','')));b.appendChild(el('small',null,D.w));b.onclick=function(){v.dy=D.d;onlyOn(dg,b);};dg.appendChild(b);});f.appendChild(dg);
  /* 备注 */
  lab('备注（可不填）');var note=el('input','sp-note');note.type='text';note.maxLength=20;note.placeholder='例如 大山加油';note.value=v.n||'';f.appendChild(note);
  function upd(){var a=+amt.value||0;each.innerHTML='';if(!v.w.length){each.textContent='至少选一个人';each.classList.add('warn');return;}each.classList.remove('warn');
    each.appendChild(el('span',null,v.w.length+' 人分，每人'));each.appendChild(el('b',null,yen(a/v.w.length)));each.appendChild(el('small',null,'约 '+myr(a/v.w.length)));}
  amt.oninput=upd;upd();
  var err=el('p','nb-err');sh.card.appendChild(err);
  var okTxt=old?'保存修改':'记下来';var ok=okCancel(sh.card,okTxt,sh.ov);
  ok.onclick=function(){var a=Math.round(+amt.value);if(!(a>0)){err.textContent='请填金额。';amt.focus();return;}if(!v.w.length){err.textContent='至少选一个人分。';return;}
    var obj={a:a,c:v.c,p:v.p,w:v.w.slice(),n:(note.value||'').trim().slice(0,20),dy:v.dy||'',by:myName()};
    ok.disabled=true;ok.textContent='保存中…';if(obj.dy){SPDAY=obj.dy;lsSet('aot-spday',obj.dy);}
    expPut(obj,old).then(function(){return loadRemote(true);}).then(function(){sh.ov.remove();build();}).catch(function(e){ok.disabled=false;ok.textContent=okTxt;
      err.textContent=e==='toolong'?(obj.n?'备注太长，请缩短一点再存。':'名字太长，请在「编辑成员」把名字改短一点。'):'保存失败，请检查网络或金钥。';});};
  setTimeout(function(){amt.focus();},80);convIfTC(sh.ov);
}

/* ---- 分账区块 ---- */
function splitTable(rows,cls,signCol){
  var tb=el('div','sp-tbl');
  rows.forEach(function(r,ri){var row=el('div','sp-row'+cls+(ri?'':' hd'));r.forEach(function(c,ci){row.appendChild(el('span',signCol&&ci===3&&ri?signCol(ri):'',c));});tb.appendChild(row);});
  return tb;
}
function renderSplit(){
  var box=document.getElementById('splitbox');if(!box)return;box.textContent='';
  var mem=MEMS||[];var can=!!token();
  if(!TREE_PATHS){var wt=el('div','sp-empty');wt.appendChild(el('p',null,LOAD_FAILED?'暂时读不到分账资料，请稍后更新。':'正在读取分账资料……'));box.appendChild(wt);return;}
  if(mem.length<2){var em=el('div','sp-empty');em.appendChild(el('p',null,'还没设定一起分钱的成员。'));if(can){var b0=el('button','sp-btn','设定成员');b0.type='button';b0.onclick=memberEditor;em.appendChild(b0);}else em.appendChild(el('p','sp-hint','由设定了金钥的人来设定。'));box.appendChild(em);return;}
  if(!SPDAY||!dayOf(SPDAY)){var withEx=DAYS.filter(function(D){return dayExps(D.d).length;});SPDAY=(withEx.length?withEx[withEx.length-1]:DAYS[0]).d;}
  box.appendChild(el('p','sp-intro','每天结束时按那一天结账。选一天看当天的账：'));
  /* 选天（红包袋） */
  var dp=el('div','sp-dpick');DAYS.forEach(function(D){var st=dayStatus(D.d);var b=el('button','sp-dpb'+(D.d===SPDAY?' on':'')+(D.theme?' t-'+D.theme:''));b.type='button';
    b.appendChild(el('b',null,D.lab.replace('第','').replace('天','')));b.appendChild(el('small',null,st.n?yen(st.sum):D.w));
    b.appendChild(el('i','sp-dot '+(!st.n?'none':(st.left?'due':'ok'))));
    b.onclick=function(){selectSplitDay(D.d);convIfTC(box);};dp.appendChild(b);});
  box.appendChild(dp);
  var lg=el('p','sp-legend');lg.innerHTML='<span><i class="sp-dot due"></i> 还没结清</span><span><i class="sp-dot ok"></i> 已结清</span><span><i class="sp-dot none"></i> 没有开销</span>';box.appendChild(lg);
  /* 选中的那一天（收据） */
  var D=dayOf(SPDAY),ex=dayExps(SPDAY),S2=settleList(ex),sum=sumOf(ex);
  var card=el('div','sp-daycard'+(D.theme?' t-'+D.theme:''));
  var hd=el('div','sp-dh');var ht=el('div');ht.appendChild(el('p','sp-dl',D.lab+'　'+D.w));ht.appendChild(el('h4',null,D.title));hd.appendChild(ht);
  var tt=el('div','sp-dt');tt.appendChild(el('b',null,yen(sum)));tt.appendChild(el('small',null,ex.length+' 笔　约 '+myr(sum)));hd.appendChild(tt);card.appendChild(hd);
  if(can){var add=el('button','sp-btn main sp-dadd','＋ 记一笔（'+D.lab+'）');add.type='button';add.onclick=function(){expenseEditor(null,D);};card.appendChild(add);}
  /* 今天结账 */
  var sb=el('div','sp-sec');sb.appendChild(el('h5',null,'今天结账'));
  if(!ex.length)sb.appendChild(el('p','sp-hint','这一天还没有开销。'));
  else if(!S2.tx.length)sb.appendChild(el('p','sp-hint','大家刚好打平，不用转钱。'));
  var allPaid=S2.tx.length>0;
  S2.tx.forEach(function(t){var m=paidMark(SPDAY,t),ok=m&&m.v===t.v,changed=m&&m.v!==t.v;if(!ok)allPaid=false;
    var r=el('div','sp-tx'+(ok?' paid':''));var who=el('div','sp-txw');who.appendChild(avatar(t.from));who.appendChild(el('span','sp-who',t.from));who.appendChild(el('i',null,'→'));who.appendChild(avatar(t.to));who.appendChild(el('span','sp-who',t.to));r.appendChild(who);
    var rt=el('div','sp-txr');var a=el('span','sp-amt2');a.appendChild(el('b',null,yen(t.v)));a.appendChild(el('small',null,myr(t.v)));rt.appendChild(a);
    var pb=el('button','sp-paid'+(ok?' on':''),ok?'✓ 已付':(changed?'金额变了，重新确认':'标记已付'));pb.type='button';if(!can)pb.disabled=true;pb.onclick=function(){togglePaid(SPDAY,t);};rt.appendChild(pb);r.appendChild(rt);sb.appendChild(r);});
  if(allPaid){var done=el('div','sp-done');done.appendChild(el('span',null,D.theme==='kon'?'今日社费 · 结清 ♪':(D.theme==='kyo'?'本日旅费 · 结清':D.theme==='fuk'?FK.done2:'本日开销 · 已结清')));sb.appendChild(done);}
  card.appendChild(sb);
  /* 明细 */
  if(ex.length){
    var cs=el('div','sp-sec');cs.appendChild(el('h5',null,'明细'));
    var bycat={};ex.forEach(function(e){bycat[e.c]=(bycat[e.c]||0)+e.a;});var cr=el('div','sp-catsum');Object.keys(bycat).sort(function(a,b){return bycat[b]-bycat[a];}).forEach(function(c){var t=el('span','sp-cs c-'+c);t.innerHTML=cico(c);t.appendChild(el('b',null,catName(c)));t.appendChild(el('em',null,yen(bycat[c])));cr.appendChild(t);});cs.appendChild(cr);
    var LIM=4,listWrap=el('div','sp-items');var open=false;
    function paintItems(){listWrap.textContent='';ex.forEach(function(e,i){if(!open&&i>=LIM)return;var it=el('div','sp-item');var l=el('div','sp-il');var ic=el('span','sp-cat c-'+e.c);ic.innerHTML=cico(e.c);l.appendChild(ic);var t=el('div','sp-it');t.appendChild(el('b',null,e.n||catName(e.c)));
        var w=(e.w&&e.w.length?e.w:mem);t.appendChild(el('small',null,e.p+' 付　·　'+(w.length===mem.length?'全员':w.join('、'))+' 分'));l.appendChild(t);it.appendChild(l);
        var r=el('div','sp-ir');r.appendChild(el('b',null,yen(e.a)));if(can){var bb=el('div','sp-btns');var ed=el('button','sp-mini','修改');ed.type='button';ed.onclick=function(){expenseEditor(e);};var dl=el('button','sp-mini del','删除');dl.type='button';dl.onclick=function(){delExpense(e,dl);};bb.appendChild(ed);bb.appendChild(dl);r.appendChild(bb);}it.appendChild(r);listWrap.appendChild(it);});
      if(ex.length>LIM){var mo=el('button','sp-more',open?'收起':'显示全部 '+ex.length+' 笔');mo.type='button';mo.onclick=function(){open=!open;paintItems();convIfTC(listWrap);};listWrap.appendChild(mo);}}
    paintItems();cs.appendChild(listWrap);card.appendChild(cs);
    /* 每个人今天付了多少 */
    var pp=el('details','sp-sec sp-pp');pp.appendChild(el('summary',null,'每个人今天付了多少'));
    pp.appendChild(splitTable([['','付了','该分','差额']].concat(mem.map(function(m){return [m,yen(S2.paid[m]),yen(S2.share[m]),(S2.bal[m]>=0?'+':'−')+yen(Math.abs(S2.bal[m]))];})),'',function(ri){return S2.bal[mem[ri-1]]>=0?'pos':'neg';}));
    card.appendChild(pp);
  }
  box.appendChild(card);
  /* 全程合计 */
  var all=el('details','sp-card sp-all-trip');var total=sumOf(EXPS);var su=el('summary');su.appendChild(el('span',null,'全程合计'));su.appendChild(el('b',null,yen(total)));all.appendChild(su);
  var dueDays=DAYS.filter(function(D){return dayStatus(D.d).left>0;}).map(function(D){return D.lab;});
  all.appendChild(el('p','sp-hint',EXPS.length+' 笔　约 '+myr(total)+'　·　'+(dueDays.length?'还没结清：'+dueDays.join('、'):'每一天都结清了')));
  var SA=settleList(EXPS);all.appendChild(splitTable([['','付了','该分']].concat(mem.map(function(m){return [m,yen(SA.paid[m]),yen(SA.share[m])];})),' c3'));
  if(can){var me=el('button','sp-btn ghost sp-memb','编辑成员');me.type='button';me.onclick=memberEditor;all.appendChild(me);}
  box.appendChild(all);
  /* 汇率 */
  var rt2=el('div','sp-rate');rt2.appendChild(el('span',null,'汇率：1 日元 ≈ RM'));var ri=el('input');ri.type='number';ri.step='0.001';ri.value=String(rate());ri.onchange=function(){var x=parseFloat(ri.value);if(x>0){lsSet('aot-rate',String(x));build();}};rt2.appendChild(ri);rt2.appendChild(el('small',null,'只存在这台手机，用来换算马币'));box.appendChild(rt2);
}
