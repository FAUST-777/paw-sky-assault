// 飛機旅行 — 數值、名稱集中在這裡
window.G = window.G || {};
(function () {
const D = G.D = {};
D.DONATE_URL = 'https://www.paypal.com/paypalme/doge9687';
D.SECRET_CODE = '7777777';        // 神秘模式：火力直接滿級、生命 +5
D.SAVE_KEY = 'pawsky_v1';
D.NAME_MAX = 12;                  // 中文算 2、英文算 1

D.W = 240; D.H = 400;             // 邏輯解析度（像素放大顯示）
D.PLAYER = { hp: 3, maxHp: 6, speed: 150, fire: 0.16, inv: 1.4 };
D.POWER_MAX = 5;
D.STAGE_LEN = 38;                 // 每關幾秒後出 Boss
D.ENERGY_MAX = 100;               // 技能能量（第一版只累積，技能之後補）

// 敵人：pal＝盔甲配色；kind＝cat/dog 造型
D.ENEMIES = {
  catSoldier: { n: '鐵甲貓兵', kind: 'cat', hp: 3, sp: 55, score: 100, pal: { m: '#ff2e88', l: '#ff9ccc', f: '#ffb347' }, move: 'down', shoot: 0 },
  dogSoldier: { n: '鐵甲狗兵', kind: 'dog', hp: 4, sp: 45, score: 120, pal: { m: '#00b8d9', l: '#8ff4ff', f: '#c98b4f' }, move: 'zig', shoot: 2.4 },
  catDiver:   { n: '俯衝貓忍', kind: 'cat', hp: 2, sp: 120, score: 150, pal: { m: '#7dff4f', l: '#d4ffbd', f: '#666' }, move: 'dive', shoot: 0 },
  shibaTank:  { n: '重甲柴犬', kind: 'dog', hp: 14, sp: 28, score: 400, pal: { m: '#ffd000', l: '#fff3a0', f: '#e8913a' }, move: 'down', shoot: 1.6, big: true },
};

// Boss 沿用《貓狗裝盔甲》的 14 隻王（像素圖在 js/boss-pixels.js，從 meowoof-knights 複製）
//   依那款遊戲的等級順序輪替；col＝子彈顏色；hp 會乘上關卡倍率
D.BOSSES = [
  { id: 'treant',     n: '老樹精',         hp: 150, col: '#d3a261', pattern: 'fan' },
  { id: 'catcher',    n: '捕狗大隊長',     hp: 160, col: '#ca9a65', pattern: 'rain' },
  { id: 'witch',      n: '黑森林魔女',     hp: 170, col: '#b574dd', pattern: 'spiral' },
  { id: 'croc',       n: '泥沼鱷魚',       hp: 180, col: '#c8b286', pattern: 'fan' },
  { id: 'frogking',   n: '沼澤巨蛙王',     hp: 190, col: '#a6cc51', pattern: 'rain' },
  { id: 'bigworm',    n: '沙漠大沙蟲',     hp: 200, col: '#c9824e', pattern: 'mix' },
  { id: 'hydra',      n: '迷霧三頭蛇',     hp: 210, col: '#83d83f', pattern: 'spiral' },
  { id: 'lavacrab',   n: '熔岩巨蟹',       hp: 220, col: '#e45335', pattern: 'fan' },
  { id: 'firespider', n: '火焰蜘蛛女王',   hp: 230, col: '#fa662e', pattern: 'rain' },
  { id: 'lich',       n: '巫妖王',         hp: 240, col: '#9c72d9', pattern: 'spiral' },
  { id: 'tortoise',   n: '火山巨龜',       hp: 260, col: '#d9753b', pattern: 'mix' },
  { id: 'mspider',    n: '機械大蜘蛛',     hp: 270, col: '#b17cec', pattern: 'rain' },
  { id: 'thor',       n: '機器雷神機甲',   hp: 290, col: '#659ddd', pattern: 'mix' },
  { id: 'cerberus',   n: '機械地獄三頭犬', hp: 310, col: '#e25d3c', pattern: 'spiral' },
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

// 技能（預留）：之後在這裡補 n／i／cd／cost／desc，並在 game.js 的 G.SKILL_FX 寫效果
D.SKILLS = [
  { id: 'skill1', key: '1', n: '技能一', i: '❓', cd: 0, cost: 0, locked: true },
  { id: 'skill2', key: '2', n: '技能二', i: '❓', cd: 0, cost: 0, locked: true },
  { id: 'skill3', key: '3', n: '技能三', i: '❓', cd: 0, cost: 0, locked: true },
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
