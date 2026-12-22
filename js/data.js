// 飛機旅行 — 數值、名稱集中在這裡
window.G = window.G || {};
(function () {
const D = G.D = {};
D.DONATE_URL = 'https://www.paypal.com/paypalme/doge9687';
D.SECRET_CODE = '7777777';        // 神秘模式：火力直接滿級、生命 +5
D.SAVE_KEY = 'pawsky_v1';
D.NAME_MAX = 12;                  // 中文算 2、英文算 1

D.W = 240; D.H = 400;             // 邏輯解析度（像素放大顯示）
D.PLAYER = { fire: 0.16, inv: 1.4, dodgeInv: 0.4 };
D.DODGE_MIN = 1; D.DODGE_MAX = 50;   // 閃避率上下限（%）

// 第 3 輪：飛機部件。nose 機頭＝子彈傷害、body 機身＝愛心數、wing 翅膀＝速度、tail 尾翼＝閃避率
//   need＝要先通過第幾關才解鎖（0＝一開始就有）；pal＝像素圖配色 a 主色 l 亮色；px＝像素圖
//   組裝：機頭 5×5 在上、機身 5×7 在中、左右翅膀 6×5（只畫左邊，右邊鏡像）、尾翼 11×3 在下
D.PART_TYPES = [
  { k: 'nose', n: '機頭', stat: '子彈傷害', i: '💥' },
  { k: 'body', n: '機身', stat: '愛心', i: '❤' },
  { k: 'wing', n: '翅膀', stat: '速度', i: '💨' },
  { k: 'tail', n: '尾翼', stat: '閃避率', i: '🌀' },
];
D.PARTS = {
  nose: [
    { id: 'n1', n: '標準機頭', dmg: 10, need: 0, pal: { a: '#00e5ff', l: '#bff9ff' }, px: ['..k..', '.kak.', '.kwk.', 'kalak', 'kaaak'] },
    { id: 'n2', n: '尖刺機頭', dmg: 14, need: 1, pal: { a: '#ff3b3b', l: '#ffb3b3' }, px: ['..k..', '..k..', '.kak.', 'kawak', 'kaaak'] },
    { id: 'n3', n: '雙管機頭', dmg: 18, need: 3, pal: { a: '#ffd000', l: '#fff3a0' }, px: ['k...k', 'ka.ak', 'kakak', 'kawak', 'kaaak'] },
    { id: 'n4', n: '巨砲機頭', dmg: 24, need: 6, pal: { a: '#ff2e88', l: '#ffa8d0' }, px: ['.kkk.', 'kawak', 'kawak', 'kalak', 'kaaak'] },
  ],
  body: [
    { id: 'b1', n: '輕型機身', hearts: 3, need: 0, pal: { a: '#e8e8ff', l: '#ffffff' }, px: ['kalak', 'kaeak', 'kaeak', 'kalak', 'kaaak', 'kalak', '.kak.'] },
    { id: 'b2', n: '標準機身', hearts: 4, need: 1, pal: { a: '#ff7a00', l: '#ffc080' }, px: ['kalak', 'kaeak', 'kaeak', 'kaaak', 'kylyk', 'kaaak', 'kaaak'] },
    { id: 'b3', n: '裝甲機身', hearts: 5, need: 3, pal: { a: '#3ad13a', l: '#a8ff8a' }, px: ['klalk', 'keeek', 'kaeak', 'klalk', 'kaaak', 'kalak', 'kaaak'] },
    { id: 'b4', n: '要塞機身', hearts: 6, need: 6, pal: { a: '#8a3dff', l: '#cfa8ff' }, px: ['kkkkk', 'keeek', 'keeek', 'kakak', 'kalak', 'kakak', 'kaaak'] },
  ],
  wing: [
    { id: 'w1', n: '直翼', speed: 120, need: 0, pal: { a: '#ffd000', l: '#fff3a0' }, px: ['.....k', '..kkak', 'kaaaak', 'kllllk', 'kkkkkk'] },
    { id: 'w2', n: '後掠翼', speed: 150, need: 1, pal: { a: '#00b8d9', l: '#8ff4ff' }, px: ['....kk', '...kak', '..kaak', '.kalak', 'kkkkkk'] },
    { id: 'w3', n: '三角翼', speed: 180, need: 3, pal: { a: '#ff2e88', l: '#ffa8d0' }, px: ['.....k', '....kk', '...kak', '.kaalk', 'kaaaak'] },
    { id: 'w4', n: '噴射翼', speed: 210, need: 6, pal: { a: '#7dff4f', l: '#d4ffbd' }, px: ['.....k', 'kk..kk', 'kakkak', 'kaaaak', 'kokkok'] },
  ],
  tail: [
    { id: 't1', n: '標準尾翼', dodge: 1, need: 0, pal: { a: '#00e5ff', l: '#bff9ff' }, px: ['...kaaak...', '..kalllak..', '...kkkkk...'] },
    { id: 't2', n: 'V型尾翼', dodge: 10, need: 1, pal: { a: '#ffd000', l: '#fff3a0' }, px: ['.k.kaaak.k.', 'kak.kak.kak', '.kkkkkkkkk.'] },
    { id: 't3', n: '雙垂尾', dodge: 25, need: 3, pal: { a: '#ff7a00', l: '#ffc080' }, px: ['ka.kaaak.ak', 'kak.kak.kak', 'kkk.kkk.kkk'] },
    { id: 't4', n: '幻影尾翼', dodge: 50, need: 6, pal: { a: '#c28cff', l: '#f0e0ff' }, px: ['kaakaaakaak', '.klk.k.klk.', '..k.kkk.k..'] },
  ],
};
D.DEFAULT_LOADOUT = { nose: 'n1', body: 'b1', wing: 'w1', tail: 't1', skills: ['skill1', 'skill2', 'skill3'] };
D.SKILL_SLOTS = 3;
D.POWER_MAX = 5;
D.STAGE_LEN = 38;                 // 每關幾秒後出 Boss
D.ENERGY_MAX = 100;
D.ELITE_HP_MUL = 10;               // 精英／Boss 血量用「傷害點數」計算（機頭標準傷害 10）               // 技能能量（第一版只累積，技能之後補）

// 敵人：pal＝盔甲配色；kind＝cat/dog 造型；第 3 輪起一般小怪一發就死，elite 精英才看 hp（×ELITE_HP_MUL）
D.ENEMIES = {
  catSoldier: { n: '鐵甲貓兵', kind: 'cat', hp: 3, sp: 55, score: 100, pal: { m: '#ff2e88', l: '#ff9ccc', f: '#ffb347' }, move: 'down', shoot: 0 },
  dogSoldier: { n: '鐵甲狗兵', kind: 'dog', hp: 4, sp: 45, score: 120, pal: { m: '#00b8d9', l: '#8ff4ff', f: '#c98b4f' }, move: 'zig', shoot: 2.4 },
  catDiver:   { n: '俯衝貓忍', kind: 'cat', hp: 2, sp: 120, score: 150, pal: { m: '#7dff4f', l: '#d4ffbd', f: '#666' }, move: 'dive', shoot: 0 },
  shibaTank:  { n: '重甲柴犬', kind: 'dog', hp: 14, elite: true, sp: 28, score: 400, pal: { m: '#ffd000', l: '#fff3a0', f: '#e8913a' }, move: 'down', shoot: 1.6, big: true },
};

// Boss 沿用《貓狗裝盔甲》的 14 隻王（像素圖在 js/boss-pixels.js，從 meowoof-knights 複製）
//   依那款遊戲的等級順序輪替；col＝子彈顏色；hp 會乘上關卡倍率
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

// 每關背景配色（大膽撞色）
D.SKY = [
  { top: '#2b0066', bot: '#ff2e88', star: '#ffe600', cloud: '#ff7ac0' },
  { top: '#001a4d', bot: '#00c2a8', star: '#ffffff', cloud: '#5effd8' },
  { top: '#3d0030', bot: '#ff7a00', star: '#ffe600', cloud: '#ffb066' },
  { top: '#0b0033', bot: '#7d00ff', star: '#7dff4f', cloud: '#c28cff' },
];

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

// 技能（預留）：技能池。之後在這裡補 n／i／cd／cost／desc，並在 game.js 的 G.SKILL_FX 寫效果；整備畫面把技能放進 3 個欄位
D.SKILLS = [
  { id: 'skill1', n: '技能一', i: '❓', cd: 0, cost: 0, locked: true },
  { id: 'skill2', n: '技能二', i: '❓', cd: 0, cost: 0, locked: true },
  { id: 'skill3', n: '技能三', i: '❓', cd: 0, cost: 0, locked: true },
];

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
