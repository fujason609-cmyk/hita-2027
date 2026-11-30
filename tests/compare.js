// 对比测试：把 git 里某个版本（预设 HEAD，也就是最后一次 commit）和目前资料夹里的版本各跑一次 run.js，比较结果。
//   npm test                 和 HEAD 比
//   npm test -- <commit>     和指定的 commit / 分支比
//   npm test -- --skip-base  沿用上一次的基准结果，只重跑目前版本（省一半时间）
// 结果：.out/report.html（有差异的画面左右并排）
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, '.out');
const args = process.argv.slice(2), skipBase = args.includes('--skip-base');
const ref = args.find(a => !a.startsWith('--')) || 'HEAD';
const git = (a, bin) => execFileSync('git', a, { cwd: ROOT, encoding: bin ? 'buffer' : 'utf8', maxBuffer: 1 << 28 });

/* 1. 从 git 取出基准版本的网站文件（不含照片、分账资料和 tests） */
function exportRef(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
  const files = git(['ls-tree', '-r', '--name-only', ref]).split('\n').filter(f => f && !/^(photos|expenses|votes|tests)\//.test(f));
  for (const f of files) { const p = path.join(dir, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, git(['show', ref + ':' + f], true)); }
  console.log('基准版本 ' + ref + '：' + files.length + ' 个文件');
}
function run(site, out, label) {
  console.log('执行 ' + label + ' …（约 5 分钟）');
  execFileSync(process.execPath, [path.join(__dirname, 'run.js'), site, out], { stdio: 'inherit' });
}

/* 2. 比较 */
function compare(a, b) {
  const A = JSON.parse(fs.readFileSync(path.join(a, 'results.json'))), B = JSON.parse(fs.readFileSync(path.join(b, 'results.json')));
  const rows = [], fails = [];
  const n = Math.max(A.snaps.length, B.snaps.length);
  for (let i = 0; i < n; i++) {
    const x = A.snaps[i] || {}, y = B.snaps[i] || {}, d = [];
    if (x.name !== y.name) d.push('步骤不同');
    if (x.html !== y.html) d.push('DOM');
    if (x.st !== y.st) d.push('样式');
    if (x.bodyClass !== y.bodyClass) d.push('body class');
    const pa = path.join(a, 'shots', x.name || ''), pb = path.join(b, 'shots', y.name || '');
    if (x.name && y.name && fs.existsSync(pa) && fs.existsSync(pb) && !fs.readFileSync(pa).equals(fs.readFileSync(pb))) d.push('截图');
    if (d.length) rows.push({ name: y.name || x.name, d, pa, pb });
  }
  const j = v => JSON.stringify(v);
  if (j(A.writes) !== j(B.writes)) fails.push('送往 GitHub 的写入请求不同：\n  基准 ' + A.writes.length + ' 个，目前 ' + B.writes.length + ' 个\n' + B.writes.map((w, i) => j(w) === j(A.writes[i]) ? '' : '  目前 #' + i + ' ' + w.m + ' ' + w.p + '\n  基准 #' + i + ' ' + (A.writes[i] ? A.writes[i].m + ' ' + A.writes[i].p : '(无)')).filter(Boolean).join('\n'));
  if (j(A.posters) !== j(B.posters)) fails.push('分享图内容不同：\n  基准 ' + j(A.posters) + '\n  目前 ' + j(B.posters));
  if (j(B.errors) !== j(A.errors)) fails.push('JS 错误不同：\n  基准 ' + j(A.errors) + '\n  目前 ' + j(B.errors));
  return { rows, fails, n };
}
function report(r) {
  const rel = p => path.relative(OUT, p).split(path.sep).join('/');
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  let h = '<!doctype html><meta charset="utf-8"><title>对比测试</title><style>body{font:14px system-ui,sans-serif;margin:20px;background:#f6f4ef;color:#222}h2{margin:28px 0 6px}pre{background:#fff;padding:10px;white-space:pre-wrap}.r{display:grid;grid-template-columns:1fr 1fr;gap:10px}.r img{width:100%;border:1px solid #ccc;background:#fff}small{color:#666}</style>';
  h += '<h1>对比测试：' + esc(ref) + ' → 目前</h1><p>' + r.n + ' 个画面，' + r.rows.length + ' 个有差异。左边是基准，右边是目前。</p>';
  if (r.fails.length) h += '<h2>重要差异</h2><pre>' + esc(r.fails.join('\n\n')) + '</pre>';
  for (const x of r.rows) h += '<h2>' + esc(x.name.replace(/\.png$/, '')) + ' <small>' + esc(x.d.join('、')) + '</small></h2><div class="r"><img src="' + rel(x.pa) + '"><img src="' + rel(x.pb) + '"></div>';
  fs.writeFileSync(path.join(OUT, 'report.html'), h);
}

const baseSite = path.join(OUT, 'base-site'), baseOut = path.join(OUT, 'base'), curOut = path.join(OUT, 'current');
if (!skipBase || !fs.existsSync(path.join(baseOut, 'results.json'))) { exportRef(baseSite); run(baseSite, baseOut, '基准版本'); }
run(ROOT, curOut, '目前版本');
let r = compare(baseOut, curOut);
/* 动画和图片载入的时机偶尔会造成个别画面不同：有差异时再跑一次，两次都不同的才算 */
if (r.rows.length) {
  console.log(r.rows.length + ' 个画面有差异，再跑一次排除时机误差…');
  const cur2 = path.join(OUT, 'current2');
  run(ROOT, cur2, '目前版本（第二次）');
  const r2 = compare(baseOut, cur2), again = new Set(r2.rows.map(x => x.name));
  const dropped = r.rows.filter(x => !again.has(x.name)).length;
  r.rows = r.rows.filter(x => again.has(x.name));
  if (dropped) console.log('排除了 ' + dropped + ' 个只出现一次的差异');
}
/* 剩下的也可能是基准那次的误差：基准再跑一次，和两次基准都不同的才是真的差异 */
if (r.rows.length) {
  console.log(r.rows.length + ' 个画面仍有差异，基准版本再跑一次确认…');
  if (!fs.existsSync(path.join(baseSite, 'index.html'))) exportRef(baseSite);
  const base2 = path.join(OUT, 'base2');
  run(baseSite, base2, '基准版本（第二次）');
  const again = new Set(compare(base2, curOut).rows.map(x => x.name));
  r.rows = r.rows.filter(x => again.has(x.name));
}
report(r);
console.log('\n' + r.n + ' 个画面，' + r.rows.length + ' 个有差异');
r.rows.forEach(x => console.log('  ' + x.name.replace(/\.png$/, '') + '：' + x.d.join('、')));
r.fails.forEach(f => console.log('\n' + f));
console.log('\n报告：' + path.join(OUT, 'report.html'));
if (!r.rows.length && !r.fails.length) console.log('完全一致 ✓');
