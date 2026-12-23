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
A.enemy = (id, def) => def.kind === 'px' ? A.mob(id) : A.sprite(def.kind === 'dog' ? A.DOG : A.CAT, def.pal, 'en_' + id);
// 第 8 輪：《貓狗裝盔甲》大世界小怪 G.MOB_PIXELS[id] = [寬, 高, base64 RGBA]（原圖面向右）
A.mob = id => {
  const key = 'mob_' + id; if (cache[key]) return cache[key];
  const [w, h, raw] = G.MOB_PIXELS[id];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').putImageData(new ImageData(Uint8ClampedArray.from(atob(raw), ch => ch.charCodeAt(0)), w, h), 0, 0);
  return (cache[key] = c);
};
A.ship = () => A.sprite(A.SHIP, null, 'ship');

// 飛機部件依配件 id 對應美術。每張圖只畫左半，套用時沿機身中線鏡像。
const MUSTANG = { k: '#101829', d: '#424c5f', a: '#75808e', s: '#aab3bf', l: '#eff6f4',
  e: '#156b78', c: '#7ae4e8', y: '#db990b', j: '#ffdf4e', r: '#cf3444' };
const PHANTOM = { k: '#121827', d: '#333b37', a: '#69724c', s: '#9a9d75', l: '#eee3be',
  g: '#565c39', h: '#818950', n: '#c8a77b', b: '#163756', u: '#2c6c9c', v: '#8bd3ed' };
const RAPTOR = { k: '#0e1728', d: '#38475e', a: '#647690', s: '#93a8be', l: '#d2e0eb',
  b: '#26354b', v: '#6eb4c6', y: '#bc680f', j: '#ffbf35', e: '#ffe08a' };
const RAPTOR_ARMORED = { ...RAPTOR, d: '#303b53', a: '#516181', s: '#8199b7', l: '#bdd1e3', v: '#57b9cf' };

// 第 8 輪新配色
const SPIT = { k: '#141a14', d: '#3d4a2c', a: '#5f6e3c', s: '#8a7a4a', l: '#c9c08a', b: '#1f3c8c', r: '#d03030', w: '#f0f0f0', c: '#8fd8e8' };
const RACER = { k: '#1a1420', d: '#8a8f9a', a: '#c4c8d0', s: '#e6e9ee', l: '#ffffff', r: '#e8303a', o: '#ff8a20', c: '#3ad0ff', y: '#ffd23a' };
const HOG = { k: '#151a1e', d: '#4a5258', a: '#6d777e', s: '#939da3', l: '#c3cbcf', g: '#2a2e30', c: '#5fb0c8', w: '#e8ecee' };
const BIRD = { k: '#05050a', d: '#16161e', a: '#262634', s: '#3a3a4e', l: '#5a5a78', r: '#d02030', w: '#c8c8e0', c: '#40e0ff', o: '#ff8a20' };
const FLANK = { k: '#0f1a2a', d: '#3a5a7a', a: '#5a86ad', s: '#8cb4d4', l: '#d4e6f4', b: '#24405e', c: '#ffd23a', r: '#e8303a', w: '#ffffff' };
const NEO = { k: '#14002b', d: '#3a1a6e', a: '#6a2ad8', s: '#a070ff', l: '#e6dcff', c: '#00f0ff', y: '#ffe600', w: '#ffffff' };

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
  // ── 第 8 輪：每個部位再 6 組 ──
  // 噴火：橄欖綠迷彩、紅尖螺旋槳、橢圓翼
  n5: [SPIT, [
    '.......k', '......kr', '......kr', '.kkkkkkr', 'kdddddkr', '.kkkkkka',
    '......ka', '.....kda', '.....kas', '.....kal', '.....kas',
  ]],
  b5: [SPIT, [
    '....kas', '....kal', '....kcc', '....kcw', '....kcc', '....kda',
    '...kdab', '...kdbw', '...kdbr', '...kdab', '....kda', '....kda',
    '.....kd', '.....kd', '.....ka', '.....kr', '......r',
  ]],
  w5: [SPIT, [
    '', '', '.......kkkkkkkkkk', '....kkkllllssssak', '..kklllssssaaaaak',
    '.klssssaaddaaaaak', 'klsssaaadddaaaaak', 'kssaaaddbbrbdaaak', '.kaaadddbwbddaaak',
    '..kkaddddddddakk.', '....kkkkkkkkkk...',
  ]],
  t5: [SPIT, [
    '..........kd', '.........kdr', '......kkkadr', '...kkllsaadr', '..klssaaaddr',
    '..kaaadddddr', '...kkkkkkkkr', '..........kr', '...........k',
  ]],

  // 競速：白底紅條紋、長尖鼻
  n6: [RACER, [
    '.......k', '.......k', '......kl', '......kr', '......kl', '.....ksr',
    '.....ksl', '.....kar', '....ksal', '....kaas', '....kdas',
  ]],
  b6: [RACER, [
    '....kas', '...kaas', '...kacc', '...kccl', '...kccc', '...kaas',
    '...krrr', '...kaas', '...klls', '...krrr', '...kaas', '....kas',
    '....kas', '....krr', '.....ka', '.....ko', '......y',
  ]],
  w6: [RACER, [
    '', '', '', '', '..............kkk', '...........kkklsk', '........kkklssaak',
    '.....kkklssaaaaak', '..kkklssaaaaaaaak', 'krrlssaaaaaaaddak', 'krrsaaaaadddddddk',
    '.kkkkkkkkkkkkkkk.',
  ]],
  t6: [RACER, [
    '.........kak', '........kras', '.......krsas', '......krsaas', '....kkrsaaas',
    '..kkrsaaaads', '.krrkkkkkkks', '..........ko', '...........k',
  ]],

  // 疣豬：灰色裝甲、加特林機砲、粗直翼、雙發動機
  n7: [HOG, [
    '.....k.k', '.....kgk', '.....kgk', '.....kgk', '....kdgd', '....kaaa',
    '....ksaa', '....klss', '....ksaa', '....kaaa', '....kdaa',
  ]],
  b7: [HOG, [
    '...kaas', '...kaas', '...kacc', '...kccw', '...kccc', '...kdaa',
    '..kdaas', '..kdaas', '..kdaas', '..kdaas', '..kdaas', '...kdaa',
    '...kdaa', '.kgkdaa', 'kgggkda', 'kgggkda', '.kgk.kd',
  ]],
  w7: [HOG, [
    '', '', '', 'kkkkkkkkkkkkkkkkk', 'klllllssssssssaak', 'kssssssaaaaaaaaak',
    'kaaaaaaaaaaaaaaak', 'kdaaddaaddaaddaak', 'kkkkkkkkkkkkkkkkk',
  ]],
  t7: [HOG, [
    '............', '..kk........', '..kak.......', 'kkkakkkkkkkk', 'klsaaasssaas',
    'kdaaaaaaaaaa', 'kkkakkkkkkkk', '..kak.......', '...k........',
  ]],

  // 黑鳥：全黑長機身、三角翼、斜雙尾
  n8: [BIRD, [
    '.......k', '......kl', '......ks', '......ka', '.....kla', '.....ksa',
    '....klaa', '....ksad', '...klaad', '...ksaad', '..klaadd',
  ]],
  b8: [BIRD, [
    '..ksaad', '.klaacd', '.ksaccw', 'klaaccc', 'ksaadad', 'kaadaad',
    'kaddaad', 'kaddrad', 'kadaaad', 'kaddaad', '.kadaad', '.kadaad',
    '..kdaad', '..kdaad', '...kdad', '...kood', '....oo.',
  ]],
  w8: [BIRD, [
    '', '', '', '................k', '..............kla', '............klsak',
    '..........klsaaak', '........klsaadaak', '......klsaaddaaak', '....klsaadddaaaak',
    '..klsaaddddaaaaak', 'klsaaaaaaaaaaaaak', 'kkkkkkkkkkkkkkkkk',
  ]],
  t8: [BIRD, [
    '............', '........kl..', '.......klsk.', '......klsak.', '.....kksadk.',
    '.....kaaadk.', '......kkkk..', '............', '............',
  ]],

  // 側衛：藍灰迷彩、切角翼掛飛彈、雙垂尾
  n9: [FLANK, [
    '.......k', '.......l', '......kl', '......ks', '......ks', '.....kas',
    '.....kab', '.....kac', '....kacc', '....kacw', '....kacc',
  ]],
  b9: [FLANK, [
    '...kdac', '..kdaab', '.kdaasa', 'kddaasa', 'kdaaaba', 'kaaabaa',
    'kaabaas', 'kaabaas', 'kdaaaas', 'kdaabas', '.kdaaas', '.kdaaas',
    '..kdaas', '..kdbbk', '..kbbbk', '..kdddk', '...kkk.',
  ]],
  w9: [FLANK, [
    '', '', '', '', '.........kkkkkkkk', '........klsaaaaak', '......kklsabaaaak',
    '.....klsaabbaaaak', '....klsaaaabaaaak', '...klsaabaaaaaaak', '.krlsaaaaaaaaaadk',
    '.kwkkkkkkkkkkkkk.', '.krk.............',
  ]],
  t9: [FLANK, [
    '.......k....', '......kak...', '......kak...', '..kkkkkakkkk', '.klssakasaaa',
    'kdaaaakaaaaa', 'kkkkkkkakkkk', '.......k....', '............',
  ]],

  // 星辰：紫色未來機、青色光條、前掠翼
  n10: [NEO, [
    '.......c', '......kc', '......kl', '.....kls', '.....ksa', '....ksad',
    '....kaay', '...kcady', '...ksddy', '..kcsady', '..ksaady',
  ]],
  b10: [NEO, [
    '..kcsay', '.kssddc', '.kadccw', 'kcadccc', 'ksaddcd', 'kaddady',
    'kdaddad', 'kcddaay', 'kaddady', 'kdadaad', '.kcddad', '.kaddad',
    '..kcdad', '..kaddc', '...kdcc', '...kccc', '....cc.',
  ]],
  w10: [NEO, [
    '', '', '', '', '', 'kc...............', 'kck..............', 'kask.............',
    '.klsakk..........', '.kdsaaakkk.......', '..kdssaaaakkkkkkk', '..kddsssaaaaaaaak',
    '...kdddddddsssaak', '....kkkkkkkkkkkkk',
  ]],
  t10: [NEO, [
    '.........kcc', '........kcsa', '.......kcsad', '......kcsadd', '.....kcsaddd',
    '....kcsadddy', '....kkkkkkky', '...........c', '............',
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
