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
A.enemy = (id, def) => def.kind === 'dummy' ? A.dummy() : def.kind === 'px' ? A.mob(id) : A.sprite(def.kind === 'dog' ? A.DOG : A.CAT, def.pal, 'en_' + id);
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
  const model = MODEL_ART[part.model];
  const key = 'pt_' + (model ? part.model + '-' + type : part.id);
  if (cache[key]) return cache[key];
  const [pal, half] = model ? [model.pal, model[type]] : PART_ART[part.id];
  const rows = type === 'wing' ? half : half.map(row => row + [...row].reverse().join(''));
  return A.sprite(rows, pal, key);
};
// 第 18 輪：傭兵飛機＝同一組像素圖，外框保留、其餘依亮度重新上色成鐵灰＋金
const mercCache = new Map();
A.mercPlane = (lo, n = 0) => {
  const key = [n, lo.nose, lo.body, lo.wing, lo.tail].join(':');
  if (mercCache.has(key)) return mercCache.get(key);
  const src = A.plane(lo), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const img = x.getImageData(0, 0, c.width, c.height), d = img.data, M = G.D.MERC.color[n];
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
    if (l < 0.16) continue;   // 外框
    const [a, b, k] = l < 0.62 ? [M.dark, M.mid, (l - 0.16) / 0.46] : [M.mid, M.hi, (l - 0.62) / 0.38];
    for (let j = 0; j < 3; j++) d[i + j] = a[j] + (b[j] - a[j]) * k;
  }
  x.putImageData(img, 0, 0);
  mercCache.set(key, c);
  return c;
};
// 第 22 輪：死靈召喚物＝整架漂白的小飛機
const boneCache = {};
A.bonePlane = model => {
  if (boneCache[model]) return boneCache[model];
  const src = A.plane(Object.fromEntries(G.D.PART_TYPES.map(({ k }) => [k, `${model}-${k}`]))), c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
  const x = c.getContext('2d'); x.drawImage(src, 0, 0);
  const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
    if (l < 0.1) continue;   // 外框（SR-71 本來就很黑，門檻比傭兵低）
    const v = Math.min(255, 175 + l * 130); d[i] = v; d[i + 1] = v; d[i + 2] = Math.min(255, v + 8);
  }
  x.putImageData(img, 0, 0);
  return boneCache[model] = c;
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
// 第 14 輪：木頭人（稻草頭、木頭身體、橫木手臂、胸口靶心）
A.DUMMY = [
  '......kkkk......',
  '.....kyyyyk.....',
  '....kyyhyyyk....',
  '....kykyykyk....',
  '....kyyyyyyk....',
  '.....kyyyyk.....',
  '......kddk......',
  'kkkkkkkddkkkkkkk',
  'kwwwwwwwwwwwwwwk',
  'kkkkkkwwwwkkkkkk',
  '.....kwrrwk.....',
  '.....krwwrk.....',
  '.....krwrrk.....',
  '.....kwrrwk.....',
  '.....kwwwwk.....',
  '.....kwwwwk.....',
  '......kddk......',
  '......kddk......',
  '......kddk......',
  '....kkkddkkk....',
  '...kddddddddk...',
  '...kkkkkkkkkk...',
];
A.dummy = () => A.sprite(A.DUMMY, { y: '#e8c86a', h: '#c9a24a', w: '#b07a42', d: '#7a5128', r: '#e8303a' }, 'dummy');
A.crown = () => A.sprite(A.CROWN, null, 'crown');
// 《貓狗裝盔甲》Boss 圖：G.BOSS_PIXELS[id] = [寬, 高, base64 RGBA]
A.boss = id => {
  const key = 'boss_' + id; if (cache[key]) return cache[key];
  const [w, h, raw] = G.BOSS_PIXELS[id];
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  c.getContext('2d').putImageData(new ImageData(Uint8ClampedArray.from(atob(raw), ch => ch.charCodeAt(0)), w, h), 0, 0);
  return (cache[key] = c);
};

// 俯瞰地景在低解析度畫布畫好，捲軸沿用地面的兩倍像素比例。
function sceneryBrush(ctx) {
  const rect = (color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
  const poly = (color, points) => {
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.closePath(); ctx.fill();
  };
  const oval = (color, x, y, rx, ry) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); };
  return { rect, poly, oval };
}
function shrub({ rect }, x, y) {
  rect('#273d31', x + 1, y + 1, 5, 4);
  rect('#466748', x, y, 5, 4); rect('#709158', x + 1, y, 2, 2);
}
function house({ rect, poly }, x, y, w, roof) {
  rect('#3c332b99', x + 2, y + 4, w, 9);
  rect('#c6ac85', x + 1, y + 5, w - 2, 6); rect('#7d6856', x + w - 3, y + 6, 2, 5);
  poly(roof, [x, y + 5, x + 2, y, x + w - 2, y, x + w, y + 5]);
  rect('#f2d4a478', x + 2, y, w - 4, 1); rect('#564337', x, y + 5, w, 1);
  rect('#4d6064', x + 3, y + 7, 2, 2); rect('#67513e', x + w - 6, y + 8, 2, 3);
}
function paving({ rect }, x, y, w, h) {
  rect('#5f5e6490', x + 2, y + 2, w, h);
  rect('#a6a79a', x, y, w, h);
  for (let row = 0; row < h; row += 3) {
    rect('#bfc0ae', x, y + row, w, 1);
    for (let col = row % 2 ? 2 : 0; col < w; col += 4) rect('#828c88', x + col, y + row, 1, 1);
  }
}
function animal({ rect }, x, y, pig) {
  rect('#3d443e8c', x + 1, y + 2, 7, 3);
  rect(pig ? '#bb8071' : '#4a3e36', x + 1, y + 3, 1, 2); rect(pig ? '#bb8071' : '#4a3e36', x + 4, y + 3, 1, 2);
  rect(pig ? '#dca393' : '#eee5cc', x, y, 6, 4);
  rect(pig ? '#e9baaa' : '#69544a', x + 5, y + 1, 3, 2);
  rect(pig ? '#bb7f75' : '#69544a', x + 2, y + 1, 2, 2);
  rect(pig ? '#f4cfb3' : '#e0bd9d', x + 7, y + 2, 1, 1);
  rect('#433f3b', x + 6, y + 1, 1, 1);
}

const SCENERY_ART = {
  taipei101(p) {
    const { rect, poly } = p;
    paving(p, 7, 28, 39, 10); shrub(p, 7, 29); shrub(p, 40, 29);
    poly('#36495290', [21, 32, 33, 30, 49, 37, 31, 38]);
    rect('#57676c', 17, 30, 19, 5); rect('#d2c6a8', 17, 30, 19, 1);
    rect('#587d7b', 22, 27, 10, 6); rect('#b4dbcb', 23, 28, 1, 4); rect('#27575e', 29, 28, 2, 4);
    for (let section = 7; section >= 0; section--) {
      const y = 6 + section * 3, inset = Math.floor((7 - section) / 3), left = 19 + inset, right = 35 - inset;
      poly('#395f67', [left, y, right, y, right - 2, y + 3, left + 2, y + 3]);
      rect('#82c3b4', left + 1, y + 1, right - left - 2, 1); rect('#3f8d88', left + 3, y + 2, right - left - 6, 1);
      rect('#bde0cd', left + 2, y, 1, 2); rect('#20464e', right - 3, y + 1, 1, 2);
    }
    rect('#b7cabd', 26, 0, 1, 5); rect('#4e8a83', 24, 4, 5, 3); rect('#c9e3cb', 25, 4, 2, 1);
  },
  eiffel(p) {
    const { rect, poly } = p;
    paving(p, 5, 30, 43, 8); shrub(p, 5, 26); shrub(p, 44, 26);
    poly('#3c352b80', [15, 33, 35, 31, 49, 37, 32, 38]);
    poly('#574333', [12, 34, 20, 23, 23, 13, 25, 4, 28, 4, 30, 13, 33, 23, 41, 34, 35, 34, 30, 29, 27, 28, 23, 29, 18, 34]);
    poly('#b28d62', [15, 33, 22, 22, 25, 13, 26, 5, 27, 5, 29, 15, 31, 23, 37, 33, 35, 33, 31, 27, 22, 27, 17, 33]);
    for (const [x, y, width] of [[22, 13, 9], [19, 21, 15], [17, 26, 19]]) {
      rect('#604838', x, y, width, 2); rect('#e0b57b', x, y, width, 1);
    }
    poly('#674e3e', [24, 15, 29, 20, 28, 20, 23, 16]); poly('#674e3e', [29, 15, 24, 20, 25, 20, 29, 16]);
    rect('#9a7958', 26, 1, 1, 4);
  },
  colosseum(p) {
    const { rect, oval } = p;
    paving(p, 3, 27, 45, 10);
    oval('#625249', 27, 30, 23, 8); oval('#ad8b66', 25, 24, 22, 12);
    oval('#e4bd88', 25, 18, 22, 11); oval('#8d684e', 25, 18, 16, 7); oval('#c6a077', 25, 20, 12, 4);
    rect('#a6805d', 5, 23, 41, 6);
    for (let x = 8; x < 45; x += 5) {
      rect('#614e41', x, 25, 2, 4); rect('#d6ac7b', x - 1, 24, 4, 1);
      rect('#86644c', x, 31, 2, 3);
    }
    rect('#c5a17a', 8, 29, 35, 1); rect('#caa77f', 35, 10, 8, 3); rect('#caa77f', 41, 13, 5, 3);
    rect('#f0c99a', 10, 12, 11, 1); rect('#a38261', 31, 14, 5, 1);
  },
  bigBen(p) {
    const { rect, poly, oval } = p;
    paving(p, 4, 28, 45, 10);
    rect('#806b58', 8, 23, 27, 10); rect('#c2a57e', 7, 22, 28, 9);
    poly('#51535c', [6, 23, 10, 19, 34, 19, 38, 23]);
    for (let x = 9; x < 32; x += 4) { rect('#6c655c', x, 25, 2, 5); rect('#ddc5a0', x - 1, 25, 1, 5); }
    rect('#7e6d54', 28, 12, 13, 23); rect('#cdb38b', 28, 12, 10, 22); rect('#e8cea1', 29, 13, 1, 20);
    poly('#4e5159', [28, 12, 30, 8, 32, 7, 34, 3, 36, 7, 38, 8, 41, 12]);
    rect('#b79e7a', 34, 1, 1, 3); rect('#f0dbb2', 29, 12, 10, 1);
    oval('#756957', 34, 18, 4, 4); oval('#f3e6c6', 34, 18, 3, 3);
    rect('#4e4f59', 34, 16, 1, 3); rect('#4e4f59', 34, 18, 2, 1);
    for (let x = 31; x < 37; x += 3) rect('#8b785f', x, 24, 1, 7);
  },
  tajMahal(p) {
    const { rect, poly, oval } = p;
    rect('#5f754c', 3, 19, 46, 20); paving(p, 6, 21, 40, 12);
    rect('#c0ae89', 22, 26, 8, 15); rect('#549696', 23, 28, 6, 13);
    for (const x of [7, 14, 33, 40]) { shrub(p, x, 33); }
    rect('#cbc4b2', 14, 16, 24, 11); rect('#ede1c6', 15, 17, 22, 7); rect('#fff1d3', 14, 16, 24, 2);
    poly('#8f8f88', [23, 25, 23, 20, 26, 17, 29, 20, 29, 25]); rect('#c7ba9f', 24, 22, 4, 3);
    oval('#e8dbbf', 26, 13, 8, 6); poly('#fdf0d2', [18, 14, 21, 9, 26, 6, 27, 8, 24, 10, 21, 15]);
    rect('#9b8a70', 26, 3, 1, 4); rect('#fff1d3', 19, 15, 14, 1);
    for (const [x, y] of [[8, 14], [12, 11], [37, 11], [41, 14]]) {
      rect('#c5bba5', x, y, 3, 13); rect('#f9edda', x, y + 2, 1, 10); rect('#d3c1a7', x - 1, y, 5, 2); rect('#f5e8ce', x + 1, y - 2, 1, 2);
    }
  },
  giza({ rect, poly }) {
    poly('#c6a36e', [2, 25, 14, 15, 44, 16, 51, 27, 46, 38, 13, 40, 3, 33]);
    for (const [x, y, w] of [[34, 10, 13], [41, 17, 9], [19, 5, 19]]) {
      poly('#82624365', [x, y + w, x + w, y + w - 2, x + w + 7, y + w + 3, x + 3, y + w + 7]);
      poly('#e7c48b', [x, y, x - w + 2, y + w, x + 4, y + w + 6]);
      poly('#b68b56', [x, y, x + w - 2, y + w, x + 4, y + w + 6]);
      for (let step = 3; step < w; step += 3) rect('#947047', x + 2, y + step + 2, step - 2, 1);
    }
    rect('#d9b783', 12, 30, 6, 1); rect('#e3c598', 27, 34, 8, 1);
  },
  sydneyOpera({ rect, poly }) {
    poly('#4e8395', [2, 12, 48, 11, 51, 20, 49, 39, 6, 39, 1, 28]);
    rect('#6ea4ac', 5, 30, 9, 1); rect('#79aab0', 40, 33, 8, 1); rect('#3f7489', 29, 37, 10, 1);
    poly('#b8a290', [8, 33, 10, 24, 24, 22, 40, 24, 46, 32, 39, 35]);
    rect('#7b726d', 11, 28, 32, 3); rect('#d8c7ad', 11, 32, 33, 1);
    for (const [x, y, w] of [[13, 17, 11], [22, 11, 15], [32, 15, 13]]) {
      poly('#96a3a2', [x - 3, y + 12, x + 1, y + 5, x + 6, y, x + w, y + 11, x + w - 2, y + 13]);
      poly('#f2e7cd', [x - 3, y + 11, x + 1, y + 5, x + 6, y, x + 9, y + 6, x + 5, y + 10]);
      poly('#d9d6c5', [x + 1, y + 10, x + 7, y + 2, x + w - 2, y + 11]);
    }
  },
  statueOfLiberty(p) {
    const { rect, poly } = p;
    poly('#557f8d', [4, 24, 17, 20, 48, 23, 51, 34, 42, 39, 10, 39, 3, 35]);
    poly('#809c68', [9, 30, 14, 26, 38, 25, 46, 30, 41, 36, 13, 36]); paving(p, 17, 28, 20, 8);
    rect('#918578', 21, 23, 11, 10); rect('#d0b89b', 21, 23, 8, 9); rect('#e5d1ae', 19, 23, 14, 2);
    poly('#3e736d', [23, 13, 25, 11, 30, 13, 32, 22, 21, 22]);
    poly('#74ab95', [22, 22, 24, 14, 22, 14, 18, 7, 19, 6, 24, 12, 28, 13, 30, 16, 26, 21]);
    rect('#8bc0a7', 25, 8, 5, 5); rect('#449185', 24, 8, 7, 1); rect('#abd4b4', 25, 6, 1, 2);
    rect('#abd4b4', 27, 5, 1, 3); rect('#abd4b4', 29, 6, 1, 2);
    rect('#9ac1a3', 29, 14, 3, 4); rect('#ad8256', 17, 5, 3, 2); rect('#edbc60', 18, 2, 2, 3);
  },
  pisa(p) {
    const { rect, poly } = p;
    rect('#819063', 5, 25, 43, 12); paving(p, 9, 29, 36, 10); shrub(p, 40, 26);
    poly('#5b584c73', [18, 31, 31, 31, 41, 36, 29, 37]);
    for (let level = 6; level >= 0; level--) {
      const y = 5 + level * 4, x = 24 - Math.floor(level * 1.1);
      rect('#b1a28c', x, y, 14, 5); rect('#f1dfc2', x, y + 1, 10, 4); rect('#faf0d6', x - 1, y + 4, 16, 1);
      for (let i = 1; i < 13; i += 3) rect('#8f8170', x + i, y + 2, 1, 2);
    }
    rect('#cdbda3', 25, 2, 12, 5); rect('#f3e3c5', 24, 2, 14, 1); rect('#887e6c', 28, 3, 1, 2); rect('#887e6c', 32, 3, 1, 2);
  },
  village(p) {
    const { rect } = p;
    rect('#a58e67', 3, 15, 47, 5); rect('#ae966d', 23, 4, 6, 36);
    rect('#cbb084', 3, 15, 47, 1); rect('#c9b087', 23, 5, 1, 35);
    house(p, 5, 5, 14, '#9b654b'); house(p, 31, 5, 15, '#687c78');
    house(p, 7, 23, 13, '#b58354'); house(p, 31, 24, 16, '#a55e47');
    for (const [x, y] of [[2, 10], [4, 22], [15, 34], [44, 18], [46, 7], [44, 34]]) shrub(p, x, y);
    rect('#6a6152', 24, 21, 3, 3); rect('#94b6ae', 25, 21, 1, 1);
  },
  garden(p) {
    const { rect, oval } = p;
    paving(p, 4, 5, 44, 32);
    for (const [x, y, flower] of [[8, 8, '#d9ac63'], [29, 8, '#a99bb8'], [8, 25, '#ae9db9'], [29, 25, '#ddbc81']]) {
      rect('#3f5f43', x, y, 15, 8); rect('#73965e', x + 1, y + 1, 13, 6);
      for (let j = 1; j < 7; j += 2) for (let i = 2; i < 13; i += 3) rect(flower, x + i, y + j, 1, 1);
    }
    oval('#dcd4b8', 26, 21, 7, 4); oval('#629f9f', 26, 21, 5, 3); rect('#d2e8cd', 26, 18, 1, 4);
    for (const [x, y] of [[4, 4], [44, 4], [4, 34], [44, 34]]) shrub(p, x, y);
  },
  manor(p) {
    const { rect, poly } = p;
    paving(p, 10, 23, 32, 16); rect('#71805d', 11, 31, 30, 6);
    rect('#434548', 7, 9, 37, 16); rect('#948c7e', 7, 10, 10, 14); rect('#aca090', 17, 11, 24, 12);
    poly('#667074', [5, 11, 12, 4, 22, 7, 24, 11, 17, 10, 16, 14]);
    poly('#767875', [28, 10, 36, 4, 40, 6, 47, 12, 42, 12, 42, 18, 35, 15, 33, 10]);
    rect('#48484a', 21, 12, 8, 5); rect('#514e4d', 23, 18, 5, 7);
    for (const x of [9, 14, 32, 37]) { rect('#635e56', x, 15, 2, 4); rect('#dad0b4', x, 14, 3, 1); }
    for (const [x, y] of [[9, 22], [35, 22], [4, 26], [40, 27], [16, 32], [30, 34]]) shrub(p, x, y);
    rect('#aaa394', 6, 28, 10, 2); rect('#827a6f', 36, 29, 11, 2); rect('#b9af9e', 17, 29, 3, 2);
  },
  farm(p) {
    const { rect } = p;
    rect('#8b7452', 3, 4, 20, 15); rect('#b49e61', 4, 5, 18, 13);
    for (let x = 5; x < 21; x += 3) { rect('#866e4c', x, 6, 1, 11); rect('#d9bc6f', x + 1, 6, 1, 11); }
    house(p, 29, 5, 17, '#aa5f45'); rect('#695241', 34, 12, 5, 4);
    rect('#70915d', 4, 23, 42, 15);
    rect('#d4b086', 4, 22, 43, 1); rect('#d4b086', 4, 37, 43, 1); rect('#c6ab84', 25, 22, 1, 16);
    for (let x = 4; x < 48; x += 7) { rect('#8f7456', x, 21, 1, 3); rect('#8f7456', x, 36, 1, 3); }
    animal(p, 7, 26, false); animal(p, 16, 31, false); animal(p, 29, 26, true); animal(p, 38, 31, true);
  },
  city(p) {
    const { rect } = p;
    rect('#aaa495', 4, 5, 44, 32);
    rect('#505864', 3, 23, 46, 7); rect('#505864', 24, 3, 7, 37);
    for (let x = 4; x < 49; x += 4) rect('#b7b197', x, 26, 2, 1);
    for (let y = 4; y < 39; y += 4) rect('#b7b197', 27, y, 1, 2);
    for (const [x, y, w, h, top] of [[7, 7, 12, 13, '#8097a5'], [34, 9, 10, 11, '#c5a88d'], [7, 31, 12, 6, '#a1a48f'], [34, 30, 11, 8, '#728d9b']]) {
      rect('#46535b80', x + 2, y + 2, w + 1, h + 1); rect(top, x, y, w, h);
      rect('#c6cdc3', x, y, w, 1); rect('#586c77', x, y + h - 2, w, 2);
      for (let i = 2; i < w - 1; i += 3) for (let j = 3; j < h - 2; j += 3) rect('#c4d1cb', x + i, y + j, 1, 1);
    }
  },
  school(p) {
    const { rect, oval } = p;
    paving(p, 4, 8, 44, 28);
    house(p, 7, 7, 38, '#916b59'); house(p, 7, 13, 10, '#9d755d'); house(p, 35, 13, 10, '#9d755d');
    rect('#d7bfa5', 23, 8, 6, 8); oval('#f2e1b8', 26, 11, 2, 2); rect('#6b6055', 26, 10, 1, 2);
    oval('#b38472', 26, 30, 17, 9); oval('#d0a28c', 26, 30, 15, 7); oval('#b78977', 26, 30, 14, 6);
    rect('#78945f', 15, 26, 22, 8); rect('#d3ceb0', 26, 26, 1, 8); rect('#d3ceb0', 15, 26, 22, 1);
    rect('#d3ceb0', 15, 33, 22, 1); shrub(p, 4, 24); shrub(p, 43, 24);
  },
};

A.scenery = id => {
  const key = 'scenery_' + id;
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = 52; c.height = 42;
  SCENERY_ART[id](sceneryBrush(c.getContext('2d')));
  return (cache[key] = c);
};
})();
