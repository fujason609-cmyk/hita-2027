/* ===== 行程资料 =====
 * 改行程只需要改这个文件。
 * 每一天：d 编号、lab 标签、w 地区、theme（''=进击的巨人 / kon=轻音少女 / kyo=京都 / fuk=福冈）、
 *         title、sub、mode（walking | driving | transit）、stops。
 * 每一站：id（照片资料夹名，上线后不要改）、kind:'util' 表示不打卡的交通/取车站、
 *         jp 日文地名（导航用）、pid Google Place ID、lat/lng、t 时间、name、note、
 *         addr、tel、ginfo、off 官方页面、flag 标签、
 *         offMin + official 官方移动时间、mode / walkFromPrev 这一段的移动方式、
 *         from [lat,lng] 当天出发点、fromNote、same 与上一站同地点、taxi、ferry、
 *         q + transit（util 站用 Google Maps 查路线）。
 * 注意：改了中文文字后，繁体对照表 js/data/tc.js 可能要补词。
 */
var C='https://maps.google.com/?cid=';  // gmap 字段目前没有用到，保留作资料
var DAYS=[
 {d:'1',lab:'第1天',w:'日田',title:'市区　步行',sub:'福冈入境，从日田站出发，全程步行',mode:'walking',stops:[
  {id:'station',jp:'日田駅',addr:'日田市元町11-1',pid:'ChIJG4EC2BdqQTURjvPBA4DW9Yg',t:'中午',name:'日田站　角色立牌与兽之巨人 AR',note:'从福冈到达后第一站。站内有角色立牌，站前用官方 App 看 AR。站旁的观光案内所拿地图、开始集章。',lat:33.3170211,lng:130.9387325,off:'https://shingeki-hita.com/index.html',ginfo:'Google 评分 4.2（457 则）'},
  {id:'levi',jp:'リヴァイ兵長銅像 日田駅',addr:'日田市元町11-1（日田站南广场）',pid:'ChIJDRsM-ptrQTUR5xDEcH_01gc',t:'中午',name:'日田站南广场　利威尔兵长铜像',note:'2021 年 3 月设立，作者亲自绘制的设计。',lat:33.3168,lng:130.9383166,gmap:C+'564907631471497447',off:'https://shingeki-hita.com/spot/016.html',ginfo:'Google 评分 4.6（289 则）　24 小时'},
  {id:'cafe',jp:'進撃の日田カフェ',addr:'日田市中央1丁目1-16',pid:'ChIJn5rg0MFrQTURrjjcF3AnFSY',t:'午餐',flag:'轻食',name:'进击的日田咖啡馆',note:'只有饮料和冰淇淋，没有正餐。利威尔、艾尔文 AR，点饮料送限定杯套，二楼有小游戏。',lat:33.3185434,lng:130.9366947,gmap:C+'2744142910342314158',off:'https://shingeki-hita.com/spot/021.html',ginfo:'Google 评分 4.3（146 则）　10:00–18:00，可能只收电子支付'},
  {id:'shinko',jp:'日田玖珠地域産業振興センター',addr:'日田市三本松2丁目3-1',pid:'ChIJoTAd0DpqQTUR9SiMEWbaTxY',t:'下午',name:'日田玖珠地域产业振兴中心',note:'联名商品最齐全的地方，也有日田伴手礼。',lat:33.3216039,lng:130.930326,gmap:C+'1607743723910473973',off:'https://shingeki-hita.com/spot/019.html'},
  {id:'library',jp:'日田市立淡窓図書館',addr:'日田市上城内町1-72',pid:'ChIJucoO5h5qQTURYlDrusUfhH4',t:'下午',name:'日田市立淡窓图书馆',note:'有签名色纸。周一休。',tel:'0973-22-2497',lat:33.3237489,lng:130.9415687,off:'https://shingeki-hita.com/spot/012.html',ginfo:'Google 显示 9:00–19:00，周一休'},
  {id:'mameda',jp:'豆田町 日田',addr:'日田市豆田町',pid:'ChIJnSUPRCBqQTURsoj9e71RGFk',t:'傍晚',name:'豆田町',note:'白墙老街，作者高中时的上学路线。',lat:33.3272617,lng:130.9365976,gmap:C+'6419971143087524018',off:'https://shingeki-hita.com/spot/014.html'},
  {id:'torisen',jp:'TORISEN 若宮店 日田',addr:'日田市東町2-609-1',pid:'ChIJOyESsD9qQTURfqgCqkfmx0s',t:'晚餐',flag:'餐厅',name:'TORISEN 若宫店',note:'大分鸡肉料理，有签名和插画色纸。从豆田町走过去偏远，可以打车。',tel:'0973-22-0106',lat:33.3120283,lng:130.9368964,off:'https://shingeki-hita.com/spot/010.html',ginfo:'Google 评分 4.1（117 则）　10:00–20:00',taxi:true}
 ]},
 {d:'2',lab:'第2天',w:'日田',title:'大山町　自驾',sub:'由北往南进大山，最后到温泉',mode:'driving',stops:[
  {id:'rental',jp:'トヨタレンタカー 日田店',addr:'日田市十二町前田550-4',pid:'ChIJn3vAyTNqQTURaPgHhaSeJ80',kind:'util',t:'09:00',name:'取车　丰田租车日田店',note:'打电话请他们到酒店或日田站接你。0973-24-0117，8:00–18:00。',lat:33.322671,lng:130.9224044},
  {id:'clover',jp:'クローバー 美容室 日田市大山町',addr:'日田市大山町西大山857-3',pid:'ChIJpdUNOR5AQTUREWEbW7KzQ-E',t:'09:30',official:'官方资料：日田站开车约 16 分钟（租车店在车站附近）',offMin:16,flag:'营业中的店',name:'CLOVER 美容院',note:'作者小时候去的美容院，有签名色纸。先礼貌询问再拍照。周一、周三休。',tel:'0973-52-2232',lat:33.2608816,lng:130.9598489,off:'https://shingeki-hita.com/spot/004.html'},
  {id:'school',jp:'日田市大山振興局',addr:'日田市大山町西大山3494-1',pid:'ChIJ-Xx43DRBQTURzw7Qc7U7xwY',t:'09:50',name:'旧大山小学校（现大山振兴局）',note:'作者就读的小学旧址。',tel:'0973-52-3101',lat:33.2573936,lng:130.9645657,off:'https://shingeki-hita.com/spot/008.html'},
  {id:'kominkan',jp:'日田市大山公民館',addr:'日田市大山町西大山3600',pid:'ChIJFVQoyRlAQTURYxvumqdz4Jg',t:'10:00',name:'日田市大山公民馆',note:'作者小时候常在这片群山环绕的地方玩。周末休，所以放在周五。',tel:'0973-52-3255',lat:33.257828,lng:130.967763,off:'https://shingeki-hita.com/spot/006.html'},
  {id:'museum',jp:'進撃の巨人 in HITA ミュージアム',addr:'日田市大山町西大山4106',pid:'ChIJvY5LivlBQTURWFdwqKF6xHY',t:'10:15',name:'进击的巨人 in HITA 博物馆（本馆）',note:'原画、作者少年时期作品、可以坐的作画书桌，入口有超大型巨人雕塑。成人 500 日元，这里买两馆联票、兑换集章奖品。',lat:33.2476101,lng:130.9720758,gmap:C+'8558100026645043032',off:'https://shingeki-hita.com/spot/017.html',ginfo:'Google 评分 4.3（1,641 则）　9:30–17:00，周三休'},
  {id:'michinoeki',jp:'道の駅 水辺の郷おおやま',addr:'日田市大山町西大山4106',pid:'ChIJvY5LivlBQTURWFdwqKF6xHY',t:'11:30',name:'道之驿 水辺の郷おおやま',note:'博物馆就在里面。梅酒、梅干等大山特产和联名商品。',tel:'0973-52-3630',lat:33.2476101,lng:130.9720758,off:'https://shingeki-hita.com/spot/005.html',same:true},
  {id:'soufuren',jp:'想夫恋 大山店',addr:'日田市大山町西大山3754',pid:'ChIJlfR9KhBAQTURukn6LS_qKxg',t:'午餐',flag:'餐厅',name:'焼そばの想夫恋 大山店',note:'作者高中打工的地方，墙上有签名色纸。只开午餐，14:30 前一定要到。',tel:'0973-52-2981',lat:33.2499239,lng:130.9710807,gmap:C+'1741743169264568762',off:'https://shingeki-hita.com/spot/003.html',ginfo:'Google 评分 4.2（365 则）　11:00–14:30，周三休'},
  {id:'dam',jp:'大山ダム 日田',addr:'日田市大山町西大山（大山ダム）',pid:'ChIJq6qqqvo_QTURb2DubrC2tko',t:'13:30',name:'大山水坝　三人少年期铜像',note:'以水坝为城墙，重现第一话仰望巨墙的场景。用官方 App 能看到巨人 AR 站在水坝后面。',lat:33.2430332,lng:130.9563371,gmap:C+'5383691273459621999',off:'https://shingeki-hita.com/spot/001.html',ginfo:'Google 评分 4.3（216 则）　24 小时'},
  {id:'tree',jp:'田来原美しい森づくり公園',addr:'日田市大山町西大山1595-6',pid:'ChIJJ46yhRUVQTURQGqRv82FDow',t:'14:30',name:'那山丘上的树',note:'田来原美しい森づくり公園。山路窄，慢慢开。黄昏很漂亮，但梅酒蔵 17:00 关门，所以这里不要待太晚。',lat:33.2353987,lng:130.936573,gmap:C+'10092150933712628288',off:'https://shingeki-hita.com/spot/023.html',ginfo:'Google 评分 4.2（88 则）'},
  {id:'umehibiki',jp:'奥日田温泉うめひびき',addr:'日田市大山町西大山4587',pid:'ChIJc0shDHRAQTURaWhxgCY1_bY',t:'16:00',name:'奥日田温泉うめひびき ／ 梅酒蔵おおやま',note:'先逛梅酒蔵（9:00–17:00），再泡温泉。今晚可以直接住这里。',tel:'0973-52-3700',lat:33.2406418,lng:130.9830145,gmap:C+'13185753723490625641',off:'https://shingeki-hita.com/spot/007.html',ginfo:'Google 评分 4.3（826 则）'}
 ]},
 {d:'3',lab:'第3天',w:'日田',title:'ANNEX 与豆田一带',sub:'从大山开回市区，沿路完成，傍晚还车',mode:'driving',stops:[
  {id:'annex',jp:'進撃の巨人 in HITA ミュージアム ANNEX',addr:'日田市高瀬（サッポロビール九州日田工場内）',pid:'ChIJ_19PrkNrQTURBMZvxYb7lcQ',t:'10:00',from:[33.2406418,130.9830145],fromNote:'从うめひびき出发；如果住市区，从酒店开过去约 10 分钟',name:'博物馆 ANNEX',note:'札幌啤酒九州日田工厂园区内。三面屏幕沉浸式漫画、86 页附作者评论的原稿，入场可抽角色卡。联票隔天有效。',lat:33.2986117,lng:130.9435722,gmap:C+'14165504759220389380',off:'https://shingeki-hita.com/spot/022.html',ginfo:'Google 评分 4.5（572 则）　10:00–19:00'},
  {id:'takamura',jp:'うどん たかむら 日田',addr:'日田市丸山2丁目2-13',pid:'ChIJwYf8bh5pQTURFWiRWS4thCY',t:'午餐',flag:'餐厅',name:'うどん たかむら',note:'招牌「进击的奶油芝士」乌冬，店里有巨人主题的座位。周一休。',tel:'0973-22-2316',lat:33.3334684,lng:130.9359146,off:null,ginfo:'Google 评分 4.4（235 则）　11:00–15:00，周一休'},
  {id:'slow',jp:'SLOWcafe 日田',addr:'日田市丸山2丁目1-26',pid:'ChIJvTM8aotpQTURULmUUVepr28',t:'饭后',flag:'餐厅',name:'SLOWcafe',note:'有联名菜单「让的 Om-Om」，出示官方 App 的集章优惠券送一杯饮料。和たかむら很近，一家吃正餐、一家喝饮料。周一休。',tel:'0973-28-8322',lat:33.3325311,lng:130.9371401,walkFromPrev:true,off:'https://shingeki-hita.com/spot/011.html',ginfo:'Google 评分 4.4（149 则）　11:00–16:30，周一休'},
  {id:'rinko',jp:'日田林工高校',addr:'日田市吹上町30',pid:'ChIJT8ZKIoppQTURBE-A7URaZDQ',t:'下午',name:'日田林工高中（校外）',note:'作者的高中，当年从大山町骑小摩托上学。周六没上课，只在校门外看，不要进入校园。',lat:33.3314442,lng:130.9339416,off:'https://shingeki-hita.com/spot/013.html',walkFromPrev:true},
  {id:'link',jp:'Link 美容室 日田',addr:'日田市中央2丁目2-16',pid:'ChIJhd6sdjxqQTURufFEsyJ4clU',t:'下午',flag:'营业中的店',name:'Link 美容院',note:'当年替作者剪发的美容师在这里，店里有作者寄来的贺年卡。先礼貌询问。周一休。',tel:'0973-28-6100',lat:33.317613,lng:130.933753,off:'https://shingeki-hita.com/spot/009.html',ginfo:'Google 评分 4.7（61 则）'},
  {id:'return',jp:'トヨタレンタカー 日田店',addr:'日田市十二町前田550-4',pid:'ChIJn3vAyTNqQTURaPgHhaSeJ80',kind:'util',t:'傍晚',name:'还车　丰田租车日田店',note:'还车前加满油，请他们送你回日田站或酒店。',lat:33.322671,lng:130.9224044}
 ]},
 {d:'4',lab:'第4天',w:'移动',title:'日田 → 京都',sub:'JR 到博多，再坐新干线到京都',mode:'transit',stops:[
  {id:'tokyoto',kind:'util',t:'上午',name:'日田 → 博多 → 京都',note:'JR 久大本线到博多约 1.5 小时，新干线到京都约 2 小时 40 分钟。中午前出发，下午就能到京都放行李。',q:'京都駅',from:[33.3170211,130.9387325],transit:true}
 ]},
 {d:'5',lab:'第5天',w:'京都',theme:'kon',title:'京阿尼 ＋ 轻音少女圣地',sub:'一早京阿尼外拍，上午去学校，下午沿叡山电车往北走',mode:'transit',stops:[
  {id:'kyotost',kind:'util',jp:'京都駅',pid:'ChIJ7wKLka4IAWARCByidG5EGrY',t:'07:00',name:'京都站出发',note:'先坐 JR 奈良线到木幡拍京阿尼外观（约 20 分钟），再回京都站坐 JR 新快速到彦根、转近江铁道去豊郷。近江铁道班次不多，出发前先查好时刻表。',lat:34.985849,lng:135.7587667},
  {id:'kyoanihq',jp:'京都アニメーション 本社',addr:'京都府宇治市木幡大瀬戸32',pid:'ChIJ_ZOeJKwIAWARnw3mTj4EoWI',t:'07:20',flag:'只拍外观',name:'京都动画 本社　外观打卡',note:'JR 木幡站西口出来就是。这里是办公楼，不对外开放：请在马路边安静拍外观，不要进入建筑范围、不要拍员工，也不要停留太久。早上 7 点多正是员工上班时间，别挡到门口和人行道，更不要拍到进出的人。伏见区的第 1 スタジオ旧址京阿尼请大家不要前往，请勿顺路过去。',lat:34.9247558,lng:135.798616,mode:'transit',offMin:20,official:'JR 奈良线 京都→木幡，约 20 分钟',ginfo:'Google 评分 4.8（386 则）'},
  {id:'kyoani5',jp:'京都アニメーション 第5スタジオ',addr:'京都府宇治市木幡東中13',pid:'ChIJRes1l9cRAWARDpM9jDMMXUM',t:'07:30',flag:'只拍外观',name:'京都动画 第5スタジオ　2017 年的新楼',note:'2017 年落成的自社新楼，招牌写着「第5スタジオ」。一楼原本是直营店「京アニ&Doショップ！」，2022 年已关店，现在是办公室。一样只在外面安静拍照。',lat:34.9255407,lng:135.7986024,mode:'walking',ginfo:'Google 评分 4.6（21 则）'},
  {id:'toyosato',jp:'豊郷小学校旧校舎群',addr:'滋賀県犬上郡豊郷町石畑518',pid:'ChIJ837RttzVA2ARkMNnRNngMYM',t:'10:00',name:'豊郷小学校旧校舎群　樱丘高中原型',note:'轻音少女里樱丘高中的原型，免费参观。轻音部的社团教室重现了动画里的茶具和摆设，楼梯扶手上还有兔子和乌龟的铜像。从豊郷站走路约 10 分钟。',tel:'0749-35-3737',lat:35.2033297,lng:136.2327954,mode:'transit',offMin:110,official:'JR 回京都站，再坐新快速到彦根、转近江铁道，约 1 小时 50 分钟（含转车等车）',off:'https://toyosato-kanko.jp/spot/toyosatoelementaryschool/',ginfo:'Google 评分 4.5（1,847 则）　10:00–17:00，周一休'},
  {id:'jeugia',jp:'JEUGIA 三条本店',addr:'京都市中京区三条通寺町東入石橋町11 B1',pid:'ChIJGy-LtJMIAWAR7SfGlEhU9_0',t:'14:00',name:'JEUGIA 三条本店 Stage　唯买吉他的乐器店',note:'第 2 话里唯和吉他「ギー太」相遇的乐器店，在地下一楼。从豊郷回京都后，在京都市役所前站下车走路约 5 分钟。周四休。从这里坐京阪三条站到出町柳。',tel:'075-254-3700',lat:35.008598,lng:135.7676941,mode:'transit',offMin:90,official:'近江铁道＋JR＋地铁，约 1 小时 30 分钟（含午餐另计）',ginfo:'Google 评分 4.0（429 则）　周四休'},
  {id:'kamodelta',jp:'鴨川デルタ',addr:'京都市左京区下鴨宮河町',pid:'ChIJYfiJTR0JAWAR6aLRNJZqn-k',t:'15:15',name:'鸭川三角洲　出町的跳石',note:'鸭川和高野川的汇流点，第 1 季片头有出现。坐京阪到出町柳站，走路几分钟就到，跳石可以直接踩过河。',lat:35.0298585,lng:135.7717641,mode:'transit',offMin:20,official:'京阪 三条→出町柳，约 20 分钟',ginfo:'Google 评分 4.6（970 则）　24 小时'},
  {id:'masugata',jp:'出町桝形商店街',addr:'京都市上京区今出川通河原町西入',pid:'ChIJsd3KbWgIAWARZ-2ZrAS_p-E',t:'15:35',flag:'玉子市场',name:'出町桝形商店街　兔山商店街原型',note:'京阿尼《玉子市场》里兔山商店街的原型，从鸭川三角洲走过出町桥就到。有顶的短商店街，里面有年糕店、旧书店和小电影院，大部分店晚餐后就关门。逛完走回出町柳站坐叡山电车。',lat:35.0303692,lng:135.7689241,mode:'walking',ginfo:'Google 评分 4.2（947 则）'},
  {id:'kua',jp:'京都芸術大学',addr:'京都市左京区北白川瓜生山2-116',pid:'ChIJJfF1jawJAWARfCDJw4xhtPw',t:'16:05',name:'京都芸术大学前的大阶梯',note:'片头里四个人跳起来的那段大阶梯，是粉丝拍照的经典点。从出町柳坐叡山电车到茶山站，再走路约 10 分钟。这里是学校，拍照时注意不要妨碍学生。',lat:35.0370489,lng:135.792983,mode:'transit',offMin:25,official:'走回出町柳站，坐叡山电车到茶山，再步行，约 25 分钟'},
  {id:'mcd',jp:'マクドナルド 北白川店',addr:'京都市左京区一乗寺中ノ田町73',pid:'ChIJM3vqHbMJAWARRMDlZfG2uUc',t:'16:30',flag:'可选',name:'マクドナルド北白川店',note:'唯入部前，四个人在这家麦当劳擦肩而过。沿白川通往北走就到，可以在这里休息一下。',lat:35.0419259,lng:135.7916011,mode:'walking',ginfo:'Google 评分 3.4（1,081 则）　24 小时'},
  {id:'shugakuin',jp:'修学院駅',addr:'京都市左京区山端壱町田町',pid:'ChIJveHUKcsJAWARrVqi3hm_MUo',t:'16:50',name:'叡山电车 修学院站　唯的通学车站',note:'唯通学用的车站原型，片头里的车站和平交道都在这里。无人车站，坐叡山电车的话是下车时在车上付钱。',lat:35.0502851,lng:135.7903833,mode:'walking'},
  {id:'matsugasaki',jp:'松ヶ崎橋',addr:'京都市左京区松ヶ崎',pid:'ChIJu_EXYjMIAWARKzcCmVBoTe0',t:'17:00',name:'松ヶ崎桥　片头的那座桥',note:'第 1 季片头里成员走过的桥，跨过高野川。11 月下旬京都约 5 点前天黑，排在最后刚好拍黄昏。',lat:35.0516393,lng:135.7886118,mode:'walking'},
  {id:'retro',jp:'レトロビーバー',addr:'京都市左京区松ヶ崎河原田町8-6',pid:'ChIJK8OicDMIAWAR1C2c7FnJ-lU',t:'17:10',flag:'营业中的店',name:'レトロビーバー　片头背景的咖啡馆',note:'片头里律和唯那几个镜头背景的咖啡馆，门口的展示柜里还放着轻音少女的文件夹。现在是现场音乐空间兼咖啡馆，营业到 18:00，周三休。',tel:'075-712-0357',lat:35.0518904,lng:135.788039,mode:'walking',ginfo:'Google 评分 4.1（17 则）　13:00–18:00，周三休'}
 ]},
 {d:'6',lab:'第6天',w:'京都',theme:'kyo',title:'伏见稻荷',sub:'千本鸟居，和服待定；下午自由',mode:'transit',stops:[
  {id:'kimono',kind:'util',t:'待定',name:'和服租借（待定）',note:'还没决定要不要穿和服。要的话 08:30 到伏见稻荷站附近的店换装，男女都要服装、化妆和发型，订的时候确认方案里三样都有（有些店不做男生发型）。',q:'伏見稲荷駅',from:[34.985849,135.7587667],transit:true},
  {id:'fushimi',jp:'伏見稲荷大社',addr:'京都市伏見区深草藪之内町68',pid:'ChIJIW0uPRUPAWAR6eI6dRzKGns',t:'09:30',name:'伏见稻荷大社　千本鸟居',note:'本殿 → 千本鸟居 → 奥社奉拜所，体力够再往上走到四ツ辻看京都市景，来回约 1.5～2 小时。千本鸟居中午前后人非常多，越早到越好拍。24 小时开放，免费参拜。',tel:'075-641-7331',lat:34.9676945,lng:135.7791876,ginfo:'Google 评分 4.6（92,112 则）　24 小时'}
 ]},
 {d:'7',lab:'第7天',w:'京都',theme:'kyo',title:'京都自由行',sub:'红叶、寺庙，或奈良、大阪一日游（待排）',mode:'transit',stops:[
  {id:'kyotofree7',kind:'util',t:'待定',name:'京都自由行',note:'确定日期和住宿后再排。南禅寺水路阁、金阁寺、北野天满宫、嵐山这些地方也出现在轻音少女里，可以顺路去。',q:'京都駅',from:[34.985849,135.7587667],transit:true}
 ]},
 {d:'8',lab:'第8天',w:'京都',theme:'kyo',title:'京都自由行',sub:'红叶、寺庙，或奈良、大阪一日游（待排）',mode:'transit',stops:[
  {id:'kyotofree8',kind:'util',t:'待定',name:'京都自由行',note:'确定日期和住宿后再排。南禅寺水路阁、金阁寺、北野天满宫、嵐山这些地方也出现在轻音少女里，可以顺路去。',q:'京都駅',from:[34.985849,135.7587667],transit:true}
 ]},
 {d:'9',lab:'第9天',w:'京都',theme:'kyo',title:'京都自由行',sub:'红叶、寺庙，或奈良、大阪一日游（待排）',mode:'transit',stops:[
  {id:'kyotofree9',kind:'util',t:'待定',name:'京都自由行',note:'确定日期和住宿后再排。南禅寺水路阁、金阁寺、北野天满宫、嵐山这些地方也出现在轻音少女里，可以顺路去。',q:'京都駅',from:[34.985849,135.7587667],transit:true}
 ]},
 {d:'10',lab:'第10天',w:'福冈',theme:'fuk',title:'京都 → 福冈',sub:'早上坐新干线回福冈，下午开始玩',mode:'transit',stops:[
  {id:'tofuk',kind:'util',t:'上午',name:'京都 → 博多',note:'新干线京都到博多约 2 小时 40 分钟。行李可以先寄放在博多的酒店，下午开始在福冈玩（行程待排）。',q:'博多駅',from:[34.985849,135.7587667],transit:true}
 ]},
 {d:'11',lab:'第11天',w:'回国',theme:'fuk',title:'猫岛相岛 → 回国',sub:'早上坐渡船去猫岛，下午回博多，之后从福冈机场回国',mode:'transit',stops:[
  {id:'toshingu',kind:'util',t:'早上',name:'博多 → 新宮渡船待合所',note:'坐 JR 鹿儿岛本线到「福工大前」站，转社区小巴（2 号线）到新宫渔港；或坐到新宫一带的车站后走路约 20 分钟。渡船班次不多，遇到大风大浪会停航，出发前一定先查好当天的时刻表。',q:'新宮漁港 相島渡船 新宮待合所',from:[33.5897,130.4207],transit:true},
  {id:'shinguport',jp:'相島渡船 新宮待合所',addr:'福岡県糟屋郡新宮町湊437-2',pid:'ChIJm6P0dAeJQTURU_gA5i9Yefo',t:'09:00',name:'新宫渔港　相岛渡船待合所',note:'町营渡船「しんぐう」在这里上船，约 20 分钟到相岛，大人单程 480 日元。待合所里有洗手间和自动贩卖机，门口就是巴士站。',tel:'092-962-0482',lat:33.7178711,lng:130.4238084,mode:'transit',offMin:60,official:'JR 到福工大前，再坐社区小巴，约 1 小时',ginfo:'Google 评分 4.1（286 则）'},
  {id:'ainoshima',jp:'島の駅あいのしま',addr:'福岡県糟屋郡新宮町相島1382',pid:'ChIJ5QKM7kOKQTUR7caEmrjMWcE',t:'09:30',name:'相岛　福冈的猫岛',note:'新宫渔港坐渡船 20 分钟就到，岛上住着一两百只自由自在的猫，被 CNN 选为世界六大猫咪景点之一。码头旁的「岛の駅あいのしま」有观光案内、租脚踏车和食堂，可以吃新鲜生鱼片定食。岛上没有便利店，大部分店 17 点就关，记得算好回程船班。看猫时不要追、不要抱，喂食规定以岛上最新公告为准。',tel:'092-692-8223',lat:33.7572447,lng:130.3641621,mode:'transit',ferry:true,offMin:20,official:'町营渡船しんぐう，约 20 分钟，大人单程 480 日元',ginfo:'Google 评分 4.4（26 则）'},
  {id:'fukfree',kind:'util',t:'下午',name:'回博多 · 福冈自由行',note:'从相岛坐渡船回新宫渔港，再坐车回博多。剩下的时间行程待排。福冈机场离博多站只要地铁 5 分钟，玩到傍晚再去机场也来得及。',q:'博多駅',from:[33.5897,130.4207],transit:true},
  {id:'tofukair',kind:'util',t:'出发',name:'博多 → 福冈机场',note:'地铁空港线博多站到福冈机场约 5 分钟，国际线航厦要再坐接驳巴士约 15 分钟。建议起飞前 2.5 小时到机场。',q:'福岡空港 国際線ターミナル',from:[33.5897,130.4207],transit:true}
 ]}
];

/* 需要打卡的地点（不含 util 站） */
var SPOTS=[];DAYS.forEach(function(d){d.stops.forEach(function(s){if(s.kind!=='util')SPOTS.push(s);});});
