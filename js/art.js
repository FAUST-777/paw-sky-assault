// 像素美術：全部用字串陣列畫，不用外部圖檔
//   k 外框  m 盔甲  l 盔甲亮面  f 毛色  e 眼睛  p 鼻子  w 白  r 羽飾  y 金
window.G = window.G || {};
(function () {
const A = G.A = {};
const BASE = { k: '#12002b', e: '#00ffea', p: '#ff5c8a', w: '#ffffff', r: '#ff1f1f', y: '#ffe600', c: '#00e5ff', o: '#ff7a00', g: '#7dff4f', d: '#5a3a1a' };

A.CAT = [
  '..k..........k..',
  '.kmk........kmk.',
  '.kmlk..rr..klmk.',
  'kmllmkkrrkkmllmk',
  'kmlmmmmmmmmmmmmk',
  'kmmmmmmmmmmmmmmk',
  'kkkkkkkkkkkkkkkk',
  'kffeefffffffeefk',
  'kffeefffffffeefk',
  'kffffffppffffffk',
  'kwffffkkkkffffwk',
  'kmmkkkkkkkkkkmmk',
  '.kmmmmyyyymmmmk.',
  '..kmmmmmmmmmmk..',
  '...kkk....kkk...',
];
A.DOG = [
  '....kkkkkkkk....',
  '...kmllmmrrmk...',
  '..kmlmmmmrrmmk..',
  '.kmmmmmmmmmmmmk.',
  'kkkkkkkkkkkkkkkk',
  'kdkfeeffffeefkdk',
  'kdkfeeffffeefkdk',
  'kdkfffwwwwfffkdk',
  'kdkffwwkkwwffkdk',
  'kdk.kfwwwwfk.kdk',
  '.k.kmmkkkkmmk.k.',
  '...kmmyyyymmk...',
  '...kmmmmmmmmk...',
  '...kkk....kkk...',
];
A.SHIP = [
  '......k......',
  '.....kwk.....',
  '.....kck.....',
  '....kcwck....',
  '...kccwcck...',
  '..kyccwccyk..',
  '.kyyccpccyyk.',
  'kyyk.kck.kyyk',
  'kkk..kok..kkk',
  '......o......',
];
A.CROWN = [
  'y..y..y',
  'yy.y.yy',
  'yyyyyyy',
  'ypyyypy',
];

const cache = {};
// 把字串圖轉成 canvas（快取）
A.sprite = (rows, pal, key) => {
  if (key && cache[key]) return cache[key];
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), P = Object.assign({}, BASE, pal || {});
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const ch = r[i]; if (ch === '.' || !P[ch]) continue; x.fillStyle = P[ch]; x.fillRect(i, j, 1, 1); } });
  if (key) cache[key] = c;
  return c;
};
// 白色剪影（受傷閃白）
A.flash = (src, key) => {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  return (cache[key] = c);
};
A.enemy = (id, def) => A.sprite(def.kind === 'dog' ? A.DOG : A.CAT, def.pal, 'en_' + id);
A.ship = () => A.sprite(A.SHIP, null, 'ship');
// 第 3 輪：組裝飛機（17×15）。lo＝{ nose, body, wing, tail } 部件 id
A.part = (type, id) => { const p = G.D.PARTS[type].find(q => q.id === id) || G.D.PARTS[type][0]; return A.sprite(p.px, p.pal, 'pt_' + p.id); };
A.plane = lo => {
  const key = 'pl_' + lo.nose + lo.body + lo.wing + lo.tail; if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = 17; c.height = 15;
  const x = c.getContext('2d'), wing = A.part('wing', lo.wing);
  x.drawImage(wing, 0, 6);
  x.save(); x.translate(17, 0); x.scale(-1, 1); x.drawImage(wing, 0, 6); x.restore();   // 右翅鏡像
  x.drawImage(A.part('tail', lo.tail), 3, 12);
  x.drawImage(A.part('body', lo.body), 6, 5);
  x.drawImage(A.part('nose', lo.nose), 6, 0);
  return (cache[key] = c);
};
A.crown = () => A.sprite(A.CROWN, null, 'crown');
// 《貓狗裝盔甲》Boss 圖：G.BOSS_PIXELS[id] = [寬, 高, base64 RGBA]
A.boss = id => {
  const key = 'boss_' + id; if (cache[key]) return cache[key];
  const [w, h, raw] = G.BOSS_PIXELS[id];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').putImageData(new ImageData(Uint8ClampedArray.from(atob(raw), ch => ch.charCodeAt(0)), w, h), 0, 0);
  return (cache[key] = c);
};
})();
