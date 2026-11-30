/* ===== 地图连结与距离估计 ===== */
var GW='https://www.google.com/maps/';
function ll(p){return p.lat+','+p.lng;}
function gmode(m){return m==='walking'?'walking':(m==='transit'?'transit':'driving');}
/* 导航时显示的地名：优先日文名，其次查询字，最后用经纬度 */
function lbl(p){return p.jp?p.jp:(p.q?p.q:ll(p));}
/* A → B 路线 */
function route(a,b,mode){var u=GW+'dir/?api=1&origin='+encodeURIComponent(lbl(a))+'&destination='+encodeURIComponent(lbl(b))+'&travelmode='+gmode(mode);if(a.pid)u+='&origin_place_id='+a.pid;if(b.pid)u+='&destination_place_id='+b.pid;return u;}
/* 任意起点终点（util 站用） */
function dir(o,d,mode,wps){var u=GW+'dir/?api=1&origin='+encodeURIComponent(o)+'&destination='+encodeURIComponent(d)+'&travelmode='+gmode(mode);if(wps&&wps.length)u+='&waypoints='+encodeURIComponent(wps.join('|'));return u;}
/* 整天路线（Google 最多 9 个中途点） */
function dayRoute(pts,mode){var a=pts[0],z=pts[pts.length-1];var mid=[];pts.slice(1,-1).forEach(function(p){if(!mid.some(function(q){return q.pid===p.pid;}))mid.push(p);});mid=mid.slice(0,9);var u=GW+'dir/?api=1&origin='+encodeURIComponent(lbl(a))+'&destination='+encodeURIComponent(lbl(z))+'&travelmode='+gmode(mode);if(a.pid)u+='&origin_place_id='+a.pid;if(z.pid)u+='&destination_place_id='+z.pid;if(mid.length){u+='&waypoints='+encodeURIComponent(mid.map(lbl).join('|'));if(mid.every(function(p){return p.pid;}))u+='&waypoint_place_ids='+encodeURIComponent(mid.map(function(p){return p.pid;}).join('|'));}return u;}
/* 从目前位置导航过去 */
function go(b,mode){var u=GW+'dir/?api=1&destination='+encodeURIComponent(lbl(b))+'&travelmode='+gmode(mode);if(b.pid)u+='&destination_place_id='+b.pid;return u;}
/* 在 Google Maps 打开地点（看照片、地址） */
function place(s){if(!s.lat)return null;var u=GW+'search/?api=1&query='+encodeURIComponent(s.jp||ll(s));if(s.pid)u+='&query_place_id='+s.pid;return u;}
function waze(p){return 'https://waze.com/ul?ll='+ll(p)+'';}
function goBlock(s,mode){var w=el('div');var b=el('div','nx-b go');b.appendChild(plate(null,'pin','Google Maps',go(s,mode)));b.appendChild(plate('waze','nav','Waze',waze(s)));w.appendChild(b);return w;}

/* 直线距离（公里） */
function hav(a,b){var R=6371,r=Math.PI/180,dl=(b[0]-a[0])*r,dg=(b[1]-a[1])*r;var x=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dg/2)*Math.sin(dg/2);return 2*R*Math.asin(Math.sqrt(x));}
/* 估计实际距离与时间：直线 × 绕路系数 ÷ 速度；北纬 33.29 以南当作大山的山路 */
function est(a,b,mode){
  var km=hav(a,b);
  if(mode==='transit'){var dt=km*1.3;return {km:dt,min:Math.max(5,Math.round(dt/22*60)+8)};}
  var mountain=(a[0]<33.29||b[0]<33.29);
  if(mode==='walking'){var d=km*1.3;return {km:d,min:Math.max(1,Math.round(d/4.5*60))};}
  var dd=km*(mountain?1.55:1.35);return {km:dd,min:Math.max(2,Math.round(dd/(mountain?32:25)*60)+2)};
}
function kmTxt(k){return k<1?Math.round(k*1000/10)*10+' 米':k.toFixed(1)+' 公里';}
function short(n){return n.split('（')[0].split(' ／ ')[0];}
