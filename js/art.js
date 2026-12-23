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
const flashCache = new WeakMap();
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
A.flash = src => {
  if (flashCache.has(src)) return flashCache.get(src);
  const c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  flashCache.set(src, c);
  return c;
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

// 各機型都使用相同的四個接點。半幅字串由左往機身中線讀，空格用「.」。
const MODEL_ART = {
  a10a: {
    // 短鈍機鼻、平直寬翼、靠後的雙引擎與雙垂尾。
    pal: { k: '#15221c', d: '#35443c', a: '#57685a', s: '#869687', l: '#c9d2ba',
      e: '#28495a', c: '#86c5cc', y: '#dcb35b', r: '#a5523c' },
    nose: [
      '', '.......k', '......kd', '.....kls', '....klss', '....ksas',
      '....ksaa', '....kasd', '....kacd', '....kace', '....kaec',
    ],
    body: [
      '...kkae', '...klae', '...ksce', '...ksee', '...ksed', '...ksaa',
      '..kksaa', '.kkksaa', 'klsksaa', 'klskasa', 'ksakadd', 'ksdkada',
      'ksdkasd', 'kddkass', 'krykada', '.kkkada', '....kdk',
    ],
    wing: [
      '', '', '', '', '.....kkkkkkkkkkkk', '..kkklsllssllsask', '.kllsssaaasasssak',
      'klsssasaaaasssaak', 'kssssasaasaasaddk', 'kaayaasassassadak', 'kaayaaaasasadaak.',
      '.kaaaaakaaaaakk..', '..kkkkkkkkkkk....',
    ],
    tail: [
      '....kkk...kd', '...klak..ksa', '...ksak.kssa', '..kksakklsad', '.kllsaasdsad',
      '.ksaaasadsak', '.kaaaaaakkdk', '..kkkdkk...k', '.....kk.....',
    ],
  },
  sr71: {
    // 細長機身、向外擴張的機鼻折線和兩側長引擎艙。
    pal: { k: '#0d101d', d: '#263044', a: '#40506a', s: '#697b94', l: '#a0b1c8',
      e: '#285c79', c: '#79c6d4', r: '#d35d55', y: '#ac8a59' },
    nose: [
      '.......k', '.......a', '......ka', '......ks', '......sd', '.....kld',
      '.....ksd', '....ksac', '....kace', '...ksade', '..ksadda',
    ],
    body: [
      '..ksade', '..ksada', '.ksadcd', '.ksadee', '.ksdadd', 'ksaadad',
      'ksddadd', 'ksddada', 'ksdddad', 'ksddadd', 'ksdadda', 'kadddad',
      '.ksddad', '.kadddd', '..ksdad', '...ksad', '....ksd',
    ],
    wing: [
      '', '.......k.........', '......ksk...kkkkk', '......kssk.ksaadd', '.....klsdkkksaddd',
      '.....ksadakksddad', '....klsadaddddaad', '....ksdadadddadad', '...klsdddaaddddad',
      '...ksddadadddadad', '...ksddadaddddaak', '....kraddadddakk.', '....kraddadakk...',
      '.....ksadakk.....', '......kkkk.......',
    ],
    tail: [
      '....kkk.ksad', '...ksadksadd', '...ksadksadd', '...kaddksadd', '..krsadksdad',
      '..ksdadksdad', '...kydk.kdad', '...kkkk..kad', '..........kk',
    ],
  },
  f14: {
    // 艦載灰白塗裝、半展可變後掠翼和紅色雙尾翼。
    pal: { k: '#172034', d: '#45565c', a: '#77828b', s: '#abb9c1',
      l: '#e7ece1', e: '#235b81', c: '#79cced', r: '#cb3d48', y: '#d3a85a' },
    nose: [
      '', '.......k', '.......s', '......ks', '......kl', '.....kls',
      '.....kls', '.....ksc', '....ksce', '....ksee', '....ksdc',
    ],
    body: [
      '....kse', '....kse', '...klsd', '..klsec', '.klasee', 'kskdklk',
      'kskdksl', 'kskdksl', 'kskdksl', 'klsdksa', 'ksadksa', 'ksadksa',
      'ksadksa', 'ksadksa', 'ksskkka', '.kdd.ka', '.kkk.kk',
    ],
    wing: [
      '', '', '', '..........kkkkkkk', '........kkllsssak', '......kklssasssak',
      '....kklssassssaak', '..kklsssasssasaak', '.klsssaaassasaaak', '.ksaaaaassasaakk.',
      '..kssssssaaakk...', '...kkkkkkkkk.....', '.........kkk.....',
    ],
    tail: [
      '......kk..kd', '.....krk.ksa', '....klrk.sda', '...ksrrkksda', '.kklsrasdkda',
      '.kssaasdkkda', '.kaaadkkykka', '..kkkk..kkka', '.........kkk',
    ],
  },
  spitfire: {
    // 橢圓翼、橄欖綠與灰褐迷彩、淺藍座艙。
    pal: { k: '#17231e', d: '#3f5039', a: '#64704b', s: '#9b9670', l: '#c5c4a0',
      m: '#7b684e', c: '#94d8dc', e: '#357b87', r: '#b84241', y: '#e5bd62' },
    nose: [
      '', '.......k', '......kr', '..kkkkkr', '..ydddkr', '......kr',
      '......ks', '.....kls', '.....ksa', '.....kma', '.....ksa',
    ],
    body: [
      '....ksa', '....kma', '....ksc', '....kae', '....kee', '....kee',
      '....kse', '....kda', '....ksa', '....kam', '....kam', '.....ks',
      '.....ks', '.....kd', '.....ks', '.....kd', '......k',
    ],
    wing: [
      '', '', '...........kkkkkk', '.......kkkkllssak', '....kkkllsaammmak',
      '..kklssaayaaamaak', '.klssaayesaaaamak', 'klssaayrrsammmmak', 'kasaadayaaasmmmak',
      '.kmaadaaasssmmaak', '..kmmaaasssaadkk.', '....kkkmaaadkk...', '.......kkkk......',
    ],
    tail: [
      '..........kd', '.........ksa', '.......kksaa', '.....kklssad', '....ksaamsas',
      '....kammasas', '.....kkkksad', '.........ksd', '..........kk',
    ],
  },
  p38: {
    // 雙螺旋槳、中央座艙與連接平尾的長尾樑。
    pal: { k: '#152436', d: '#445d73', a: '#6e8eaa', s: '#adbdc3', l: '#e3ede5',
      y: '#e8c761', c: '#8adadd', e: '#28789c', r: '#d44d41' },
    nose: [
      '', '', '.......k', '......kl', '.....kls', '.....kss',
      '....klsa', '....klsa', '....kssy', '....ksas', '....ksac',
    ],
    body: [
      '...kssy', '...ksac', '...ksce', '...kace', '...ksee', '...ksee',
      '...kssy', '...kssa', '...kssa', '...kssa', '....ksa', '....ksa',
      '.....kd', '......k', '......d', '......a', '......d',
    ],
    wing: [
      '.......kkk.......', '....kkkkrkkkk....', '....yaddrdady....', '.......ksk.......',
      '......klsak......', '...kkkklsskkkkkkk', '.kklssklssksllssk', 'klsslskslaklssask',
      'ksssskkslakssaaak', 'kssaakaslaksaaak.', '.kkkkkkslakkkkk..', '......kslak......',
      '......kslak......', '......kslak......', '.......kak.......',
    ],
    tail: [
      '.ksak.......', '.ksak.......', '.ksak.......', '.klsk.......', '.klskkkkkkkk',
      '.klsksllllss', '.ksaksaaaaaa', '.kskkkkkkkkk', '..kk........',
    ],
  },
  f4u: {
    // 圓形引擎罩、深海藍蒙皮與反鷗翼的折角。
    pal: { k: '#101b30', d: '#263d61', a: '#3d5d88', s: '#6286ac', l: '#b3c9da',
      c: '#8adbdf', e: '#257487', y: '#eca241', r: '#b6483a' },
    nose: [
      '', '.......k', '......ky', '.kkkkkky', '.yaddkky', '.....kls',
      '....klss', '....klsa', '....ksaa', '....ksaa', '....kdad',
    ],
    body: [
      '...ksaa', '...kdaa', '...ksac', '...ksce', '...ksee', '...ksee',
      '...ksee', '...ksda', '...ksad', '...ksaa', '....ksa', '....ksa',
      '.....ks', '.....ks', '.....ka', '.....kd', '......k',
    ],
    wing: [
      '', '', '', '...kk....kkkkkkkk', '.kkllkkkkkslsaaak', 'klssaaddklsasdaak',
      'ksasaaadklsasddak', 'kssalalaadkaladak', 'ksaalalaadkasddak',
      '.kaasadaadkadddak', '..kkdddaaddaakk..', '....kkkkkkkkk....',
    ],
    tail: [
      '..........kd', '.........ksa', '.......kksaa', '.....kklsaad', '...kklsaasad',
      '...ksaaadssd', '....kkkkddad', '.........ksd', '..........kk',
    ],
  },
  me262: {
    // 冷灰綠上色、獨立翼下噴射艙與暖黃機尾。
    pal: { k: '#1e2929', d: '#3c504b', a: '#597368', s: '#8fa69b', l: '#c2cfb6',
      m: '#8e7658', e: '#316984', c: '#8bd2dc', y: '#d9b551' },
    nose: [
      '', '', '.......k', '......ks', '.....kls', '.....kss',
      '....klsa', '....klda', '....ksma', '....kams', '....kasc',
    ],
    body: [
      '...kams', '...kasc', '...ksce', '...ksee', '...ksee', '...ksee',
      '...ksda', '...kasm', '...kasm', '...kams', '...kmas', '....kss',
      '....ksa', '.....ka', '.....kd', '.....ky', '......k',
    ],
    wing: [
      '', '', '', '..........kkkkkkk', '........kssklsmak', '.......ksladklmsk',
      '.....kklsssdklsmk', '....klsklsadklsak', '...klsaklsadksmak', '..klsmaklsdkmsmak',
      '.klsmsakssdkamsak', '.kssmmakssdkmaak.', '..kkkkkkddkkkkk..', '.......kyyk......',
      '.......kkkk......',
    ],
    tail: [
      '..........ka', '.........ksa', '........ksad', '......kklssd', '....kklsssaa',
      '....kssmaasy', '....kaammady', '.....kkkkkdy', '..........kk',
    ],
  },
  f86: {
    // 圓形機首進氣口、鋁色後掠翼和黃黑識別帶。
    pal: { k: '#192330', d: '#405169', a: '#677e96', s: '#a1adba', l: '#e6eceb',
      c: '#6ad5e2', e: '#25738f', y: '#ffd143', r: '#d7503c' },
    nose: [
      '', '', '......kk', '.....kll', '....klyk', '....krya',
      '....krls', '....klss', '....klsa', '....ksac', '....ksce',
    ],
    body: [
      '...kssy', '...ksac', '...ksce', '...ksee', '...ksee', '...ksee',
      '...ksas', '...ksas', '...kssa', '...kssa', '...ksaa', '....ksa',
      '....ksa', '.....ks', '.....kd', '.....ka', '......k',
    ],
    wing: [
      '', '', '', '...........kkkkkk', '.........kklsssak', '........klsssaaak',
      '......kklssassask', '....kklssyaassask', '..kklsskyyasssaak', '.klssskyysssasaak',
      '.kssskyyssaassaak', '..ksskysaasaaaak.', '...kkksaaakkkkk..', '......kkkkk......',
    ],
    tail: [
      '..........ks', '.........kls', '.......kklss', '.....kklssas', '....klsssasy',
      '....kssaasky', '.....kkkaaky', '........kkrk', '..........kk',
    ],
  },
  mirage3: {
    // 尖機鼻、無平尾的巨大三角翼和沙漠灰褐塗裝。
    pal: { k: '#272532', d: '#514c51', a: '#7d6d5c', s: '#b0a08a', l: '#eed4a4',
      m: '#9b825c', c: '#86d5df', e: '#28577a', y: '#dede8e', r: '#a75248' },
    nose: [
      '.......k', '.......s', '......kd', '......ks', '......ls', '.....kls',
      '.....ksa', '.....ksa', '....kssc', '....ksce', '....ksee',
    ],
    body: [
      '...kasc', '...ksce', '...ksee', '..klsee', '..kdkea', '..kdksa',
      '..kskma', '..ksmms', '..ksmas', '..kamas', '..kamms', '..kamms',
      '..kamad', '...ksad', '...ksad', '...kdkd', '....kdd',
    ],
    wing: [
      '', '..............kkk', '.............klsd', '............klsad', '...........klsadm',
      '..........klsadm.', '.........klsadm..', '........klsaaamk.', '.......klsasmamk.',
      '......klsasmaamk.', '.....klsasmaaamk.', '....klsasmsamamk.', '...klsasmsamamka.',
      '..klsasmasamamka.', '.klsasmasakkkkk..',
    ],
    tail: [
      '.........ksd', '.......kklsd', '.....kklssda', '...kklssdkda', '.kklsaadrsda',
      'kkkkkkkkrsda', '........kyaa', '.........kdk', '..........kk',
    ],
  },
  b2: {
    // 無垂直尾翼的飛翼、寬翼尖和鋸齒後緣。
    pal: { k: '#151a2a', d: '#303b52', a: '#4a5871', s: '#657994', l: '#a5b9cc',
      m: '#384960', e: '#295e72', c: '#75b9c4', y: '#bb9b5c' },
    nose: [
      '', '', '', '', '', '', '.......k', '......kl', '....kkls', '..kklsac', 'kklsadce',
    ],
    body: [
      'kklsadc', 'klsadce', 'lsaadce', 'saaasdd', 'saakddd', 'sadkada',
      'sadksda', 'sadkada', 'sadmada', 'sadmada', 'saaadda', 'saaadda',
      'saaadka', '.ksadkk', '...kdak', '.....kd', '......k',
    ],
    wing: [
      '.............kkkk', '...........kklssa', '.........kklssada', '.......kklssaadaa',
      '.....kklssaddadad', '...kklssaddaddada', '.kklssadadaddaaad', 'klssadaadaddkdaad',
      'kssadadaadadkdaad', '.ksddaaadaddkdaad', '..kk.kaadddkdaad', '.....kkkkddkdaad',
      '..........kkddad', '............kkad', '..............kk',
    ],
    tail: [
      '...klsaddada', '....kkkaddaa', '.......kdada', '.........kad', '..........kk',
    ],
  },
};

const PLANE_W = 34, PLANE_H = 30;
const planeCache = new Map();
A.part = (type, id) => {
  const parts = G.D.PARTS[type];
  const part = G.D.LOOK_PARTS[type].find(p => p.id === id) || parts.find(p => p.id === id) || parts[0];
  const key = 'pt_' + part.id;
  if (cache[key]) return cache[key];
  const model = MODEL_ART[part.model];
  const [pal, half] = model ? [model.pal, model[type]] : PART_ART[part.id];
  const rows = type === 'wing' ? half : half.map(row => row + [...row].reverse().join(''));
  return A.sprite(rows, pal, key);
};
A.plane = lo => {
  const key = [lo.nose, lo.body, lo.wing, lo.tail].join(':');
  if (planeCache.has(key)) return planeCache.get(key);
  const c = document.createElement('canvas'); c.width = PLANE_W; c.height = PLANE_H;
  const x = c.getContext('2d'), wing = A.part('wing', lo.wing);
  x.drawImage(wing, 0, 9);
  x.save(); x.translate(PLANE_W, 0); x.scale(-1, 1); x.drawImage(wing, 0, 9); x.restore();
  const tail = A.part('tail', lo.tail), body = A.part('body', lo.body), nose = A.part('nose', lo.nose);
  x.drawImage(tail, (PLANE_W - tail.width) / 2, 21);
  x.drawImage(body, (PLANE_W - body.width) / 2, 9);
  x.drawImage(nose, (PLANE_W - nose.width) / 2, 0);
  planeCache.set(key, c);
  if (planeCache.size > 64) planeCache.delete(planeCache.keys().next().value);
  return c;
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
