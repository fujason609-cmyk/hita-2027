# 旅の栞 2027（日田 · 京都 · 福冈）

三人旅行用的单页网站，放在 GitHub Pages。**GitHub repo 本身就是共享数据库**：照片、评价、分账都以文件形式存在 repo 里，资料编码在文件路径中。领域知识、资料格式和已知限制见 [KNOWLEDGE.md](KNOWLEDGE.md)。

## 铁则
- 纯重构（整理结构、优化程式）时，画面、文字、互动要保持一样；其他时候按用户的要求改 UI 和功能。
- **没有建置流程**：没有 npm、bundler 或 TypeScript。浏览器直接载入原始档。用户是在 GitHub 网页上「Add files via upload」上传文件的。
- 页面文字一律用**简体中文**；繁体靠 [js/data/tc.js](js/data/tc.js) 对照表在执行时转换。新增或修改中文文字后，要确认繁体模式下显示正确，不对就在 tc.js 补字或补词（`p` 是词组，优先比对）。
- 不要把 GitHub 金钥写进任何文件；金钥只存在使用者手机的 localStorage（`gh-token`）。
- 用户要求之前不要 commit / push。

## 结构
```
index.html        <head> + 样式表 + <template id="shell">（页面外壳）+ 按顺序的 <script>
css/*.css         13 个样式表，按 index.html 的顺序载入；后面的会覆盖前面的（很多是叠加修补），不要调换顺序
js/data/tc.js     简 → 繁对照表
js/data/trip.js   DAYS 行程（改行程只改这里）、SPOTS
js/data/icons.js  SVG 图示字串（ICN、KICN/FKI/KYI 主题贴纸、CATI 分账类别）
js/core.js        el/lnk、localStorage 包装、base64、日期、钱、msg/saving
js/i18n.js        简繁切换（tcv、convNode、applyLang、convIfTC）
js/themes.js      主题文案 TH、MMC、SPUNIT、themeOf/spotById/TT/dayOf
js/github.js      GitHub 读写（ghFetch 排队重试、ghPut/ghDel）、解析目录、REMOTE/VOTES/EXPS/MEMS/PAIDS、S(id)
js/maps.js        Google Maps / Waze 连结、距离时间估计
js/votes.js       评价
js/itinerary.js   每天区块、地点卡、路段、renderDays、paintCount
js/photos.js      上传、照片浏览器 openLB、全部照片 openGallery
js/split.js       分账（计算、写入、对话框、renderSplit）
js/memoir.js      纪念册与翻页
js/share.js       IG 分享图（canvas）
js/ui.js          build()、spy（捲动切换主题）、出场动画、首页、装饰图、照片管理、名字登记
js/main.js        启动顺序（唯一在载入时执行动作的地方，fx.js 除外）
js/fx.js          纯视觉动态效果
sw.js             离线缓存（先网络后缓存）
```

### JS 约定
- 全部是**普通 `<script>`（不是 ES module）**，顶层 `var`/`function` 是全站共用的全域名称。不要改成 module：载入时机会变，显示也会跟着变。
- 除了 `main.js` 和 `fx.js`，其他文件载入时**只定义、不执行**，所以文件之间可以互相呼叫。新文件要加进 `index.html` 的 script 顺序和 `sw.js` 的清单。
- 不要和 `window` 内建属性撞名（`top`、`name`、`status`、`open`、`close`、`print`、`find`、`stop`、`CSS` 等），也不要在两个文件里宣告同一个顶层名称。
- 风格沿用 ES5（`var`、`function`、字串串接），和原有程式一致。
- 画面有变动就呼叫 `build()`（重画行程和分账，并更新捲动状态与动画），不要只呼叫 `renderDays()`。
- 新开的对话框在 `appendChild` 之后呼叫 `convIfTC(node)`。
- 写入 GitHub 一律用 `ghPut` / `ghDel`（会排队、遇到 409/422/5xx 自动重试），写完 `loadRemote(true).then(build)`。

### 新增或改名文件时
1. 更新 `index.html` 里的 `<link>` / `<script>`（顺序有关系）。
2. 更新 `sw.js` 的 `CSS` / `JS` 清单，并把 `const C='hita-vNNN'` 的版本号加一。
3. 更新 `README.txt` 的上传说明（如果要上传的东西变了）。

## 本地测试
需要用 http 服务器打开（`file://` 下 service worker 和 fetch 都不能用）：
```
npx http-server -p 8080 -c-1
```
没有金钥时只能看；读取 GitHub 目录不需要金钥，但每个 IP 每小时只有 60 次。改完要检查：
- 四个主题：第 1–3 天（进击的巨人）、第 5 天（轻音少女）、第 6–9 天（京都）、第 10–11 天（福冈），捲动时状态列和主题会切换
- 繁体模式（右上角「繁」）
- 手机宽度（≤560px）和桌面宽度（纪念册 ≥1000px 是两页对开）
- 系统「减少动态效果」
- 有金钥的状态（上传、删除、评价、记账按钮才会出现）

注意：本地打开读的是线上真实资料；在本地贴上金钥后，上传、评价、记账会真的写进线上 repo。

### 自动对比测试（tests/）
用 Playwright 加上假的 GitHub 后端（不会碰线上 repo），操作 100 多个画面状态，把「git 里的版本」和「目前资料夹的版本」逐一比较 DOM、计算样式、截图、分享图内容，以及送往 GitHub 的写入请求。
```
cd tests
npm install          # 第一次；如果提示缺浏览器，再执行 npx playwright install chromium
npm test             # 和 HEAD 比，一致时约 10 分钟；有差异时会重跑确认，最多约 20 分钟
npm test -- <commit> # 和指定版本比
npm test -- --skip-base   # 沿用上次的基准结果，只重跑目前版本
npm run shots        # 只跑目前版本，截图在 tests/.out/current/shots/
```
结果在 `tests/.out/report.html`，有差异的画面会左右并排。
- **纯重构**：应该「完全一致」。
- **改 UI**：会出现差异，看报告确认只有预期的地方变了。
- 动画和图片载入的时机会让个别画面偶尔不同，所以有差异时 `compare.js` 会自动把目前版本和基准版本各再跑一次，每次都不同的才报告。写入请求、分享图、JS 错误这三项没有时机误差，出现就是真的不同。
- 改了操作流程（class 名称、按钮位置）时，`tests/run.js` 里的选择器可能也要跟着改；新功能可以在 run.js 加步骤。
- `tests/` 只在本机用，不需要上传到 GitHub。
