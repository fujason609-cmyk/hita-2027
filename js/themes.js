/* ===== 每天的主题 =====
 * ''  进击的巨人（日田）· kon 轻音少女 · kyo 京都 · fuk 福冈
 * DAYS[].theme 决定那一天的样式；同一套 UI 文案按主题换说法（TH）。
 */
var FK={file:'No.',done:'已打卡',undone:'未打卡',stamp:'福冈到访',stc:' fkst',vlab:'笑脸评价',vsub:'绿色喜欢 · 红色不喜欢',unit:'福冈旅の栞',lbload:'晒太阳中…',cnt:'福冈散步 ',sty:'福冈旅の栞',ask:'开心吗？',sunit:'福冈旅の栞　评价',seal:'福',sp:'福冈旅の栞　开销',day:'本日开销',done2:'本日开销 · 结清'};
var TH={
  '':{file:'档案 ',done:'已调查',undone:'未调查',stamp:'已调查',stc:'',vlab:'信号弹',vsub:'调查员评价',unit:'调查记录',lbload:'冲洗照片中…',cnt:'调查进度 ',sty:'调查记录',ask:'你觉得这个地方怎么样？',sunit:'调查报告　评价',seal:'评'},
  kon:{file:'部活笔记 ',done:'已打卡 ♪',undone:'未打卡',stamp:'部活完成 ♪',stc:' kst',vlab:'音符评价',vsub:'社团成员评价',unit:'部活笔记',lbload:'调音中…',cnt:'轻音部 ♪ ',sty:'社团纪录',ask:'这个地方好玩吗？',sunit:'社团笔记　评价',seal:'♪'},
  kyo:{file:'旅帖 ',done:'已参拜',undone:'未参拜',stamp:'参拜完成',stc:' kyst',vlab:'红叶评价',vsub:'青枫喜欢 · 红叶不喜欢',unit:'京都旅帖',lbload:'研墨中…',cnt:'京都巡礼 ',sty:'京都旅帖',ask:'这里值得再来吗？',sunit:'京都旅帖　评价',seal:'京'},
  fuk:FK
};
/* 分账对话框的小标题 */
var SPUNIT={'':'旅费分账',kon:'部活笔记　社费',kyo:'京都旅帖　旅费',fuk:FK.sp};
/* 纪念册每个主题的颜色 */
var MMC={'':{c:'#3E5C3A',t:'#F1E6C8',k:'#B48A3A',nm:'壁外调查'},kon:{c:'#F27FA5',t:'#fff',k:'#FFD66B',nm:'放课后'},kyo:{c:'#2E4A7D',t:'#fff',k:'#C8402B',nm:'京都巡礼'},fuk:{c:'#6FB3E0',t:'#fff',k:'#F4A7B9',nm:'福冈散步'}};

/* 地点 id → 所在那天的主题 / 地点资料（第一次出现的为准） */
var THEME_OF={},SPOT_BY_ID={};
DAYS.forEach(function(D){D.stops.forEach(function(s){if(!Object.prototype.hasOwnProperty.call(THEME_OF,s.id))THEME_OF[s.id]=D.theme||'';});});
SPOTS.forEach(function(s){if(!SPOT_BY_ID[s.id])SPOT_BY_ID[s.id]=s;});
function themeOf(id){return Object.prototype.hasOwnProperty.call(THEME_OF,id)?THEME_OF[id]:'';}
function spotById(id){return SPOT_BY_ID[id];}
function TT(id){return TH[themeOf(id)]||TH[''];}
function dayOf(d){for(var i=0;i<DAYS.length;i++)if(DAYS[i].d===d)return DAYS[i];return null;}
