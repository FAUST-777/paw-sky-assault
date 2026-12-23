// 多語系工具：node tools/i18n.js [--missing]
//   1. 收集所有要翻譯的字串（js/*.js 裡含中文的單引號字串＋data.js 的資料文字＋index.html 的 data-i18n）
//   2. --missing：列出 en/ja/ko 還沒翻的
//   3. 不帶參數：用 OpenCC（繁→簡）產生 lang/zh-CN.js（pip install opencc-python-reimplemented）
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const ROOT = path.join(__dirname, '..');
global.window = global; global.navigator = {}; global.localStorage = { getItem: () => null };
require(path.join(ROOT, 'js/i18n.js')); require(path.join(ROOT, 'js/data.js'));
const CJK = /[㐀-鿿＀-￯]/;
const keys = new Set();
const SKIP = new Set(['logo']);
(function walk(o, k) {
  if (typeof o === 'string') { if (CJK.test(o) && !SKIP.has(k)) keys.add(o); return; }
  if (Array.isArray(o)) { o.forEach(x => walk(x, k)); return; }
  if (o && typeof o === 'object') Object.entries(o).forEach(([kk, v]) => walk(v, kk));
})(G.D);
for (const f of fs.readdirSync(path.join(ROOT, 'js'))) {
  if (!f.endsWith('.js') || /pixels/.test(f)) continue;
  const src = fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').split('\n').map(l => l.replace(/(^|[^:'"`])\/\/.*$/, '$1')).join('\n');
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { const s = m[1].replace(/\\n/g, '\n').replace(/\\'/g, "'"); if (CJK.test(s) && !s.includes('${')) keys.add(s); }
}
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const m of html.matchAll(/data-i18n(?:-title)?="([^"]+)"/g)) keys.add(m[1]);
const list = [...keys].sort();
const langs = ['en', 'ja', 'ko'];
langs.forEach(l => { const f = path.join(ROOT, 'lang', l + '.js'); if (fs.existsSync(f)) require(f); });
const miss = Object.fromEntries(langs.map(l => [l, list.filter(k => !((G.I18N || {})[l] || {})[k])]));
console.log('keys', list.length, langs.map(l => l + ' missing ' + miss[l].length).join(', '));
if (process.argv.includes('--missing')) { fs.writeFileSync(path.join(os.tmpdir(), 'pawsky-missing.json'), JSON.stringify(miss, null, 1)); console.log(miss.en.map(s => JSON.stringify(s)).join('\n')); process.exit(miss.en.length || miss.ja.length || miss.ko.length ? 1 : 0); }
const tmp = path.join(os.tmpdir(), 'pawsky-keys.json'); fs.writeFileSync(tmp, JSON.stringify(list));
const out = cp.execFileSync(process.env.PYTHON || 'python3', ['-c', `import json,sys
from opencc import OpenCC
cc=OpenCC('t2s'); d=json.load(open(sys.argv[1],encoding='utf-8'))
sys.stdout.buffer.write(json.dumps({k:cc.convert(k) for k in d},ensure_ascii=False).encode('utf-8'))`, tmp], { maxBuffer: 1 << 26 }).toString('utf8');
fs.writeFileSync(path.join(ROOT, 'lang/zh-CN.js'), `// 简体中文（由 tools/i18n.js 从繁中自动转换，不要手改）\nwindow.G = window.G || {}; G.I18N = G.I18N || {};\nG.I18N['zh-CN'] = ${JSON.stringify(JSON.parse(out), null, 0).replace(/","/g, '",\n"')};\n`);
console.log('zh-CN written');
