// 用法：node run.js <网站资料夹> <输出资料夹>
// 用假的 GitHub 后端（不会碰线上 repo）+ 固定的随机数载入网站，操作一连串画面状态，
// 记录每个状态的 DOM / 计算样式 / 截图，以及分享图的内容和送往 GitHub 的写入请求。
// 一般不直接执行，用 compare.js（npm test）或 npm run shots。
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { chromium } = require('playwright');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..')), OUT = path.resolve(process.argv[3] || path.join(__dirname, '.out', 'current'));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'shots'), { recursive: true });
/* 所有「照片」都用 fixtures 里这几张小图代替 */
const IMGS = fs.readdirSync(path.join(__dirname, 'fixtures')).filter(f => /\.jpg$/.test(f)).sort().map(f => path.join(__dirname, 'fixtures', f));
const h = s => crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
const b64u = s => Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// ---------- fixture tree ----------
const tree = [];
const blob = p => tree.push({ path: p, type: 'blob', sha: h(p) });
function photos(id, kind, n, who) { for (let i = 0; i < n; i++) blob(`photos/${id}/${kind}/2027111${i % 9}T0${i % 9}3000Z-${i}abcd__${b64u(who[i % who.length])}.jpg`); }
photos('station', 'shots', 6, ['Jason', 'Teddy']); photos('station', 'refs', 8, ['Max']);
photos('levi', 'shots', 1, ['Max']); photos('dam', 'shots', 3, ['Teddy']);
photos('toyosato', 'shots', 4, ['Jason']); photos('toyosato', 'refs', 2, ['Jason']);
photos('jeugia', 'shots', 2, ['Max']); photos('kua', 'refs', 1, ['Teddy']);
photos('fushimi', 'shots', 5, ['Teddy', 'Max']); photos('fushimi', 'refs', 3, ['Max']);
photos('ainoshima', 'shots', 7, ['Jason']); photos('shinguport', 'refs', 2, ['Jason']);
const vote = (id, dev, who, v) => blob(`votes/${id}/${dev}__${b64u(who)}__${v}.txt`);
vote('station', 'mydev', 'Jason', 'L'); vote('station', 'dev2', 'Teddy', 'D');
vote('fushimi', 'dev2', 'Teddy', 'L'); vote('fushimi', 'dev3', 'Max', 'L'); vote('fushimi', 'dev4', '', 'L');
vote('toyosato', 'dev3', 'Max', 'L'); vote('ainoshima', 'dev2', 'Teddy', 'D');
blob(`expenses/_members_20271101T000000Z__${b64u(JSON.stringify(['Jason', 'Teddy', 'Max']))}.m`);
const exp = (t, o) => blob(`expenses/${t}-ab${t.slice(-3, -1)}__${b64u(JSON.stringify(o))}.e`);
exp('20271110T010000Z', { a: 3000, c: 'food', p: 'Jason', w: ['Jason', 'Teddy', 'Max'], n: '', dy: '1', by: 'Jason' });
exp('20271110T020000Z', { a: 1000, c: 'toll', p: 'Max', w: ['Jason', 'Teddy', 'Max'], n: '高速', dy: '1', by: 'Max' });
exp('20271110T030000Z', { a: 700, c: 'shop', p: 'Teddy', w: ['Teddy', 'Max'], n: '', dy: '1', by: 'Teddy' });
exp('20271110T040000Z', { a: 500, c: 'gas', p: 'Teddy', w: ['Jason', 'Teddy', 'Max'], n: '', dy: '1', by: 'Teddy' });
exp('20271110T050000Z', { a: 450, c: 'ticket', p: 'Max', w: ['Jason', 'Teddy', 'Max'], n: '', dy: '1', by: 'Teddy' });
exp('20271112T010000Z', { a: 2400, c: 'train', p: 'Max', w: ['Jason', 'Teddy', 'Max'], n: '', dy: '5', by: 'Max' });
exp('20271113T010000Z', { a: 900, c: 'food', p: 'Jason', w: ['Jason', 'Teddy', 'Max'], n: '团子', dy: '6', by: 'Jason' });
exp('20271113T020000Z', { a: 300, c: 'other', p: 'Teddy', w: ['Jason', 'Teddy', 'Max'], n: '', dy: '6', by: 'Jason' });
exp('20271113T030000Z', { a: 1500, c: 'hotel', p: 'Teddy', w: ['Jason', 'Teddy', 'Max'], n: '', dy: '', by: 'Jason' });
blob(`expenses/_paid_6__${b64u(JSON.stringify({ f: 'Max', t: 'Jason', v: 400, by: 'Max' }))}.p`);
blob(`expenses/_paid_5__${b64u(JSON.stringify({ f: 'Jason', t: 'Max', v: 1, by: 'Max' }))}.p`);
blob('README.txt'); blob('deco/breach.png');

// ---------- static server ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.md': 'text/markdown', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = path.join(ROOT, u === '/' ? 'index.html' : u); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });

const INIT = `(()=>{let s=12345;Math.random=function(){s=(s*1103515245+12345)%2147483648;return s/2147483648;};
const RD=Date,base=RD.UTC(2027,10,15,3,0,0),t0=RD.now();
class FD extends RD{constructor(...a){if(a.length)super(...a);else super(base+(RD.now()-t0));}static now(){return base+(RD.now()-t0);}}
window.Date=FD;
/* 延迟载入的图片何时载入由浏览器决定，每次不同；测试时全部立即载入 */
Object.defineProperty(HTMLImageElement.prototype,'loading',{configurable:true,get(){return 'eager';},set(){}});})();`;

const results = { snaps: [], writes: [], posters: [], errors: [] };
/* Watchdog: a hung browser must not block forever */
setTimeout(() => { console.error('Timed out after 15 minutes; last completed step: ' + ((results.snaps[results.snaps.length - 1] || {}).name || 'none')); process.exit(2); }, 15 * 60000).unref();
async function main() {
  await new Promise(r => srv.listen(0, r)); const PORT = srv.address().port; const ORIGIN = `http://127.0.0.1:${PORT}`;
  const browser = await chromium.launch();
  async function ctxFor(opts, ls) {
    const ctx = await browser.newContext({ serviceWorkers: 'block', timezoneId: 'Asia/Tokyo', locale: 'zh-CN', ...opts });
    await ctx.addInitScript(INIT);
    await ctx.addInitScript(`(()=>{const L=${JSON.stringify(ls)};if(location.origin==='${ORIGIN}'&&!sessionStorage.getItem('_seed')){sessionStorage.setItem('_seed','1');for(const k in L)localStorage.setItem(k,L[k]);}})();`);
    await ctx.route('**/*', async route => {
      const req = route.request(), u = new URL(req.url());
      if (u.origin === ORIGIN) return route.continue();
      if (u.hostname === 'api.github.com') {
        const m = req.method();
        if (m === 'PUT' || m === 'DELETE') { let body = req.postData() || ''; try { const j = JSON.parse(body); if (j.content && j.content.length > 200) j.content = 'len:' + j.content.length + ':' + h(j.content); body = JSON.stringify(j); } catch (e) { } results.writes.push({ m, p: u.pathname.replace(/\d{8}T\d{6}Z/g,'TS').replace(/\.[a-z0-9]{8}(?=__|\.txt$)/,'.REV'), body }); return route.fulfill({ status: m === 'PUT' ? 201 : 200, contentType: 'application/json', body: '{}', headers: { 'Access-Control-Allow-Origin': '*' } }); }
        if (/\/git\/trees\//.test(u.pathname)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ tree }), headers: { 'Access-Control-Allow-Origin': '*' } });
        if (/^\/repos\/[^/]+\/[^/]+$/.test(u.pathname)) return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ permissions: { push: true } }), headers: { 'Access-Control-Allow-Origin': '*' } });
        return route.fulfill({ status: 404, body: '' });
      }
      if (u.hostname === 'raw.githubusercontent.com') {
        if (/\/deco\//.test(u.pathname)) { if (/breach\.png$/.test(u.pathname)) return route.fulfill({ status: 200, contentType: 'image/png', body: fs.readFileSync(path.join(ROOT, 'deco', 'breach.png')), headers: { 'Access-Control-Allow-Origin': '*' } }); return route.fulfill({ status: 404, body: '' }); }
        const idx = parseInt(h(u.pathname.split('/').slice(4).join('/')), 16) % IMGS.length  /* ignore the branch name */;
        return route.fulfill({ status: 200, contentType: 'image/jpeg', body: fs.readFileSync(IMGS[idx]), headers: { 'Access-Control-Allow-Origin': '*' } });
      }
      return route.abort();
    });
    return ctx;
  }
  const SNAPJS = (withStyle) => `(()=>{
    function ser(n){if(n.nodeType===3){if(n.parentNode===document.body&&!n.nodeValue.trim())return '';return n.parentNode&&n.parentNode.id==='refresh'?n.nodeValue.replace(/\d\d:\d\d/,'HH:MM'):n.nodeValue;}if(n.nodeType!==1)return '';var t=n.tagName;if(t==='SCRIPT'||t==='LINK'||t==='STYLE')return '';
      var a=[].map.call(n.attributes,function(x){var v=x.value;if(x.name==='class')v=v.split(' ').filter(function(c){return c&&c!=='paused'&&c!=='still'&&c!=='ok';}).sort().join(' ');v=v.split('blob:http').length>1?'blob:X':v;return ((x.name==='style'||x.name==='class')&&!v)?'':x.name+'='+v;}).filter(Boolean).sort().join(' ');
      var kids=t==='TEMPLATE'?ser(n.content):[].map.call(n.childNodes,ser).join('');
      var extra=(t==='INPUT'?' v='+n.value+' c='+n.checked+' d='+n.disabled:'')+(t==='BUTTON'?' d='+n.disabled:'');
      return '<'+t+' '+a+extra+'>'+kids+'</'+t+'>';}
    function frag(f){return [].map.call(f.childNodes,ser).join('');}
    var html='<HTML '+[].map.call(document.documentElement.attributes,function(x){return x.name+'='+x.value;}).sort().join(' ')+'>'+ser(document.body)+'|title='+document.title;
    var st='';
    if(${withStyle}){var ans=document.getAnimations();ans.forEach(function(a){var e=a.effect&&a.effect.getComputedTiming().endTime;if(isFinite(e))a.finish();else{a.pause();a.currentTime=0;}});ans=ans.filter(function(a){return a.playState==='paused';});var els=document.body.querySelectorAll('*');var parts=[];for(var i=0;i<els.length;i++){var e=els[i];if(e.tagName==='SCRIPT')continue;['',"::before","::after"].forEach(function(ps){var cs=getComputedStyle(e,ps||null);var arr=[];for(var j=0;j<cs.length;j++){var p=cs[j];arr.push(p+':'+cs.getPropertyValue(p));}var s=arr.sort().join(';');parts.push(s);});}
      st=parts.join('\\n');}
    return {html:html,st:st,bodyClass:document.body.className};})()`;
  // document.body.ser also covers the template content via TEMPLATE handling
  let snapN = 0;
  async function snap(page, name, opt = {}) {
    await page.waitForTimeout(opt.wait == null ? 400 : opt.wait);
    await page.waitForFunction(() => [].every.call(document.images, i => i.complete), null, { timeout: 5000 }).catch(() => { });
    const r = await page.evaluate(SNAPJS(!!opt.style));
    const file = `${String(++snapN).padStart(3, '0')}-${name}.png`;
    await page.screenshot({ path: path.join(OUT, 'shots', file), animations: 'disabled', fullPage: !!opt.full, mask: [page.locator('#refresh')] });  /* 更新按钮上有时钟 */
    fs.writeFileSync(path.join(OUT, 'shots', file.replace('.png', '.html.txt')), r.html);
    if (r.st) fs.writeFileSync(path.join(OUT, 'shots', file.replace('.png', '.style.txt')), r.st);
    results.snaps.push({ name: file, html: h(r.html), st: r.st ? h(r.st) : '', bodyClass: r.bodyClass });
  }
  async function poster(page, name) {
    await page.waitForSelector('.pv-img', { timeout: 30000 });
    const d = await page.evaluate(async () => { const im = document.querySelector('.pv-img'); const b = await (await fetch(im.src)).arrayBuffer(); const u = new Uint8Array(b); let x = 0; for (let i = 0; i < u.length; i++)x = (x * 31 + u[i]) >>> 0; return { len: u.length, x, alt: im.alt }; });
    results.posters.push({ name, ...d });
  }
  async function load(ctx, vp) {
    const page = await ctx.newPage(); page.on('pageerror', e => results.errors.push(String(e))); page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|net::/.test(m.text())) results.errors.push('console:' + m.text()); });
    await page.goto(ORIGIN + '/'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(2200); return page;
  }
  const scrollTo = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 60); }, sel);
  const click = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('missing ' + s); e.click(); }, sel);

  // ===== A: desktop, token, sc =====
  {
    const ctx = await ctxFor({ viewport: { width: 1280, height: 900 } }, { 'aot-name': 'Jason', 'gh-token': 'tok', 'aot-dev': 'mydev' });
    const page = await load(ctx);
    await snap(page, 'A-initial', { style: true, wait: 300 });
    await snap(page, 'A-full', { full: true, wait: 100 });
    for (const s of ['#day-1', '#day-2', '#day-5', '#day-6', '#day-10', '#day-11', '#split', '#supply', '#memoir', '#photoadmin']) { await scrollTo(page, s); await snap(page, 'A-scroll' + s.replace('#', '-'), { wait: 700, style: s === '#day-5' || s === '#day-6' || s === '#day-11' || s === '#split' }); }
    await scrollTo(page, '#spot-station'); await page.waitForTimeout(300);
    await click(page, '#spot-station .gal .lead'); await snap(page, 'A-lb-refs', { wait: 900 });
    await page.keyboard.press('ArrowRight'); await snap(page, 'A-lb-refs-next', { wait: 900 });
    await page.keyboard.press('Escape'); await snap(page, 'A-lb-closed');
    await click(page, '#spot-station .shots .more'); await snap(page, 'A-gallery', { wait: 900, style: true });
    await click(page, '.gal-ov .gal-it:nth-child(2)'); await snap(page, 'A-gallery-lb', { wait: 900 });
    await click(page, '.lb .lb-del'); await snap(page, 'A-lb-del-armed');
    await click(page, '.lb .lb-del'); await snap(page, 'A-lb-deleted', { wait: 1200 });
    await click(page, '#spot-station .gal-it, #spot-station .thumbs .more'); await snap(page, 'A-refs-gallery', { wait: 800 });
    await page.keyboard.press('Escape'); await click(page, '.gal-x').catch(() => { }); await snap(page, 'A-refs-gallery-closed');
    // votes
    await click(page, '#spot-station .vpen'); await snap(page, 'A-editvote', { style: true });
    await click(page, '.vsheet .vbtn button.vx'); await snap(page, 'A-voted', { wait: 1500 });
    await click(page, '#spot-fushimi .vdots'); await snap(page, 'A-showvotes');
    await click(page, '.vsheet .vclose');
    await click(page, '#spot-fushimi .vpen'); await snap(page, 'A-editvote-full'); await click(page, '.vsheet .vclose');
    await click(page, '#spot-ainoshima .vpen'); await snap(page, 'A-editvote-fuk'); await click(page, '.vsheet .vbtn button.vl'); await page.waitForTimeout(1500);
    await click(page, '#spot-toyosato .vdots'); await snap(page, 'A-showvotes-kon'); await click(page, '.vsheet .vclose');
    // split
    await scrollTo(page, '#split'); await page.waitForTimeout(400);
    await page.evaluate(() => document.querySelectorAll('.sp-dpb')[0].click()); await snap(page, 'A-split-d1', { style: true });
    await page.evaluate(() => document.querySelector('.sp-more') && document.querySelector('.sp-more').click()); await snap(page, 'A-split-more');
    await click(page, '.sp-paid'); await snap(page, 'A-split-paid', { wait: 1500 });
    await page.evaluate(() => document.querySelectorAll('.sp-dpb')[5].click()); await snap(page, 'A-split-d6');
    await click(page, '.sp-paid'); await snap(page, 'A-split-d6-paid', { wait: 1500 });
    await page.evaluate(() => document.querySelectorAll('.sp-dpb')[4].click()); await snap(page, 'A-split-d5');
    await click(page, '.sp-dadd'); await snap(page, 'A-exp-new', { style: true });
    await page.fill('.sp-amt', '1234'); await page.evaluate(() => { document.querySelectorAll('.sp-catb')[3].click(); document.querySelectorAll('.sp-people:not(.multi) .sp-pb')[1].click(); document.querySelectorAll('.sp-people.multi .sp-pb')[2].click(); document.querySelectorAll('.sp-dgrid button')[6].click(); });
    await page.fill('.sp-note', '测试'); await snap(page, 'A-exp-filled');
    await click(page, '.spsheet .nb-ok'); await snap(page, 'A-exp-saved', { wait: 1500 });
    await page.evaluate(() => document.querySelectorAll('.sp-dpb')[0].click());
    await page.evaluate(() => document.querySelector('.sp-mini').click()); await snap(page, 'A-exp-edit');
    await page.fill('.sp-amt', ''); await click(page, '.spsheet .nb-ok'); await snap(page, 'A-exp-err');
    await click(page, '.spsheet .nb-cancel');
    await page.evaluate(() => document.querySelector('.sp-mini.del').click()); await snap(page, 'A-exp-del-armed');
    await page.evaluate(() => document.querySelector('.sp-mini.del').click()); await snap(page, 'A-exp-deleted', { wait: 1500 });
    await page.evaluate(() => document.querySelector('.sp-all-trip').open = true); await snap(page, 'A-alltrip');
    await click(page, '.sp-memb'); await snap(page, 'A-members');
    await page.evaluate(() => document.querySelector('.sp-add').click()); await page.fill('.sp-mrow:nth-last-child(2) input', 'Ken'); await click(page, '.spsheet .nb-ok'); await snap(page, 'A-members-saved', { wait: 1500 });
    await page.evaluate(() => { const i = document.querySelector('.sp-rate input'); i.value = '0.03'; i.dispatchEvent(new Event('change')); }); await snap(page, 'A-rate');
    // day strip add
    await click(page, '#day-6 .sp-st-add'); await snap(page, 'A-strip-add'); await click(page, '.spsheet .nb-cancel');
    await click(page, '#day-1 .sp-st-v'); await snap(page, 'A-strip-view', { wait: 800 });
    // share posters for each theme + plain
    for (const [id, nm] of [['station', 'aot'], ['toyosato', 'kon'], ['fushimi', 'kyo'], ['ainoshima', 'fuk']]) {
      await click(page, `#spot-${id} .sh-btn`); await page.waitForTimeout(300);
      await page.evaluate(() => { const g = document.querySelectorAll('.sh-grid .gal-it'); [2, 0, 1].forEach(i => g[i] && g[i].click()); });
      await snap(page, `A-share-pick-${nm}`, { style: nm === 'kon' });
      if (nm === 'kyo') { await page.evaluate(() => { document.querySelectorAll('.sh-fmt button')[1].click(); }); }
      await click(page, '.sh-go'); await page.waitForSelector('.ed-cell', { timeout: 30000 }); await snap(page, `A-share-ed-${nm}`, { wait: 600 });
      await page.evaluate(() => { const r = document.querySelector('.ed-rng'); r.value = '180'; r.dispatchEvent(new Event('input')); });
      await click(page, '.sh-ed .sh-go'); await poster(page, nm); await snap(page, `A-share-pv-${nm}`, { wait: 500 });
      await click(page, '.pv-img'); await snap(page, `A-share-pvzoom-${nm}`);
      await click(page, '.pv-c'); await click(page, '.sh-ed .gal-x'); await snap(page, `A-share-back-${nm}`);
      if (nm === 'fuk') { await page.evaluate(() => { document.querySelectorAll('.sh-style button')[1].click(); }); await click(page, '.sh-ov .sh-go'); await page.waitForSelector('.ed-cell', { timeout: 30000 }); await click(page, '.sh-ed .sh-go'); await poster(page, 'plain'); await click(page, '.pv-c'); await click(page, '.sh-ed .gal-x'); }
      await click(page, '.sh-ov .gal-x'); await page.waitForTimeout(200);
    }
    // memoir
    await click(page, '#mm-open'); await page.waitForTimeout(2500); await snap(page, 'A-memoir', { style: true });
    for (let i = 0; i < 3; i++) { await click(page, '.fl-btn.next'); await page.waitForTimeout(1100); await snap(page, 'A-memoir-p' + i, { wait: 100 }); }
    await click(page, '.fl-btn.zoom'); await snap(page, 'A-memoir-zoom'); await click(page, '.fl-zbar button:nth-child(3)'); await snap(page, 'A-memoir-zoom2'); await click(page, '.fl-zx');
    await click(page, '.mm-close'); await snap(page, 'A-memoir-closed');
    // name chip
    await click(page, '#me'); await snap(page, 'A-namebox', { style: true }); await click(page, '.namebox .nb-cancel');
    await scrollTo(page, '#day-5'); await page.waitForTimeout(600); await click(page, '#me'); await snap(page, 'A-namebox-kon'); await page.fill('.namebox input', 'Jason2'); await click(page, '.namebox .nb-ok'); await snap(page, 'A-name-saved');
    await scrollTo(page, '#split'); await page.waitForTimeout(600); await click(page, '#me'); await snap(page, 'A-namebox-jp'); await click(page, '.namebox .nb-cancel');
    // refresh
    await click(page, '#refresh'); await snap(page, 'A-refresh', { wait: 1500 });
    // tc
    await page.evaluate(() => window.scrollTo(0, 0)); await click(page, '.langsw button[data-lang=tc]'); await snap(page, 'A-tc', { style: true, wait: 800 });
    await scrollTo(page, '#split'); await snap(page, 'A-tc-split', { wait: 700 });
    await page.evaluate(() => document.querySelectorAll('.sp-dpb')[1].click()); await snap(page, 'A-tc-split-d2');
    await click(page, '#spot-station .vdots'); await snap(page, 'A-tc-votes'); await click(page, '.vsheet .vclose');
    await click(page, '#mm-open'); await page.waitForTimeout(2000); await snap(page, 'A-tc-memoir'); await click(page, '.mm-close');
    await click(page, '.langsw button[data-lang=sc]'); await snap(page, 'A-sc-again', { wait: 800 });
    // upload photo
    await scrollTo(page, '#spot-dam'); await page.waitForTimeout(300);
    const [fc] = await Promise.all([page.waitForEvent('filechooser'), click(page, '#spot-dam .acts .up')]);
    await fc.setFiles([IMGS[0], IMGS[1]]); await snap(page, 'A-uploaded', { wait: 3000 });
    const [fc2] = await Promise.all([page.waitForEvent('filechooser'), page.evaluate(() => [...document.querySelectorAll('#spot-dam .tools3 .tool')].pop().click())]);
    await fc2.setFiles([IMGS[2]]); await snap(page, 'A-uploaded-ref', { wait: 3000 });
    // admin
    await scrollTo(page, '#photoadmin'); await click(page, '.aclear'); await snap(page, 'A-admin-cleared', { wait: 800, style: true });
    await page.fill('#admin input', 'tok2'); await click(page, '.asave'); await snap(page, 'A-admin-saved', { wait: 1500 });
    // wall click shake
    await page.evaluate(() => window.scrollTo(0, 0)); await click(page, '.wall'); await snap(page, 'A-wall-click', { wait: 200 });
    // 成员改名：旧开销要跟着换成新名字
    await scrollTo(page, '#split'); await page.waitForTimeout(300);
    await page.evaluate(() => { document.querySelector('.sp-all-trip').open = true; document.querySelector('.sp-memb').click(); });
    await page.fill('.sp-mrow:nth-child(2) input', 'Ted'); await click(page, '.spsheet .nb-ok'); await snap(page, 'A-member-renamed', { wait: 1500 });
    await ctx.close();
  }
  // ===== B: mobile, no name, no token, tc preset =====
  {
    const ctx = await ctxFor({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { 'aot-lang': 'tc' });
    const page = await load(ctx);
    await snap(page, 'B-initial', { style: true });
    await page.fill('.namebox input', ''); await click(page, '.namebox .nb-ok'); await snap(page, 'B-name-err');
    await click(page, '.namebox .langsw button[data-lang=sc]'); await snap(page, 'B-name-sc');
    await page.fill('.namebox input', 'Teddy'); await page.press('.namebox input', 'Enter'); await snap(page, 'B-named', { style: true });
    await snap(page, 'B-full', { full: true, wait: 100 });
    for (const s of ['#day-3', '#day-5', '#day-7', '#day-11', '#split', '#supply']) { await scrollTo(page, s); await snap(page, 'B-scroll' + s.replace('#', '-'), { wait: 700 }); }
    await scrollTo(page, '#spot-fushimi'); await click(page, '#spot-fushimi .shots button'); await snap(page, 'B-lb', { wait: 900, style: true }); await page.keyboard.press('Escape');
    await click(page, '#spot-ainoshima .shots .more'); await snap(page, 'B-gallery', { wait: 900 }); await click(page, '.gal-x');
    await click(page, '#spot-station .vdots'); await snap(page, 'B-votes'); await click(page, '.vsheet .vclose');
    await click(page, '#mm-open'); await page.waitForTimeout(2000); await snap(page, 'B-memoir');
    await click(page, '.fl-btn.next'); await page.waitForTimeout(900); await snap(page, 'B-memoir-p1');
    await click(page, '.fl-btn.prev'); await page.waitForTimeout(900); await snap(page, 'B-memoir-p0');
    await click(page, '.mm-close');
    await click(page, '#spot-station .sh-btn'); await page.evaluate(() => { document.querySelectorAll('.sh-grid .gal-it')[0].click(); }); await click(page, '.sh-go'); await page.waitForSelector('.ed-cell', { timeout: 30000 }); await snap(page, 'B-share-ed', { wait: 600 });
    await click(page, '.sh-ed .sh-go'); await poster(page, 'B-aot'); await snap(page, 'B-share-pv');
    await ctx.close();
  }
  // ===== C: reduced motion desktop, light scheme =====
  {
    const ctx = await ctxFor({ viewport: { width: 1000, height: 800 }, reducedMotion: 'reduce', colorScheme: 'light' }, { 'aot-name': 'Max', 'aot-dev': 'dev3' });
    const page = await load(ctx);
    await snap(page, 'C-initial', { style: true });
    await scrollTo(page, '#day-6'); await snap(page, 'C-day6', { wait: 600 });
    await click(page, '#mm-open'); await page.waitForTimeout(2000); await snap(page, 'C-memoir-spread'); await click(page, '.fl-btn.next'); await page.waitForTimeout(1200); await snap(page, 'C-memoir-spread-1');
    await ctx.close();
  }
  await browser.close(); srv.close();
  fs.writeFileSync(path.join(OUT, 'results.json'), JSON.stringify(results, null, 1));
  console.log('snaps', results.snaps.length, 'writes', results.writes.length, 'posters', results.posters.length, 'errors', results.errors.length);
  results.errors.forEach(e => console.log('ERR', e));
}
main().catch(e => { console.error(e); process.exit(1); });
