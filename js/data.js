// 飛機旅行 — 數值、名稱集中在這裡
window.G = window.G || {};
(function () {
const D = G.D = {};
D.DONATE_URL = 'https://www.paypal.com/paypalme/doge9687';
D.SECRET_CODE = '7777777';        // 神秘模式：火力直接滿級、愛心補滿、全部部件解鎖
D.SECRET_MONEY = 999999999;       // 第 11 輪：神秘碼再送台幣
D.SAVE_KEY = 'pawsky_v1';
D.NAME_MAX = 12;                  // 中文算 2、英文算 1

D.W = 240; D.H = 400;             // 邏輯解析度（像素放大顯示）
D.PLAYER = { fire: 0.16, inv: 1.4, dodgeInv: 0.4 };   // fire＝攻速 100% 時的射擊間隔（秒）
D.DODGE_MIN = 1; D.DODGE_MAX = 50;   // 閃避率上下限（%）

// 第 3 輪：飛機部件。nose 機頭＝子彈傷害、body 機身＝愛心數、wing 翅膀＝速度、tail 尾翼＝閃避率
//   need＝要先通過第幾關才解鎖（0＝一開始就有）；art.js 依部件 id 選擇像素圖
D.PART_TYPES = [
  { k: 'nose', n: '機頭', stat: '速度、閃避', i: '💥' },
  { k: 'body', n: '機身', stat: '最大HP（愛心）', i: '❤' },
  { k: 'wing', n: '翅膀', stat: '速度', i: '💨' },
  { k: 'tail', n: '尾翼', stat: '閃避', i: '🌀' },
];
D.PARTS = {
  nose: [
    { id: 'n1', critDmg: 150, price: 0, n: '標準機頭', dmg: 10, need: 0 },
    { id: 'n2', critDmg: 165, price: 8000, n: '尖刺機頭', dmg: 14, need: 1 },
    { id: 'n3', critDmg: 180, price: 30000, n: '雙管機頭', dmg: 18, need: 3 },
    { id: 'n4', critDmg: 200, price: 90000, n: '巨砲機頭', dmg: 24, need: 6 },
    // 第 8 輪：每個部位再 6 組
    { id: 'n5', critDmg: 210, price: 160000, n: '紅尖螺旋槳', dmg: 28, need: 8 },
    { id: 'n6', critDmg: 220, price: 260000, n: '競速尖錐', dmg: 32, need: 10 },
    { id: 'n7', critDmg: 230, price: 420000, n: '加特林機頭', dmg: 37, need: 12 },
    { id: 'n8', critDmg: 240, price: 680000, n: '黑鳥長鼻', dmg: 42, need: 14 },
    { id: 'n9', critDmg: 250, price: 1100000, n: '側衛雷達罩', dmg: 48, need: 17 },
    { id: 'n10', critDmg: 270, price: 1800000, n: '星辰光錐', dmg: 55, need: 20 },
  ],
  body: [
    { id: 'b1', price: 0, n: '輕型機身', hearts: 3, need: 0 },
    { id: 'b2', price: 8000, n: '標準機身', hearts: 4, need: 1 },
    { id: 'b3', price: 30000, n: '裝甲機身', hearts: 5, need: 3 },
    { id: 'b4', price: 90000, n: '要塞機身', hearts: 6, need: 6 },
    // 第 8 輪：每個部位再 6 組
    { id: 'b5', price: 160000, n: '噴火機身', hearts: 7, need: 8 },
    { id: 'b6', price: 260000, n: '競速機身', hearts: 7, need: 10 },
    { id: 'b7', price: 420000, n: '疣豬裝甲', hearts: 8, need: 12 },
    { id: 'b8', price: 680000, n: '黑鳥機身', hearts: 8, need: 14 },
    { id: 'b9', price: 1100000, n: '側衛機身', hearts: 9, need: 17 },
    { id: 'b10', price: 1800000, n: '星辰機身', hearts: 10, need: 20 },
  ],
  wing: [
    { id: 'w1', atk: 100, price: 0, n: '直翼', speed: 120, need: 0 },
    { id: 'w2', atk: 110, price: 8000, n: '後掠翼', speed: 150, need: 1 },
    { id: 'w3', atk: 125, price: 30000, n: '三角翼', speed: 180, need: 3 },
    { id: 'w4', atk: 140, price: 90000, n: '噴射翼', speed: 210, need: 6 },
    // 第 8 輪：每個部位再 6 組
    { id: 'w5', atk: 150, price: 160000, n: '橢圓翼', speed: 220, need: 8 },
    { id: 'w6', atk: 160, price: 260000, n: '競速後掠翼', speed: 230, need: 10 },
    { id: 'w7', atk: 170, price: 420000, n: '疣豬直翼', speed: 240, need: 12 },
    { id: 'w8', atk: 180, price: 680000, n: '黑鳥三角翼', speed: 250, need: 14 },
    { id: 'w9', atk: 190, price: 1100000, n: '側衛切角翼', speed: 260, need: 17 },
    { id: 'w10', atk: 205, price: 1800000, n: '前掠星翼', speed: 275, need: 20 },
  ],
  tail: [
    { id: 't1', crit: 5, price: 0, n: '標準尾翼', dodge: 1, need: 0 },
    { id: 't2', crit: 10, price: 8000, n: 'V型尾翼', dodge: 10, need: 1 },
    { id: 't3', crit: 15, price: 30000, n: '雙垂尾', dodge: 25, need: 3 },
    { id: 't4', crit: 20, price: 90000, n: '幻影尾翼', dodge: 50, need: 6 },
    // 第 8 輪：每個部位再 6 組
    { id: 't5', crit: 25, price: 160000, n: '橢圓尾翼', dodge: 30, need: 8 },
    { id: 't6', crit: 30, price: 260000, n: '競速尾翼', dodge: 35, need: 10 },
    { id: 't7', crit: 35, price: 420000, n: '雙垂直尾', dodge: 40, need: 12 },
    { id: 't8', crit: 40, price: 680000, n: '黑鳥斜尾', dodge: 45, need: 14 },
    { id: 't9', crit: 45, price: 1100000, n: '側衛雙尾', dodge: 50, need: 17 },
    { id: 't10', crit: 50, price: 1800000, n: '星辰尾翼', dodge: 50, need: 20 },
  ],
};
// 機型外觀同時用於裝備與外觀庫。statsFrom 指定新部件沿用的裝備階級。
D.PART_MODELS = [
  { id: 'a10a', n: 'A-10A 雷霆二式', gear: 7 },
  { id: 'sr71', n: 'SR-71 黑鳥', gear: 8 },
  { id: 'f14', n: 'F-14 熊貓式', gear: 9 },
  { id: 'spitfire', n: 'Spitfire 噴火式', gear: 5 },
  { id: 'p38', n: 'P-38 閃電', gear: 11, statsFrom: 5 },
  { id: 'f4u', n: 'F4U 海盜式', gear: 12, statsFrom: 6 },
  { id: 'me262', n: 'Me 262 燕式', gear: 13, statsFrom: 7 },
  { id: 'f86', n: 'F-86 軍刀', gear: 6 },
  { id: 'mirage3', n: '幻象 III', gear: 14, statsFrom: 9 },
  { id: 'b2', n: 'B-2 幽靈', gear: 10 },
];
D.LOOK_PARTS = Object.fromEntries(D.PART_TYPES.map(type => [type.k, D.PART_MODELS.map(model => ({
  id: `${model.id}-${type.k}`, model: model.id, n: `${model.n} ${type.n}`,
}))]));
for (const type of D.PART_TYPES) {
  const parts = D.PARTS[type.k];
  const prefix = parts[0].id[0], byId = new Map(parts.map(part => [part.id, part]));
  for (const model of D.PART_MODELS) {
    const id = prefix + model.gear;
    const appearance = { n: `${model.n} ${type.n}`, model: model.id };
    const existing = byId.get(id);
    if (existing) Object.assign(existing, appearance);
    else parts.push({ ...byId.get(prefix + model.statsFrom), id, ...appearance });
  }
  parts.sort((a, b) => a.need - b.need);
}
// 第 12 輪：部件只影響速度／愛心／閃避，傷害、攻速、暴率、暴傷固定基礎值（D.BASE_STATS）。
//   只有第 1～5 組有差別，第 6 組以後（含機型外觀部件）數值都等於第 5 組的最高值，純外觀。
D.BASE_STATS = { dmg: 5, atk: 100, crit: 5, critDmg: 150 };
D.PART_TIERS = {
  nose: [{ speedUp: 0, dodgeUp: 0 }, { speedUp: 5, dodgeUp: 1 }, { speedUp: 10, dodgeUp: 2 }, { speedUp: 15, dodgeUp: 3 }, { speedUp: 20, dodgeUp: 5 }],
  body: [{ hearts: 3 }, { hearts: 4 }, { hearts: 5 }, { hearts: 6 }, { hearts: 7 }],
  wing: [{ speed: 120 }, { speed: 135 }, { speed: 150 }, { speed: 165 }, { speed: 180 }],
  tail: [{ dodge: 1 }, { dodge: 5 }, { dodge: 10 }, { dodge: 15 }, { dodge: 20 }],
};
for (const type of D.PART_TYPES) for (const p of D.PARTS[type.k]) {
  const tier = Math.min(5, parseInt(p.id.slice(1), 10)) - 1;
  ['dmg', 'critDmg', 'atk', 'crit', 'speed', 'hearts', 'dodge'].forEach(k => delete p[k]);
  Object.assign(p, D.PART_TIERS[type.k][tier], { tier: tier + 1 });
}
// 第 4 輪：部件加上副能力（機頭 critDmg 暴傷%、翅膀 atk 攻速%、尾翼 crit 暴率%）與 price 商店售價（台幣），need 關卡到了才能買
D.CRIT_MAX = 60;
D.DEFAULT_LOADOUT = { nose: 'n1', body: 'b1', wing: 'w1', tail: 't1', skills: ['A1', 'B1'] };
D.SKILL_SLOTS = 2;          // 第 11 輪：主動技能欄位 3 → 2
D.TREE_MAX = 2;             // 第 11 輪：技能體系最多同時開啟 2 個（S.treeOn）
D.POWER_MAX = 5;
// 第 4 輪：分數改成台幣（D.MONEY 前綴），整備的商店可買部件與「子彈 Power 保底」：每關開局至少這個等級、被打中也不會掉到它以下
D.MONEY = 'NT$';
D.POWER_SHOP = [0, 0, 6000, 20000, 50000, 120000];   // 索引＝保底等級，值＝升到這級的價格
D.STAGE_LEN = 38;                 // 每關幾秒後出 Boss
D.ELITE_HP_MUL = 10;
D.TOUGH_MUL = 0.6;                 // 第 6 輪 ×6 → 第 12 輪 ×1.2 → 第 13 輪基礎傷害 10→5，跟著減半維持擊殺時間
D.BOSS_HP_MUL = 3;                 // 以實際原有血量為基準，精英怪沿用 TOUGH_MUL
D.ELITE_CAP_STAGE = 20; D.ELITE_KILL_T = 1;   // 第 18 輪：第 20 關起精英不再長血，且最多＝本機約 1 秒火力（出現後約 1 秒死）
D.STAGE_HP_STEP = 0.12;            // 第 12 輪：每關敵人血量 +12%（原本 +35%）
D.CLEAR_COUNTDOWN = 5;             // 第 6 輪：過關畫面倒數幾秒自動進下一關

// 敵人：pal＝盔甲配色；kind＝cat/dog 造型；第 3 輪起一般小怪一發就死，elite 精英才看 hp（×ELITE_HP_MUL）
D.ENEMIES = {
  catSoldier: { n: '鐵甲貓兵', kind: 'cat', hp: 3, sp: 55, score: 100, pal: { m: '#ff7a00', l: '#ffc080', f: '#ffb347' }, move: 'down', shoot: 0 },
  dogSoldier: { n: '鐵甲狗兵', kind: 'dog', hp: 4, sp: 45, score: 120, pal: { m: '#00b8d9', l: '#8ff4ff', f: '#c98b4f' }, move: 'zig', shoot: 2.4 },
  catDiver:   { n: '俯衝貓忍', kind: 'cat', hp: 2, sp: 120, score: 150, pal: { m: '#7dff4f', l: '#d4ffbd', f: '#666' }, move: 'dive', shoot: 0 },
  shibaTank:  { n: '重甲柴犬', kind: 'dog', hp: 14, elite: true, sp: 28, score: 400, pal: { m: '#ffd000', l: '#fff3a0', f: '#e8913a' }, move: 'down', shoot: 1.6, big: true },
};

// 第 8 輪：《貓狗裝盔甲》大世界的小怪（像素圖 js/mob-pixels.js，不含比武大會的怪）。kind 'px'＝用那邊的圖；col＝爆炸粒子色
//   一樣一發就死；fly 飛行怪左右擺動、ranged 遠程怪會射擊（子彈還是統一洋紅）
const WM = (n, col, o) => Object.assign({ n, kind: 'px', hp: 1, sp: 50, score: 110, pal: { m: col }, move: 'down', shoot: 0 }, o || {});
Object.assign(D.ENEMIES, {
  slime: WM('黏黏史萊姆', '#64c356', { sp: 42 }),
  shroom: WM('毒蘑菇', '#e08879', { sp: 40 }),
  goblin: WM('抓貓哥布林', '#a39556', { sp: 62 }),
  crow: WM('黑烏鴉', '#8a6a4a', { sp: 85, move: 'zig' }),
  wolf: WM('黑影狼', '#7a6a99', { sp: 78 }),
  ghost: WM('森林幽靈', '#b3e1e8', { sp: 40, move: 'zig', shoot: 2.8 }),
  frog: WM('沼澤毒蛙', '#729f4f', { sp: 55, move: 'hop' }),
  bog: WM('爛泥怪', '#8d6e63', { sp: 32, shoot: 3 }),
  zombie: WM('腐爛殭屍', '#8a9268', { sp: 34 }),
  skeleton: WM('骷髏戰士', '#cfcac4', { sp: 52 }),
  worm: WM('沙蟲', '#c18d59', { sp: 46, move: 'hop' }),
  antlion: WM('蟻獅', '#a0805a', { sp: 70 }),
  drone: WM('偵察無人機', '#8fa0ac', { sp: 70, move: 'zig', shoot: 2.4 }),
  robot: WM('廢墟機器人', '#8a9aa3', { sp: 34 }),
  rspider: WM('機械蜘蛛', '#7f99a6', { sp: 80 }),
  magma: WM('熔岩史萊姆', '#ff8a2a', { sp: 40 }),
  imp: WM('火焰小惡魔', '#ff9100', { sp: 60, move: 'zig', shoot: 2.6 }),
  salamander: WM('火蜥蜴', '#ef6a39', { sp: 72 }),
  yukionna: WM('雪女', '#b3e5fc', { sp: 38, move: 'zig', shoot: 2.8 }),
  pjelly: WM('飄毒水母', '#c88ad0', { sp: 36, move: 'zig' }),
  iceturtle: WM('冰烏龜', '#97c4d0', { sp: 28 }),
  puffer: WM('愛穿羽絨外套的變種人', '#d58d52', { sp: 44 }),
  octo: WM('章魚怪', '#eb6a8f', { sp: 48, move: 'hop' }),
  ammo: WM('菊石怪', '#cba975', { sp: 42 }),
  urchin: WM('刺刺海膽', '#8a6ad0', { sp: 36 }),
  crabby: WM('寄居蟹', '#ec9e92', { sp: 58, move: 'zig' }),
  rknight: WM('流浪騎士', '#a8a0a0', { sp: 46 }),
  mosquito: WM('巨大蚊子', '#b06a6a', { sp: 90, move: 'zig' }),
  maneater: WM('食人花', '#9ccc65', { sp: 30, shoot: 3 }),
});
// 每關的大世界小怪（依該關地形；第 15 關起重新輪）。全部 29 種都有出場
D.STAGE_MOBS = [
  ['slime', 'shroom', 'goblin', 'crabby'],
  ['goblin', 'crow', 'wolf', 'shroom', 'urchin'],
  ['wolf', 'ghost', 'crow', 'mosquito'],
  ['frog', 'bog', 'ghost', 'octo'],
  ['frog', 'bog', 'pjelly', 'maneater'],
  ['worm', 'antlion', 'ammo', 'worm'],
  ['frog', 'ghost', 'pjelly', 'octo', 'maneater'],
  ['magma', 'imp', 'salamander'],
  ['magma', 'imp', 'salamander', 'rknight'],
  ['zombie', 'skeleton', 'ghost', 'rknight'],
  ['magma', 'imp', 'yukionna', 'puffer'],
  ['drone', 'robot', 'rspider'],
  ['drone', 'robot', 'rspider', 'puffer', 'iceturtle'],
  ['drone', 'robot', 'rspider', 'yukionna', 'mosquito'],
];
D.WORLD_WAVE = 0.6;      // 每波有 60% 是大世界小怪、40% 是原本的盔甲貓狗
D.WORLD_FORMS = ['line', 'v', 'spread', 'side'];
D.SPAWN_MUL = 9;         // 第 8 輪 3 批 → 第 13 輪 9 批（小怪總數再 ×3）
D.BATCH_GAP = 40;        // 第 13 輪：每批往上錯開幾 px
// 第 13 輪：小怪血量＝D.MOB_HP（1 發基礎子彈）×（1＋每 D.MOB_HP_EVERY 關 +1），最多 D.MOB_HP_MAX 發
D.MOB_HP = 5; D.MOB_HP_EVERY = 10; D.MOB_HP_MAX = 2;   // 第 14 輪：1～10 關 1 發、11 關起 2 發（技能滿時小怪出現 1～2 秒內死）
D.MOB_GRACE = 1; D.MOB_GRACE_FROM = 11;   // 第 16 輪：11 關起小怪進畫面 1 秒內不會死（血最低留 1），畫面外一律打不到

// 第 14 輪：木頭人訓練場。木頭人＝D.ENEMIES.dummy（不會動、不會打人、不會死），y＝站的高度、gap＝多隻時的間距
D.TRAIN = { y: 110, gap: 52, maxN: 4 };
D.ENEMIES.dummy = { n: '木頭人', kind: 'dummy', hp: 1, elite: true, sp: 0, score: 0, pal: { m: '#c98b4f' }, move: 'none', shoot: 0 };
// 傷害分布的來源名稱（技能用 D.TREES 的名字）
D.DMG_SRC = { gun: '主砲', drone: '無人機子彈', B2: '紫光束（主砲）', B4: '雙縫干涉光束', C2: '無人機爆炸' };

// Boss 沿用《貓狗裝盔甲》的 14 隻王（像素圖在 js/boss-pixels.js，從 meowoof-knights 複製）
//   依那款遊戲的等級順序輪替；col＝Boss 代表色（第 4 輪起子彈不用它，統一 D.EBULLET）；hp 會乘上關卡倍率
// 第 4 輪：敵方子彈一律同一種顏色（洋紅＋白芯＋深色外框），地形、粒子特效、掉落物都不用這個色系，玩家一眼分得出來
D.EBULLET = { fill: '#ff2bf0', core: '#ffffff', edge: '#12002b' };
D.BOSSES = [
  { id: 'treant',     n: '老樹精',         hp: 1500, col: '#d3a261', pattern: 'fan' },
  { id: 'catcher',    n: '捕狗大隊長',     hp: 1600, col: '#ca9a65', pattern: 'rain' },
  { id: 'witch',      n: '黑森林魔女',     hp: 1700, col: '#b574dd', pattern: 'spiral' },
  { id: 'croc',       n: '泥沼鱷魚',       hp: 1800, col: '#c8b286', pattern: 'fan' },
  { id: 'frogking',   n: '沼澤巨蛙王',     hp: 1900, col: '#a6cc51', pattern: 'rain' },
  { id: 'bigworm',    n: '沙漠大沙蟲',     hp: 2000, col: '#c9824e', pattern: 'mix' },
  { id: 'hydra',      n: '迷霧三頭蛇',     hp: 2100, col: '#83d83f', pattern: 'spiral' },
  { id: 'lavacrab',   n: '熔岩巨蟹',       hp: 2200, col: '#e45335', pattern: 'fan' },
  { id: 'firespider', n: '火焰蜘蛛女王',   hp: 2300, col: '#fa662e', pattern: 'rain' },
  { id: 'lich',       n: '巫妖王',         hp: 2400, col: '#9c72d9', pattern: 'spiral' },
  { id: 'tortoise',   n: '火山巨龜',       hp: 2600, col: '#d9753b', pattern: 'mix' },
  { id: 'mspider',    n: '機械大蜘蛛',     hp: 2700, col: '#b17cec', pattern: 'rain' },
  { id: 'thor',       n: '機器雷神機甲',   hp: 2900, col: '#659ddd', pattern: 'mix' },
  { id: 'cerberus',   n: '機械地獄三頭犬', hp: 3100, col: '#e25d3c', pattern: 'spiral' },
];

// 第 4 輪：地面＋天空。ground＝《貓狗裝盔甲》js/terrain.js 的地表三色（base／surface／detail），
//   sky＝上方天空漸層色，cloud＝雲色，deco＝地面裝飾物，tree＝裝飾物顏色
D.GROUND_SPEED = 26;    // 地面捲動速度（雲比較快，有高度差）
D.BIOMES = {
  forest: { ground: [[109, 128, 87], [131, 115, 85], [155, 139, 97]], sky: '#8fd0ff', cloud: '#ffffff', deco: 'tree', decoN: 260, tree: [52, 104, 48], road: [165, 143, 111] },
  grass:  { ground: [[139, 158, 95], [168, 176, 113], [106, 129, 73]], sky: '#a8dcff', cloud: '#ffffff', deco: 'tree', decoN: 110, tree: [70, 120, 56], road: [165, 143, 111] },
  dark:   { ground: [[86, 104, 70], [104, 92, 70], [124, 112, 80]], sky: '#7d8fc9', cloud: '#e4e6ff', deco: 'tree', decoN: 380, tree: [38, 74, 44] },
  marsh:  { ground: [[112, 129, 105], [112, 144, 135], [159, 154, 108]], sky: '#a9d6cc', cloud: '#f2fff8', deco: 'reed', decoN: 300, tree: [78, 110, 66], water: [72, 118, 120] },
  sand:   { ground: [[206, 173, 117], [223, 191, 139], [181, 144, 96]], sky: '#ffd9a8', cloud: '#fff8ea', deco: 'rock', decoN: 70, tree: [150, 118, 82], dune: true },
  basalt: { ground: [[130, 121, 116], [152, 137, 129], [162, 116, 97]], sky: '#ffb08a', cloud: '#ffe3d2', deco: 'rock', decoN: 140, tree: [92, 84, 82], lava: [255, 140, 40] },
  grave:  { ground: [[133, 137, 108], [153, 148, 128], [101, 114, 88]], sky: '#9a95c4', cloud: '#eceaff', deco: 'grave', decoN: 170, tree: [170, 170, 166], road: [124, 113, 94] },
  city:   { ground: [[141, 144, 136], [166, 156, 141], [110, 125, 102]], sky: '#a9bde0', cloud: '#f2f6ff', deco: 'building', decoN: 220, tree: [120, 126, 136], road: [96, 96, 100], city: true },
};
// 每關的地形＝該關 Boss 在《貓狗裝盔甲》裡出沒的區域（順序對齊 D.BOSSES）
D.STAGE_BIOME = ['grass', 'forest', 'dark', 'marsh', 'marsh', 'sand', 'marsh', 'basalt', 'basalt', 'grave', 'basalt', 'city', 'city', 'city'];
D.LANDMARKS = ['eiffel', 'colosseum', 'bigBen', 'tajMahal', 'giza', 'sydneyOpera', 'statueOfLiberty', 'pisa'];
D.GROUND_SITES = ['village', 'garden', 'manor', 'farm', 'city', 'school'];

// 波次：每隔 gap 秒抽一組；stage 越後面越多
D.WAVES = [
  { e: 'catSoldier', n: 5, form: 'line' },
  { e: 'catSoldier', n: 6, form: 'v' },
  { e: 'dogSoldier', n: 3, form: 'spread' },
  { e: 'catDiver', n: 4, form: 'side' },
  { e: 'shibaTank', n: 1, form: 'center', from: 2 },
  { e: 'dogSoldier', n: 5, form: 'v', from: 2 },
  { e: 'catDiver', n: 6, form: 'side', from: 3 },
];
D.WAVE_GAP = 2.6;

D.DROP = { power: 0.10, heart: 0.03 };

// 第 5 輪：技能體系。三條體系各 7 個技能，每個 D.SKILL_COST 台幣解鎖、可免費重置（退回台幣），存 S.skillNodes。
//   每條第 1 個是主動技能（放進 3 個欄位，按 1/2/3 施放），其餘是被動，解鎖就生效。傷害單位「顆」＝1 顆子彈的傷害（機頭傷害）。
D.SKILL_COST = 7;
D.SKILL_HINT_N = 10;     // 第 8 輪：還有沒學的技能、錢包又夠學 10 招（剩不到 10 招就看剩幾招）時，整備／技能分頁閃爍提示
D.TREES = [
  { k: 'A', n: '飛彈快遞', i: '🚀', nodes: [
    { id: 'A1', n: '飛彈派對', active: true, desc: '無敵 2 秒／CD 20 秒：2 秒內發射 20 顆飛彈平均炸滿全場，每顆爆炸 1 顆子彈傷害並清除敵人子彈' },
    { id: 'A2', n: '自動飛彈倉', desc: '每 0.6 秒左右各發射 1 顆追蹤小飛彈（1 顆子彈傷害）' },
    { id: 'A3', n: '飛彈寄生', desc: '任何方式殺死敵人，敵人原地散開 5 顆追蹤飛彈' },
    { id: 'A4', n: '莽撞飛彈', desc: '所有飛彈飛行速度 +33%' },
    { id: 'A5', n: '飛彈特價', desc: '每 1 秒左右各丟出 5 顆高速飛彈往正前方（1 顆子彈傷害）' },
    { id: 'A6', n: '懷孕飛彈', desc: '每 2 秒發出大飛彈，往前一小段後爆炸消除子彈，再 360 度噴出 6 顆追蹤飛彈（爆炸與小飛彈都是 1 顆子彈傷害）' },
    { id: 'A7', n: '跨年飛彈', desc: '所有飛彈命中時額外小範圍爆炸（1 顆子彈傷害）' },
  ] },
  { k: 'B', n: '量子光線', i: '💠', nodes: [
    { id: 'B1', n: '量子光環', active: true, desc: '無敵 3 秒／CD 22 秒：3 秒內光環包圍飛機，光環傷害＝1 顆子彈' },
    { id: 'B2', n: '量子力學', desc: '子彈變成紫色光束（不會折射反彈）；Power 提升改成增加往前的光束、不再散開' },
    { id: 'B3', n: '量子糾纏', desc: '紫光束打到敵人會折射向附近敵人、碰到螢幕邊緣會反彈，可反射 2 次，每多彈射一次傷害 -70%' },
    { id: 'B4', n: '雙縫干涉', desc: '每次反射多 1 道紫光束，朝反射方向的反方向射出（額外光束傷害 -90%）' },
    { id: 'B5', n: '量子穿隧', desc: '所有紫光束傷害 +1' },
    { id: 'B6', n: '量化交易', desc: '每 1 秒往正下方射出 1 道紫光束' },
    { id: 'B7', n: '薛丁格貓貓', desc: '所有紫光束暴率 +15%、暴傷 +25%' },
  ] },
  { k: 'C', n: '3D列印', i: '🖨', nodes: [
    { id: 'C1', n: '印出假體', active: true, desc: '無敵 1 秒／CD 24 秒：印出一台假飛機飛到前方停住吸引砲火，被打 5 下後全螢幕大爆炸，消除子彈並造成 1 顆子彈傷害' },
    { id: 'C2', n: '列印無人機', desc: '每 6 秒在左右各補 1 台永久小飛機：擋子彈、血量 2、爆掉中範圍爆炸（1 顆子彈傷害）消除子彈，跟著本體發射 LV1 子彈' },
    { id: 'C3', n: '列印肉盾無人機', desc: '每 8 秒在正前方補 1 台永久小飛機：擋子彈、血量 5、爆掉中範圍爆炸消除子彈，並讓本機 HP +2' },
    { id: 'C4', n: '無人機優化', desc: '左右小飛機的子彈 Power 跟著本體，最多到 LV3' },
    { id: 'C5', n: '列印加速', desc: '所有列印無人機的秒數 -4' },
    { id: 'C6', n: '飛機幫派', desc: '每有 1 台小飛機：速度 +10%、暴率 +5%、全體閃避 +5%（上限 50%），小飛機閃避＝本體' },
    { id: 'C7', n: '列印世界', desc: '每 5 秒在左右外側再各補 1 台小飛機（左右各兩台），效果同左右小飛機' },
  ] },
  // 第 17 輪：伐木電鋸狗（圓鋸 R.orbit 環繞、R.saws 飛出去的圓鋸）
  { k: 'D', n: '伐木電鋸狗', i: '🪚', nodes: [
    { id: 'D1', n: '伐木派對', active: true, desc: '無敵 1.5 秒／CD 10 秒：把身邊環繞圓鋸 ×2 的數量噴發出去（至少 4 個），碰到螢幕邊緣會反彈、會消除敵人子彈，2 秒後飛回身邊環繞' },
    { id: 'D2', n: '圓鋸風暴', desc: '不再發射子彈，改成圓鋸環繞飛機（傷害 5＋5＝10）。Power 1：第一層順時針 2 個／2：再加第二層逆時針 1 個／3：3＋2 個／4：4＋2＋第三層順時針 1 個／5：4＋3＋2 個' },
    { id: 'D3', n: '居合斬', desc: '環繞圓鋸碰到敵人子彈，有 25% 機率消除' },
    { id: 'D4', n: '圓鋸胎教', desc: '圓鋸打到敵人有 66% 機率噴出 1 個圓鋸（傷害 5），碰到螢幕邊緣會反彈，持續 6 秒' },
    { id: 'D5', n: '圓鋸颱風', desc: '環繞圓鋸轉速 +33%' },
    { id: 'D6', n: '復仇者聯盟', desc: '飛機本體受到傷害時往四面八方噴出 8 個圓鋸（傷害 5），碰到螢幕邊緣會反彈，持續 6 秒' },
    { id: 'D7', n: '伐木工的體格', desc: '飛機最大 HP +1' },
  ] },
  // 第 17 輪：不孤單砲台（R.turrets，過關保留）
  { k: 'E', n: '不孤單砲台', i: '🎯', nodes: [
    { id: 'E1', n: '砲台買1送1', active: true, desc: '無敵 1.5 秒／CD 20 秒：額外丟出 1 個永久砲台（不佔砲台放送的數量，每台飛機最多 15 座）' },
    { id: 'E2', n: '砲台放送', desc: '飛機不再發射子彈，改成往前丟出永久砲台：血量 2、會瞄準敵人發射一般子彈（固定 LV2）。Power 1～5 最多同時 2～6 台' },
    { id: 'E3', n: '砲台鍛鍊', desc: '全部砲台血量 +1' },
    { id: 'E4', n: '砲台復仇', desc: '砲台被打爆時爆炸，範圍傷害（1 顆子彈）並消除敵人子彈' },
    { id: 'E5', n: '砲台富二代', desc: '砲台爆炸後有 50% 機率噴出 2 台新砲台（不佔砲台放送的數量，每台飛機最多 15 座）' },
    { id: 'E6', n: '砲台讀大學', desc: '每台砲台每 3 秒發射 1 枚追蹤飛彈（1 顆子彈傷害）；有開啟飛彈快遞體系時，享有莽撞、跨年、寄生的飛彈加成' },
    { id: 'E7', n: '砲台讀麻省理工', desc: '砲台的子彈與飛彈傷害 +1、暴率 +25%' },
  ] },
  // 第 22 輪：死靈術式（R.minions 召喚小飛機、R.missiles 裡 bone:1＝骨矛、R.bshield 骨骸盾牌）
  { k: 'F', n: '死靈術式', i: '💀', nodes: [
    { id: 'F1', n: '亡者軍團', active: true, desc: '無敵 2 秒／CD 20 秒：全部召喚物 HP 補滿並無敵 2 秒；5 秒內召喚物子彈提升到 LV5、暴率 +50%、暴傷 +100%' },
    { id: 'F2', n: '骷髏飛機', desc: '任意方式殺死敵人，會在屍體上生出 1 台白色 P-38 小飛機：HP 1、最多 8 台，自動閃子彈並發射 LV3 紫光束' },
    { id: 'F3', n: '屍暴骨矛', desc: '任意方式殺死敵人，會在屍體上噴出 8 根追蹤骨矛，每根傷害 15、暴率 25%' },
    { id: 'F4', n: '幽靈飛機', desc: '任意方式殺死敵人，會在屍體上生出 1 台白色 F-14 小飛機：HP 1、最多 8 台，自動閃子彈並發射 LV3 紫光束' },
    { id: 'F5', n: '亡靈飛機', desc: '任意方式殺死敵人，會在屍體上生出 1 台白色 SR-71 小飛機：HP 1、最多 8 台，自動閃子彈並發射 LV4 紫光束' },
    { id: 'F6', n: '死靈健身房', desc: '全部召喚物 HP +2、移動速度 +15%、暴率 +15%、暴傷 +50%；沒殺敵人也會每 7 秒補 1 台，直到已學會的每種都有 8 台' },
    { id: 'F7', n: '飛機墳場風暴', desc: '每個死掉的召喚物會變成 1 個骨骸盾牌圍繞本機，最多 10 個，每個可以擋 1 次子彈' },
  ] },
];
// 主動技能（技能欄位用）：id 對應 D.TREES 的節點，效果在 game.js 的 G.SKILL_FX
D.SKILLS = [
  { id: 'A1', n: '飛彈派對', i: '🚀', cd: 20, cost: 0 },
  { id: 'B1', n: '量子光環', i: '💠', cd: 22, cost: 0 },
  { id: 'C1', n: '印出假體', i: '🖨', cd: 24, cost: 0 },
  { id: 'D1', n: '伐木派對', i: '🪚', cd: 10, cost: 0 },
  { id: 'E1', n: '砲台買1送1', i: '🎯', cd: 20, cost: 0 },
  { id: 'F1', n: '亡者軍團', i: '💀', cd: 20, cost: 0 },
];
// 技能數值
D.SK = {
  missileCap: 160, beamCap: 260, beamSpeed: 380, missileSpeed: 210,
  partyN: 20, partyGap: 0.1, partyR: 46, partyDmg: 1, partyInv: 2,
  autoGap: 0.6, autoDmg: 1, parasiteN: 5, parasiteDmg: 1,
  saleGap: 1, saleN: 5, saleDmg: 1, saleSpeed: 480,
  babyGap: 2, babyR: 30, babyDmg: 1, babyN: 6, babyKidDmg: 1, nyR: 14, nyDmg: 1,
  catCrit: 15, catCritDmg: 25, tunnelFlat: 1,   // 第 13 輪：薛丁格貓貓暴率 +15%、暴傷 +25%；量子穿隧＝紫光束傷害 +1（固定）
  recklessSpeed: 1.33,   // 第 12 輪：莽撞飛彈＝飛彈速度 +33%（不再消子彈）
  bounceMul: 0.3, slitMul: 0.1,   // 第 11 輪：紫光束每彈射一次 ×0.3、雙縫干涉的額外光束 ×0.1（至少 1 點傷害）
  auraT: 3, auraR: 36, auraDmg: 1, auraTick: 0.25,
  beamBounce: 0, entangleBounce: 2, tradeGap: 1, tradeSide: 200, tradeLeg: 90,   // 量化交易：側飛速度、側飛距離（之後 90 度轉上）
  decoyInv: 1, decoyHp: 5, decoyDmg: 1, decoyMaxT: 12,
  droneGap: 6, tankGap: 8, worldGap: 5, tankHeal: 2, fastGap: 4, droneHp: 2, tankHp: 5, droneInv: 1,   /* 第 18 輪：無人機被打後無敵 1 秒（期間照樣擋子彈） */ droneR: 36, droneDmg: 1, droneLvMax: 3,
};
// 第 17 輪：伐木電鋸狗。ORBIT[Power-1]＝每層幾個圓鋸（第 1、3 層順時針，第 2 層逆時針）
Object.assign(D.SK, {
  sawUnits: 2, kidUnits: 1, sawR: 5, orbitR: [22, 36, 50], orbitSpin: 4.5, typhoon: 1.33, sawHitGap: 0.1,
  sawPartyInv: 1.5, sawPartyT: 2, sawPartyMin: 4, sawSpeed: 230, sawCap: 80,
  iaiChance: 25, kidChance: 66, kidT: 6, kidHitGap: 0.4, avengerN: 8,
  // 不孤單砲台
  turretHp: 2, turretCap: 15, turretGap: 0.8, turretFire: 0.32, turretLv: 2, turretThrow: 220,
  turretBoomR: 34, turretBoomDmg: 1, heirChance: 50, uniGap: 3, uniDmg: 1, mitDmg: 1, mitCrit: 25, partyTurretInv: 1.5,
});
D.ORBIT = [[2], [2, 1], [3, 2], [4, 2, 1], [4, 3, 2]];
D.DMG_SRC.E2 = '砲台子彈';
// 第 22 輪：死靈術式。MINION[技能]＝機型外觀與紫光束等級；minionFire＝召喚物射擊間隔（秒）
D.BASE_MINION_SPEED = 120;   // 跟傭兵基礎速度一樣
D.MINION = { F2: { model: 'p38', lv: 3 }, F4: { model: 'f14', lv: 3 }, F5: { model: 'sr71', lv: 4 } };
Object.assign(D.SK, {
  minionMax: 8, minionHp: 1, minionFire: 0.6, minionInv: 0.5, minionBeamCap: 400,
  legionInv: 2, legionT: 5, legionLv: 5, legionCrit: 50, legionCritDmg: 100,
  spearN: 8, spearUnits: 3, spearCrit: 25, spearSpeed: 230, spearCap: 120,
  gymHp: 2, gymSpeed: 1.15, gymCrit: 15, gymCritDmg: 50, gymGap: 7,
  bshieldMax: 10, bshieldR: 20,
});
// 第 18 輪：傭兵。能力值一律基礎（D.DEFAULT_LOADOUT），外觀用本機有的機型，顏色強制改成鐵灰＋金（不會跟本機搞混）
// 第 19 輪：最多 2 台（price 依序是第 1、2 台），第 2 台用青色區分；ui＝血條／文字顏色
D.MERC = { price: [30000, 10000000], revive: 30, aimChance: 0.3, ui: ['#ffcf3a', '#3fe0d0'],
  color: [{ dark: [46, 52, 64], mid: [122, 132, 148], hi: [255, 207, 58] }, { dark: [46, 52, 64], mid: [122, 132, 148], hi: [63, 224, 208] }] };
// 第 20 輪：引擎噴火顏色（兩色交替閃），用來分辨本機藍／傭兵 1 紅／傭兵 2 綠
D.FLAME = { me: ['#2f7bff', '#9fe0ff'], merc: [['#ff2a2a', '#ff9a7a'], ['#1fd65a', '#c4ff8a']] };
D.DRONE_SLOTS = { L1: [-22, 6], R1: [22, 6], L2: [-40, 14], R2: [40, 14], F: [0, -30] };

D.OTHER_GAMES = [
  { u: 'https://sky-rift-idle.vercel.app', n: '天空裂洞物語', i: '☁️' },
  { u: 'https://meowoof-shop-2.vercel.app', n: '喵汪星人吸貓擼狗店', i: '🐱' },
  { u: 'https://zombie-king.vercel.app', n: '殭屍之王', i: '🧟' },
  { u: 'https://maldives-before-i-die.vercel.app', n: '死前去一趟馬爾地夫', i: '🏝️' },
  { u: 'https://star-freight-game.vercel.app', n: '星際貨運', i: '🚀' },
  { u: 'https://meowoof-knights.vercel.app', n: '貓狗裝盔甲', i: '🛡️' },
  { u: 'https://floating-kingdom.vercel.app', n: '浮空國度', i: '🏰' },
];
})();
