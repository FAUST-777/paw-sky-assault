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

// 飛機部件依配件 id 對應美術。每張圖只畫左半，套用時沿機身中線鏡像。
const MUSTANG = { k: '#101829', d: '#424c5f', a: '#75808e', s: '#aab3bf', l: '#eff6f4',
  e: '#156b78', c: '#7ae4e8', y: '#db990b', j: '#ffdf4e', r: '#cf3444' };
const PHANTOM = { k: '#121827', d: '#333b37', a: '#69724c', s: '#9a9d75', l: '#eee3be',
  g: '#565c39', h: '#818950', n: '#c8a77b', b: '#163756', u: '#2c6c9c', v: '#8bd3ed' };
const RAPTOR = { k: '#0e1728', d: '#38475e', a: '#647690', s: '#93a8be', l: '#d2e0eb',
  b: '#26354b', v: '#6eb4c6', y: '#bc680f', j: '#ffbf35', e: '#ffe08a' };
const RAPTOR_ARMORED = { ...RAPTOR, d: '#303b53', a: '#516181', s: '#8199b7', l: '#bdd1e3', v: '#57b9cf' };

const PART_ART = {
  // P-51D Mustang：黃鼻螺旋槳、銀色直翼與紅色機尾
  n1: [MUSTANG, [
    '........', '.......k', '......ky', '.kkkkkyj', '.jdddkjy', '......ky',
    '......kj', '.....kdy', '.....kls', '.....kas', '.....kss',
  ]],
  b1: [MUSTANG, [
    '....kas', '....kls', '....ksc', '....kce', '....kee', '....kee',
    '....kde', '....ksd', '....kla', '....ksa', '....ksa', '.....ks',
    '.....ks', '.....ks', '.....kr', '.....kr', '......r',
  ]],
  w1: [MUSTANG, [
    '', '', '..........kkkkkkk', '....kkkkkklllssak', '.kkklllllssssaaak',
    'klllsasssasssaaak', 'ksssassssassaaaak', '.kssassaaasaaaaak', '..kkdddkaadddddk.',
    '.....kkkkkkkkkk..',
  ]],
  t1: [MUSTANG, [
    '..........kd', '.........kdr', '.......kksar', '.....kkllsar', '....kssasssr',
    '....kaaaadar', '.....kkkkkkr', '..........kr', '...........k',
  ]],

  // F-4 Phantom II：雙座艙、迷彩後掠翼與雙噴口
  n2: [PHANTOM, [
    '.......k', '.......l', '......kd', '......ks', '......kn', '......kg',
    '.....kgn', '.....kng', '.....kgd', '.....kdu', '.....kdv',
  ]],
  b2: [PHANTOM, [
    '..knngd', '..klgdu', '..kdkvv', '..kdkbu', '..kdkdg', '..knkvu',
    '..khkbu', '..kgkdd', '..kgngs', '..khngg', '..knngg', '..khggg',
    '..kgkgn', '..kdkgn', '..kdkng', '..kkkgg', '...k.gg',
  ]],
  w2: [PHANTOM, [
    '', '', '', '............kkkkk', '...........klgnnk', '..........klgnhgk',
    '.........klgggghk', '........klgghnngk', '.......klnggnnghk', '......klngghhgggk',
    '.....klhggnggghnk', '....klgggnghhgnnk', '...klgghnghgngggk', '...kghgngkkkkkkkk',
    '...kkkkkk........',
  ]],
  t2: [PHANTOM, [
    '.........kgg', '........kngg', '.......kngng', '......knsgng', '.....klgdbkg',
    '....ksgndbkg', '...knggnkdkh', '...kkggk..kg', '.....kk....k',
  ]],

  // F-22 Raptor：琥珀艙罩、切角翼與方形噴口
  n3: [RAPTOR, [
    '........', '.......k', '.......l', '......kl', '......ks', '.....ksa',
    '.....kaj', '.....kje', '....ksje', '....kaye', '...ksajy',
  ]],
  b3: [RAPTOR, [
    '..ksaye', '..kasjy', '..kbdky', '.kabdka', '.ksbkaa', '.kadssa',
    '.kaasaa', '.kadbsa', '.kaabsa', '.kadasd', '.kdasad', '.kadbad',
    '..kadad', '..kdbad', '..kdbad', '...kddk', '...kddk',
  ]],
  w3: [RAPTOR, [
    '', '', '............kkkkk', '...........klsadk', '..........klsaadk',
    '.........klsaaadk', '........klsaaddak', '.......klaadddaak', '......klsaadadaak',
    '.....klsadddaaak.', '....klsaddddddk..', '...klsaddddddk...', '...ksadaaddkk....',
    '...kkasaddk......', '.....kkkkk.......',
  ]],
  t3: [RAPTOR, [
    '.........kad', '........klad', '.......klada', '......ksabda', '.....ksabkdd',
    '....ksabkdsk', '....kaaddkdk', '.....kak.kkk', '......kk....',
  ]],

  // F-22 的重裝變體：加寬機鼻與機翼護板、雙尾翼強化外緣
  n4: [RAPTOR_ARMORED, [
    '.......k', '......kl', '......ks', '.....ksa', '.....kbd', '....ksad',
    '....klby', '...ksaje', '...kvbje', '...kddjy', '...ksabk',
  ]],
  b4: [RAPTOR_ARMORED, [
    '.klsdjy', '.kvsabk', '.kadbad', 'klsbbsa', 'kadbasa', 'kvadsaa',
    'kadksad', 'ksaaabd', 'kasadbd', 'kaaddsa', '.kaadba', '.kvsdad',
    '.ksddad', '..kabdk', '..kdbdk', '..ksadk', '..kdddk',
  ]],
  w4: [RAPTOR_ARMORED, [
    '', '', '............kkkkk', '...........ksssak', '..........kladdak',
    '.........klsdadak', '........ksadddsak', '.......klsadasaak', '......kladdassaak',
    '.....klsadaadadak', '....kladdadadddak', '...klsaaadadddkk.', '..kvsaaadadadk...',
    '..ksaaadadkkk....', '..kkkkkkkk.......',
  ]],
  t4: [RAPTOR_ARMORED, [
    '........klsd', '.......klasd', '......ksadda', '.....ksadkdd', '....kladdkdk',
    '...klasdkvdk', '...ksadkdsdk', '....kak.kddk', '.....kk.kkkk',
  ]],
};

const PLANE_W = 34, PLANE_H = 30;
A.part = (type, id) => {
  const parts = G.D.PARTS[type], part = parts.find(p => p.id === id) || parts[0];
  const [pal, half] = PART_ART[part.id];
  const rows = type === 'wing' ? half : half.map(row => row + [...row].reverse().join(''));
  return A.sprite(rows, pal, 'pt_' + part.id);
};
A.plane = lo => {
  const key = 'pl_' + [lo.nose, lo.body, lo.wing, lo.tail].join(':'); if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = PLANE_W; c.height = PLANE_H;
  const x = c.getContext('2d'), wing = A.part('wing', lo.wing);
  x.drawImage(wing, 0, 9);
  x.save(); x.translate(PLANE_W, 0); x.scale(-1, 1); x.drawImage(wing, 0, 9); x.restore();
  const tail = A.part('tail', lo.tail), body = A.part('body', lo.body), nose = A.part('nose', lo.nose);
  x.drawImage(tail, (PLANE_W - tail.width) / 2, 21);
  x.drawImage(body, (PLANE_W - body.width) / 2, 9);
  x.drawImage(nose, (PLANE_W - nose.width) / 2, 0);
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
