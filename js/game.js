// 遊戲核心：往上飛的縱向射擊。邏輯解析度 240×400；畫布用 K 倍內部解析度畫（第 5 輪：文字、數字才會銳利）
window.G = window.G || {};
(function () {
const D = G.D, A = G.A, t = G.t, SK = D.SK;
const W = D.W, H = D.H, SC = 2, BOSS_SC = 2;
const cv = document.getElementById('cv'), x = cv.getContext('2d');
let K = 0;
// 第 5 輪：內部解析度跟著實際顯示大小（2～5 倍），像素圖不平滑、文字用高解析度畫
function fit() {
  const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
  const k = Math.max(2, Math.min(5, Math.round((r.height || H * 2) * dpr / H)));
  if (k !== K) { K = k; cv.width = W * K; cv.height = H * K; }
  x.imageSmoothingEnabled = false;
}
addEventListener('resize', fit); fit();

let R = null;               // 本局狀態
const game = G.game = { get R() { return R; } };

// 第 3 輪：由部件算能力值；第 4 輪加攻速 atk%、暴率 crit%、暴傷 critDmg%
const partOf = (type, id) => D.PARTS[type].find(q => q.id === id) || D.PARTS[type][0];
// 第 12 輪：傷害／攻速／暴率／暴傷固定基礎值；機頭＝速度＋閃避、機身＝愛心、翅膀＝速度、尾翼＝閃避
game.stats = lo => {
  const n = partOf('nose', lo.nose);
  return Object.assign({}, D.BASE_STATS, {
    hearts: partOf('body', lo.body).hearts, speed: partOf('wing', lo.wing).speed + n.speedUp,
    dodge: Math.max(D.DODGE_MIN, Math.min(D.DODGE_MAX, partOf('tail', lo.tail).dodge + n.dodgeUp)),
  });
};
game.fireRate = (st, power) => st.atk / 100 / D.PLAYER.fire / (power >= D.POWER_MAX ? 0.8 : 1);   // 每秒發射次數
const powerFloor = () => Math.max(1, Math.min(D.POWER_MAX, (G.S && G.S.powerLv) || 1));
game.powerFloor = powerFloor;
// 第 4 輪：分數＝台幣，賺到的同時進錢包（G.S.money）
function earn(n) { R.score += n; if (G.S) G.S.money = (G.S.money || 0) + n; }
const loadout = () => (G.S && G.S.loadout) || D.DEFAULT_LOADOUT;
// 第 8 輪：外觀跟裝備分開。G.S.look[部位]＝外觀用的部件 id（空＝跟裝備一樣），能力值一律看 loadout
game.look = (lo = loadout()) => { const lk = (G.S && G.S.look) || {}, o = {}; for (const pt of D.PART_TYPES) o[pt.k] = lk[pt.k] || lo[pt.k]; return o; };
game.applyLoadout = () => { if (!R) return; R.st = game.stats(loadout()); R.maxHp = R.st.hearts + (R.hpB || 0); R.hp = Math.min(R.hp, R.maxHp); game.refreshSkills(); };

// 第 5 輪：技能（已解鎖節點 S.skillNodes）
const has = id => !!(R && R.sk.has(id));
// 第 11 輪：只有開啟的體系（G.S.treeOn，最多 2 個）技能才生效
game.treeOn = k => !G.S || !G.S.treeOn || G.S.treeOn.includes(k);
game.refreshSkills = () => {
  if (!R) return;
  R.sk = new Set(((G.S && G.S.skillNodes) || []).filter(id => game.treeOn(id[0])));
  if (!game.treeOn('C')) R.drones = [];
  if (!R.sk.has('C1')) R.decoy = null;
  if (!game.treeOn('D')) { R.saws = []; R.orbit = []; }
  if (!game.treeOn('E')) R.turrets = [];
  // 第 17 輪：伐木工的體格 HP +1（R.hpB＝目前已加上去的量）
  const hb = R.sk.has('D7') ? 1 : 0, old = R.hpB || 0;
  if (hb !== old) { R.maxHp += hb - old; R.hp = Math.max(1, Math.min(R.maxHp, R.hp + Math.max(0, hb - old))); R.hpB = hb; }
  game.syncMerc();
};
const gangN = () => has('C6') ? R.drones.length : 0;
const effSpeed = () => R.st.speed * (1 + 0.1 * gangN());
const effCrit = () => R.st.crit + 5 * gangN();
const effDodge = () => Math.max(D.DODGE_MIN, Math.min(D.DODGE_MAX, R.st.dodge + 5 * gangN()));
game.eff = () => R ? { speed: effSpeed(), crit: effCrit(), dodge: effDodge(), drones: R.drones.length } : null;

// ---------------- 第 18 輪：傭兵 ----------------
// 傭兵有自己一套「單機狀態」（位置、技能、計時、子彈、飛彈、圓鋸、砲台、無人機、假飛機、光環）。
// 更新／繪製傭兵時把這些欄位跟 R 上的本機版本互換（asMerc），所有技能程式碼就能原封不動套用在傭兵身上。
const CTX = ['pl', 'sk', 'st', 'tm', 'drones', 'party', 'aura', 'auraT', 'decoy', 'orbit', 'orbitKey', 'saws', 'sawParty', 'sawA', 'turrets', 'bullets', 'missiles', 'minions', 'legion', 'bshield'];
const swapCtx = M => { for (const k of CTX) { const v = R[k]; R[k] = M.c[k]; M.c[k] = v; } };
// 第 19 輪：傭兵最多 2 台，R.mercs 陣列（i＝第幾台，對應存檔 S.mercs[i]）；R.inMerc＝目前換上來的那台
function asMerc(M, fn) {
  if (!R || !M || M.dead || R.inMerc) return undefined;
  swapCtx(M); R.inMerc = M;
  try { return fn(M); } finally { R.inMerc = null; swapCtx(M); }
}
const eachMerc = fn => { if (R) for (const M of R.mercs) asMerc(M, fn); };
const liveMercs = () => R.mercs.filter(M => !M.dead);
game.asMerc = asMerc; game.eachMerc = eachMerc;
const mercCfg = i => (G.S && G.S.mercs && G.S.mercs[i]) || {};
const mercNodes = i => { const k = mercCfg(i).tree; return k ? ((G.S && G.S.skillNodes) || []).filter(id => id[0] === k) : []; };
const freshTm = () => ({ A2: 0.3, A5: 0.5, A6: 1, B6: 0.5, C2: 1, C3: 1, C7: 1, E2: 0.5, F6: SK.gymGap });
function mkMerc(i, kept) {
  const st = game.stats(D.DEFAULT_LOADOUT);
  return { i, hp: st.hearts, maxHp: st.hearts, dead: false, revive: 0, cd: 2, tree: mercCfg(i).tree || '', c: {
    pl: { x: W / 2 + (i ? -44 : 44), y: H - 44, inv: 1, fire: 0.2, shield: 0 }, sk: new Set(mercNodes(i)), st, tm: freshTm(),
    drones: kept ? kept.drones : [], party: null, aura: 0, auraT: 0, decoy: null, orbit: [], orbitKey: '', saws: [], sawParty: 0, sawA: 0,
    turrets: kept ? kept.turrets : [], bullets: [], missiles: [], minions: [], legion: 0, bshield: 0 } };
}
// 傭兵陣亡／換體系：清掉它身上的東西
function mercClear(M) { Object.assign(M.c, { drones: [], turrets: [], saws: [], orbit: [], orbitKey: '', decoy: null, party: null, aura: 0, sawParty: 0, bullets: [], missiles: [], minions: [], legion: 0, bshield: 0, tm: freshTm() }); }
game.mercLook = (i = 0) => { const m = mercCfg(i).look; return m ? Object.fromEntries(D.PART_TYPES.map(({ k }) => [k, `${m}-${k}`])) : game.look(); };
game.syncMerc = () => {
  if (!R || R.inMerc) return;
  const list = [];
  for (let i = 0; i < D.MERC.price.length; i++) {
    const cfg = mercCfg(i);
    if (!(cfg.owned && cfg.on && R.phase !== 'train' && !R.train)) continue;
    const m = R.mercs.find(q => q.i === i) || mkMerc(i);
    if (m.tree !== (cfg.tree || '')) { m.tree = cfg.tree || ''; mercClear(m); m.cd = 2; }
    m.c.sk = new Set(mercNodes(i)); list.push(m);
  }
  R.mercs = list;
};
function mercDie(M) {
  const p = M.c.pl, col = D.MERC.ui[M.i];
  M.dead = true; M.revive = D.MERC.revive; mercClear(M);
  boom(p.x, p.y, col, 30); popText(p.x, p.y - 18, t('傭兵陣亡'), col, 8);
}
function hurtMerc(M) {
  if (!M || M.dead) return;
  const p = M.c.pl, col = D.MERC.ui[M.i]; if (p.inv > 0 || p.shield > 0 || R.phase === 'over' || R.phase === 'clear') return;
  if (Math.random() * 100 < asMerc(M, () => effDodge())) { p.inv = D.PLAYER.dodgeInv; popText(p.x, p.y - 18, t('閃避!'), col); return; }
  M.hp--; p.inv = D.PLAYER.inv; boom(p.x, p.y, col, 14);
  asMerc(M, () => { if (has('D6')) avenge(p); });
  if (M.hp <= 0) mercDie(M);
}
// 傭兵 AI（在 asMerc 裡跑：R.pl＝傭兵、R.inMerc.c.pl＝本機）：跟著最近的敵人左右移動、閃開附近的敵彈與敵人、不疊在本機上（第 2 台也不疊在第 1 台上）
function mercMove(dt) {
  const m = R.pl, me = R.inMerc.c.pl, sp = effSpeed(), melee = has('D2'), tg = melee ? nearest(m.x, m.y) : nearest(m.x, m.y - 120);
  let tx = tg ? tg.x + (tg === R.boss ? Math.sin(R.clock * 0.8) * 34 : 0) : (me.x < W / 2 ? W * 0.7 : W * 0.3), ty = H - 72;
  // 第 20 輪：圓鋸傭兵打近戰：沒敵人時待在畫面中間，有敵人就貼到牠下方、圓鋸掃得到又撞不到的距離
  const reach = e => Math.max(e.w, e.h) * 0.35 + 12;
  if (melee) { if (tg) { tx = tg.x; ty = Math.min(H * 0.8, tg.y + reach(tg)); } else { tx = W / 2; ty = H * 0.45; } }
  const avoid = [me, ...R.mercs.filter(M => !M.dead && M.i < R.inMerc.i).map(M => M.c.pl)].filter(q => !melee || Math.abs(q.y - ty) < 30).map(q => q.x), free = v => avoid.every(a => Math.abs(v - a) >= 30);
  if (!free(tx)) { const c = avoid.flatMap(a => [a - 32, a + 32]).filter(v => v > 8 && v < W - 8 && free(v)).sort((a, b) => Math.abs(a - tx) - Math.abs(b - tx)); if (c.length) tx = c[0]; }
  const near = melee ? 14 : 30; let vx = (tx - m.x) / near, vy = (ty - m.y) / near, ax = 0, ay = 0;
  for (const b of R.ebullets) {
    const rx = m.x - b.x, ry = m.y - b.y, d = Math.hypot(rx, ry);
    if (d > 46 || d < 0.01) continue;
    const bv = Math.hypot(b.vx, b.vy) || 1;
    if ((b.vx * rx + b.vy * ry) / bv <= 0 && d > 14) continue;   // 已經飛走的子彈不管
    const w = (46 - d) / 46; let px = -b.vy / bv, py = b.vx / bv;
    if (px * rx + py * ry < 0) { px = -px; py = -py; }
    ax += (px * 1.6 + rx / d * 0.6) * w; ay += (py * 1.6 + ry / d * 0.6) * w;
  }
  for (const e of R.enemies) { if (e.dead || e.dummy) continue; const rx = m.x - e.x, ry = m.y - e.y, d = Math.hypot(rx, ry), far = melee ? reach(e) : 36; if (d < far && d > 0.01) { ax += rx / d * (far - d) / far * 1.5; ay += ry / d * (far - d) / far * 1.5; } }
  // 第 19 輪：兩台傭兵互相推開（第 2 台讓第 1 台）
  for (const M of R.mercs) if (!M.dead && M.i < R.inMerc.i) { const rx = m.x - M.c.pl.x || 1, ry = m.y - M.c.pl.y, d = Math.hypot(rx, ry); if (d < 36) { const f = (36 - d) / 36 * 2.5; ax += (rx < 0 ? -1 : 1) * f; ay += ry / d * f * 0.4; } }
  if (m.x < 28) ax += (28 - m.x) / 28; else if (m.x > W - 28) ax -= (m.x - (W - 28)) / 28;   // 別被逼到牆角
  let mx = vx + ax * 3, my = vy + ay * 3; const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
  m.x = Math.max(8, Math.min(W - 8, m.x + mx * sp * dt)); m.y = Math.max(melee ? 40 : H * 0.45, Math.min(H - 12, m.y + my * sp * dt));
}
function stepMerc(M, dt, fighting) {
  if (M.dead) { M.revive -= dt; if (M.revive <= 0) { Object.assign(M, mkMerc(M.i)); M.c.pl.inv = 2; popText(W / 2, H - 60 - M.i * 12, t('傭兵復活！'), D.MERC.ui[M.i], 9); } return; }
  asMerc(M, () => {
    const p = R.pl; p.inv = Math.max(0, p.inv - dt); M.cd = Math.max(0, M.cd - dt);
    mercMove(dt);
    if (R.phase !== 'clear') { p.fire -= dt; if (p.fire <= 0) { firePlayer(); p.fire = 1 / game.fireRate(R.st, R.power); } }
    const act = D.SKILLS.find(q => q.id === M.tree + '1');
    if (act && has(act.id) && M.cd <= 0 && fighting && (bossOn() || R.enemies.some(e => !e.dead && onScreen(e)))) { M.cd = act.cd; G.SKILL_FX[act.id](R); }   // 主動技能冷卻好就自動放
    stepSkills(dt);
  });
}

// ---------------- 開局／關卡 ----------------
game.start = (stage = 1, keep) => {
  const st = game.stats(loadout());
  R = {
    stage, st, maxHp: st.hearts, score: keep ? keep.score : 0, hp: keep ? Math.min(st.hearts, keep.hp) : st.hearts, power: Math.max(powerFloor(), keep ? keep.power : 1),
    pl: { x: W / 2, y: H - 50, inv: 1, fire: 0, shield: 0 },
    bullets: [], ebullets: [], enemies: [], drops: [], fx: [], texts: [], missiles: [], blasts: [],
    drones: keep && keep.drones ? keep.drones.map(d => Object.assign({}, d, { x: W / 2, y: H - 50 })) : [],
    turrets: keep && keep.turrets ? keep.turrets.map(q => Object.assign({}, q)) : [], saws: [], orbit: [], sawA: 0, sawParty: 0, clock: 0,
    decoy: null, party: null, aura: 0, auraT: 0, flash: 0, minions: keep && keep.minions ? keep.minions : [], legion: 0, bshield: keep && keep.bshield || 0, mercs: [], inMerc: null,
    tm: { A2: 0, A5: 0, A6: 0, B6: 0, C2: 1, C3: 1, C7: 1, E2: 0, F6: SK.gymGap },
    t: 0, waveT: 1, phase: 'play', phaseT: 0, boss: null,
    skillCd: Array(D.SKILL_SLOTS).fill(0), kills: 0, shake: 0, sk: new Set(),
  };
  G.terrain.start();
  game.refreshSkills();
  if (keep && keep.mercs) R.mercs.forEach(M => { const k = keep.mercs[M.i]; if (k) { M.c.drones = k.drones; M.c.turrets = k.turrets; M.c.minions = k.minions; M.c.bshield = k.bshield; } });   // 傭兵新一關直接復活、無人機砲台保留
  if (keep) R.hp = Math.min(R.maxHp, keep.hp);
  G.paused = false;
};
// ---------------- 第 14 輪：木頭人訓練場 ----------------
// 一般遊戲狀態＋phase 'train'：不出怪、不出 Boss，放 n 隻打不壞的木頭人（R.enemies 裡 dummy:1），子彈、飛彈、光束、爆炸照常算
game.train = (n = 1, pw = D.POWER_MAX, keepCfg) => {
  game.start(1); R.phase = 'train'; R.power = pw; R.mercs = [];
  R.train = Object.assign({ n, pw, auto: true }, keepCfg || {}, { run: false, total: 0, time: 0, br: {} });
  trainSpawn();
};
function trainSpawn() {
  R.enemies = []; const n = R.train.n;
  for (let i = 0; i < n; i++) spawnEnemy('dummy', W / 2 + (i - (n - 1) / 2) * D.TRAIN.gap, D.TRAIN.y, { dummy: 1, vy: 0 });
}
// 清空：子彈、飛彈、技能冷卻、無人機計時都歸零，從乾淨狀態重算
game.trainReset = () => {
  const T = R && R.train; if (!T) return;
  T.total = 0; T.time = 0; T.br = {};
  R.bullets = []; R.missiles = []; R.blasts = []; R.texts = []; R.party = null; R.aura = 0; R.decoy = null; R.drones = [];
  R.saws = []; R.orbit = []; R.sawParty = 0; R.turrets = []; R.ebullets = []; R.minions = []; R.legion = 0; R.bshield = 0;
  R.tm = { A2: 0, A5: 0, A6: 0, B6: 0, C2: 1, C3: 1, C7: 1, E2: 0, F6: SK.gymGap }; R.skillCd = Array(D.SKILL_SLOTS).fill(0); R.pl.fire = 0;
  R.power = T.pw; R.pl.x = W / 2; R.pl.y = H - 50; trainSpawn();
};
game.trainSet = o => { const T = R && R.train; if (!T) return; Object.assign(T, o); T.run = false; game.trainReset(); };
game.trainRun = on => { const T = R && R.train; if (!T) return; if (on) game.trainReset(); T.run = !!on; };

const keepDrones = a => a.map(d => ({ slot: d.slot, hp: d.hp, max: d.max }));
const keepTurrets = a => a.filter(q => q.hp > 0).map(q => ({ x: q.x, y: q.tyy != null ? q.tyy : q.y, hp: q.hp, max: q.max, src: q.src, ang: q.ang, fire: 0, mis: SK.uniGap }));
const keepMinions = a => a.filter(q => q.hp > 0).map(q => ({ k: q.k, hp: q.hp, max: q.max, x: q.x, y: Math.max(H * 0.6, q.y), inv: 1, fire: Math.random() * SK.minionFire }));
game.nextStage = () => {
  const mercs = []; liveMercs().forEach(M => { mercs[M.i] = { drones: keepDrones(M.c.drones), turrets: keepTurrets(M.c.turrets), minions: keepMinions(M.c.minions), bshield: M.c.bshield }; });
  const k = { score: R.score, hp: Math.min(R.maxHp, R.hp + 1), power: R.power, drones: keepDrones(R.drones), turrets: keepTurrets(R.turrets), minions: keepMinions(R.minions), bshield: R.bshield, mercs };
  game.start(R.stage + 1, k);
};
const hpMul = () => 1 + (R.stage - 1) * D.STAGE_HP_STEP;
// 第 18 輪：本機目前每秒火力（子彈數×傷害×暴擊期望值）；第 20 關起精英血量不再成長，且最多＝這個火力 × D.ELITE_KILL_T 秒
game.dps = () => { const st = R.st, lv = R.power; return game.fireRate(st, lv) * lv * st.dmg * (1 + st.crit / 100 * (st.critDmg / 100 - 1)); };
function eliteHp(d) {
  const base = d.hp * D.ELITE_HP_MUL * D.TOUGH_MUL;
  if (R.stage < D.ELITE_CAP_STAGE) return Math.ceil(base * hpMul());
  return Math.max(1, Math.min(Math.ceil(base * (1 + (D.ELITE_CAP_STAGE - 1) * D.STAGE_HP_STEP)), Math.ceil(game.dps() * D.ELITE_KILL_T)));
}

// ---------------- 產生敵人 ----------------
// 第 13 輪：小怪也有血量，每 D.MOB_HP_EVERY 關多 1 發（最多 D.MOB_HP_MAX 發基礎子彈）
const mobHp = () => D.MOB_HP * Math.min(D.MOB_HP_MAX, 1 + Math.floor((R.stage - 1) / D.MOB_HP_EVERY));
let batchDy = 0, batchDelay = 0;   // 第 8 輪：同一波重複幾批時的位移
function spawnEnemy(id, ex, ey, extra) {
  const d = D.ENEMIES[id], img = A.enemy(id, d);
  // 第 8 輪：大世界小怪原圖大小不一，縮放到約 28px 高（0.5 倍為一級）
  const sc = d.kind === 'px' ? Math.max(1, Math.min(2, Math.round(28 / Math.max(img.width, img.height) * 2) / 2)) : d.big ? 3 : SC;
  if (extra && extra.dive) extra.delay = (extra.delay || 0) + batchDelay; else ey += batchDy;
  const e = Object.assign({ id, d, img, sc, flip: Math.random() < 0.5, w: img.width * sc, h: img.height * sc, x: ex, y: ey, x0: ex, hp: d.elite ? eliteHp(d) : mobHp(), age: 0, shot: d.shoot ? d.shoot * (0.5 + Math.random()) : 0, hit: 0, vx: 0, vy: d.sp }, extra || {});
  R.enemies.push(e);
}
const pick = a => a[Math.floor(Math.random() * a.length)];
// 第 8 輪：60% 是該關地形的《貓狗裝盔甲》大世界小怪、40% 是原本的盔甲貓狗；同一隊形重複 D.SPAWN_MUL 批
function spawnWave() {
  let w;
  if (Math.random() < D.WORLD_WAVE) w = { e: pick(D.STAGE_MOBS[(R.stage - 1) % D.STAGE_MOBS.length]), n: 4, form: pick(D.WORLD_FORMS) };
  else w = pick(D.WAVES.filter(q => !q.from || R.stage >= q.from));
  const n = Math.min(w.form === 'center' ? 1 : 9, w.n + Math.floor((R.stage - 1) / 2));
  for (let r = 0; r < D.SPAWN_MUL; r++) {
    batchDy = -r * D.BATCH_GAP; batchDelay = r * 0.5;
    spawnFormation(w, n);
  }
  batchDy = 0; batchDelay = 0;
}
function spawnFormation(w, n) {
  for (let i = 0; i < n; i++) {
    if (w.form === 'line') spawnEnemy(w.e, 24 + i * (W - 48) / Math.max(1, n - 1), -20 - (i % 2) * 14);
    else if (w.form === 'v') spawnEnemy(w.e, W / 2 + (i - (n - 1) / 2) * 28, -20 - Math.abs(i - (n - 1) / 2) * 22);
    else if (w.form === 'spread') spawnEnemy(w.e, 30 + Math.random() * (W - 60), -20 - i * 40);
    else if (w.form === 'center') spawnEnemy(w.e, W / 2, -40);
    else if (w.form === 'side') { const left = i % 2 === 0; spawnEnemy(w.e, left ? -16 : W + 16, 30 + i * 18, { dive: 1, delay: i * 0.25, side: left ? 1 : -1 }); }
  }
}
function spawnBoss() {
  const b = D.BOSSES[(R.stage - 1) % D.BOSSES.length];
  const img = A.boss(b.id);
  const hp = Math.ceil(b.hp * D.TOUGH_MUL * hpMul()) * D.BOSS_HP_MUL;
  R.boss = { d: b, img, w: img.width * BOSS_SC, h: img.height * BOSS_SC, x: W / 2, y: -70, hp, max: hp, age: 0, shot: 1.5, a: 0, hit: 0, mode: 0 };
  R.phase = 'boss';
}

// ---------------- 傷害 ----------------
// units＝幾顆子彈的傷害；beam＝紫光束（薛丁格貓貓加暴率暴傷）
// 第 13 輪：flat＝額外固定傷害（量子穿隧 +1），一起乘 units
function roll(units, beam, flat = 0, cadd = 0, cdadd = 0) {
  let cr = effCrit() + cadd, cd = R.st.critDmg + cdadd;
  if (beam && has('B7')) { cr += SK.catCrit; cd += SK.catCritDmg; }
  const c = Math.random() * 100 < cr;
  return { dmg: Math.max(1, Math.round((R.st.dmg + flat) * units * (c ? cd / 100 : 1))), crit: c };
}
const numCol = (h, base) => h.crit ? '#ff7a00' : base;
// 第 14 輪：木頭人訓練場記錄傷害來源（TAG＝現在這下是誰打的）
let TAG = 'gun';
function trainRec(v) {
  const T = R.train; if (!T || !T.run || !(v > 0)) return;
  T.total += v; const r = T.br[TAG] || (T.br[TAG] = { sum: 0, max: 0, n: 0 }); r.sum += v; r.max = Math.max(r.max, v); r.n++;
}
// 第 16 輪：小怪中心進到畫面內才打得到（畫面外不會被打死、飛彈也不追）；第 D.MOB_GRACE_FROM 關起，進畫面 D.MOB_GRACE 秒內血量最低留 1，滿 1 秒才會死
const onScreen = e => e.dummy || (e.y > 0 && e.y < H && e.x > 0 && e.x < W);
const graced = e => !e.dummy && !e.d.elite && R.stage >= D.MOB_GRACE_FROM && (e.vt || 0) < D.MOB_GRACE;
function hurtEnemy(e, h) {
  if (e.dead || e.hp <= 0 || !onScreen(e)) return;
  if (e.dummy) { trainRec(h.dmg); e.hit = 0.06; popText(e.x + (Math.random() - 0.5) * 14, e.y - 10, h.crit ? h.dmg + '!' : String(h.dmg), numCol(h, '#ffffff'), h.crit ? 9 : 7); return; }   // 木頭人不會死
  e.hp -= h.dmg; e.hit = 0.06;
  if (e.hp <= 0 && graced(e)) e.hp = 1;
  if (e.d.elite) popText(e.x + (Math.random() - 0.5) * 10, e.y - 4, h.crit ? h.dmg + '!' : String(h.dmg), numCol(h, '#ffffff'), h.crit ? 9 : 7);
  if (e.hp <= 0) { e.dead = 1; killEnemy(e); }
}
function hurtBoss(h, hx, hy) {
  const bs = R.boss; if (!bs || bs.hp <= 0) return;
  bs.hp -= h.dmg; bs.hit = 0.05;
  popText(hx + (Math.random() - 0.5) * 10, hy, h.crit ? h.dmg + '!' : String(h.dmg), numCol(h, '#ffe600'), h.crit ? 9 : 7);
  if (bs.hp <= 0) bossDown();
}
const bossOn = () => R.boss && R.boss.hp > 0 && R.boss.y > 0;
// 範圍爆炸：r 半徑（9999＝全螢幕）、units 傷害、clear＝消除範圍內敵人子彈
function explode(ex, ey, r, units, clear, tag) {
  const full = r >= 999, oldTag = TAG; if (tag) TAG = tag;
  R.blasts.push({ x: ex, y: ey, r: full ? 0 : r, life: 0.35, max: 0.35 });
  if (full) R.flash = 0.35; else boom(ex, ey, '#ff7a00', Math.min(16, 4 + Math.round(r / 4)));
  if (clear) { if (full) R.ebullets.length = 0; else R.ebullets = R.ebullets.filter(b => Math.hypot(b.x - ex, b.y - ey) > r); }
  if (units > 0) {
    for (const e of R.enemies.slice()) if (!e.dead && (full || Math.hypot(e.x - ex, e.y - ey) < r + e.w / 3)) hurtEnemy(e, roll(units));
    const bs = R.boss;
    if (bossOn() && (full || (Math.abs(bs.x - ex) < r + bs.w * 0.4 && Math.abs(bs.y - ey) < r + bs.h * 0.4))) hurtBoss(roll(units), full ? bs.x : ex, full ? bs.y : ey);
  }
  TAG = oldTag;
}
function nearest(px, py, excl) {
  let best = null, bd = 1e9;
  for (const e of R.enemies) { if (e.dead || e === excl || !onScreen(e)) continue; const d = Math.hypot(e.x - px, e.y - py); if (d < bd) { bd = d; best = e; } }
  if (bossOn() && R.boss !== excl) { const d = Math.hypot(R.boss.x - px, R.boss.y - py) - 30; if (d < bd) best = R.boss; }
  return best;
}

// ---------------- 子彈 ----------------
function fireFrom(ox, oy, lv, drone) {
  if (has('B2')) {   // 量子力學：Power 增加往前的光束
    for (let i = 0; i < lv; i++) addBeam(ox + (i - (lv - 1) / 2) * 5, oy - 15, -Math.PI / 2, { tag: drone ? 'drone' : 'B2' });
    return;
  }
  const sp = -320, shot = (dx, ang) => R.bullets.push({ x: ox + dx, y: oy - 15, vx: Math.sin(ang) * -sp, vy: Math.cos(ang) * sp, tag: drone ? 'drone' : 'gun' });
  if (lv === 1) shot(0, 0);
  else if (lv === 2) { shot(-4, 0); shot(4, 0); }
  else if (lv === 3) { shot(0, 0); shot(-6, -0.18); shot(6, 0.18); }
  else if (lv === 4) { shot(-3, 0); shot(3, 0); shot(-8, -0.2); shot(8, 0.2); }
  else { shot(0, 0); shot(-5, -0.1); shot(5, 0.1); shot(-9, -0.28); shot(9, 0.28); }
}
function firePlayer() {
  if (!has('D2') && !has('E2')) fireFrom(R.pl.x, R.pl.y, R.power);   // 第 17 輪：圓鋸風暴／砲台放送＝本體不再發射子彈
  const lv = has('C4') ? Math.min(SK.droneLvMax, R.power) : 1;
  R.drones.forEach(d => { if (d.slot !== 'F') fireFrom(d.x, d.y + 8, lv, true); });
}
const maxBounce = () => has('B3') ? SK.entangleBounce : 0;   // 第 13 輪：量子力學本身不反射，要量子糾纏才會折射／反彈
function addBeam(bx, by, ang, o) {
  const mn = !!(o && o.mn), cap = mn ? SK.minionBeamCap : SK.beamCap;   // 第 22 輪：召喚物的光束另外算上限，不擠掉本體的
  if (R.bullets.length >= cap && R.bullets.filter(b => b.beam && !!b.mn === mn).length >= cap) return;   // 只算光束，砲台很多時子彈不會擠掉光束
  R.bullets.push(Object.assign({ beam: 1, x: bx, y: by, vx: Math.cos(ang) * SK.beamSpeed, vy: Math.sin(ang) * SK.beamSpeed, b: maxBounce(), n: 0, mul: 1, last: null, life: 4 }, o || {}));
}
// 反射一次：次數 -1、傷害 +1（量子糾纏），雙縫干涉多射一道反方向
// 第 11 輪：每多彈射一次傷害 -70%（×SK.bounceMul），雙縫干涉多出來的光束再 -90%（×SK.slitMul）
function bounced(b) {
  b.b--; b.n++; b.mul *= SK.bounceMul;
  if (has('B4')) addBeam(b.x, b.y, Math.atan2(-b.vy, -b.vx), { b: b.b, n: b.n, mul: b.mul * SK.slitMul, last: b.last, tag: 'B4', mn: b.mn, cadd: b.cadd, cdadd: b.cdadd });
}
// 第 20 輪：飛彈加成。砲台飛彈（E6）除了持有者自己的技能，也吃本機開啟的飛彈快遞體系（傭兵的砲台也算）
const misHas = (id, tag) => has(id) || (tag === 'E6' && !!R.inMerc && R.inMerc.c.sk.has(id));
function addMissile(mx, my, ang, sp, units, o) {
  const bone = !!(o && o.bone), cap = bone ? SK.spearCap : SK.missileCap;   // 第 22 輪：骨矛另外算上限、不吃飛彈加成
  if (R.missiles.length >= cap && R.missiles.filter(m => !!m.bone === bone).length >= cap) return;
  if (!bone && misHas('A4', o && o.tag)) sp *= SK.recklessSpeed;   // 第 12 輪：莽撞飛彈＝所有飛彈 +33% 速度
  R.missiles.push(Object.assign({ x: mx, y: my, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, sp, units, life: 3, age: 0, homing: false }, o || {}));
}
// 第 4 輪：敵方子彈統一 D.EBULLET 顏色
function eShot(sx, sy, ang, sp) { R.ebullets.push({ x: sx, y: sy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp }); }
// 敵人瞄準：有假飛機就打假飛機
// 第 18 輪：有傭兵時約 30% 的子彈瞄傭兵（兩台就平分這 30%）
const aim = (sx, sy) => { const ms = liveMercs(), dm = ms.find(M => M.c.decoy), tg = R.decoy || (dm && dm.c.decoy) || (ms.length && Math.random() < D.MERC.aimChance ? ms[Math.floor(Math.random() * ms.length)].c.pl : R.pl); return Math.atan2(tg.y - sy, tg.x - sx); };

// ---------------- 輸入 ----------------
const keys = {};
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (e.key >= '1' && e.key <= String(D.SKILL_SLOTS) && R && R.phase !== 'over' && !G.paused) game.useSkill(+e.key - 1);
  if ((e.key === 'Escape' || e.key.toLowerCase() === 'p') && G.ui) G.ui.togglePause();
  if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
let drag = null;
const toLogic = (cx, cy) => { const r = cv.getBoundingClientRect(); return { x: (cx - r.left) / r.width * W, y: (cy - r.top) / r.height * H }; };
cv.addEventListener('pointerdown', e => { if (!R) return; drag = toLogic(e.clientX, e.clientY); cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (!drag || !R || G.paused) return;
  const q = toLogic(e.clientX, e.clientY), k = 1.3 * (1 + 0.1 * gangN());
  R.pl.x = Math.max(8, Math.min(W - 8, R.pl.x + (q.x - drag.x) * k));
  R.pl.y = Math.max(20, Math.min(H - 12, R.pl.y + (q.y - drag.y) * k));
  drag = q;
});
const endDrag = () => { drag = null; };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);

// ---------------- 主動技能 ----------------
const shield = s => { R.pl.shield = Math.max(R.pl.shield, s); };
G.SKILL_FX = {
  A1: R => { shield(SK.partyInv); R.party = { k: 0, next: 0, order: Array.from({ length: SK.partyN }, (_, i) => i).sort(() => Math.random() - 0.5) }; R.ebullets.length = 0; },
  B1: R => { shield(SK.auraT); R.aura = SK.auraT; R.auraT = 0; },
  D1: R => { shield(SK.sawPartyInv); sawParty(); },
  E1: R => { shield(SK.partyTurretInv); throwTurret(R.pl.x, R.pl.y - 10, R.pl.x + (Math.random() - 0.5) * 40, Math.max(40, R.pl.y - 90), 'E1'); },
  F1: R => { shield(SK.legionInv); R.legion = SK.legionT; R.minions.forEach(q => { if (q.hp > 0) { q.hp = q.max; q.inv = SK.legionInv; } }); },
  C1: R => { shield(SK.decoyInv); R.decoy = { x: R.pl.x, y: R.pl.y - 10, ty: Math.max(70, R.pl.y - 120), hp: SK.decoyHp, t: 0 }; },
};
game.useSkill = i => {
  const sid = loadout().skills[i], d = D.SKILLS.find(s => s.id === sid);
  if (!R) return;
  if (!d) { G.ui && G.ui.toast(t('這個欄位沒有放技能，到「整備」設定')); return; }
  if (!has(d.id)) { G.ui && G.ui.toast(t('先到「整備→技能」解鎖 {n}', { n: t(d.n) })); return; }
  if (R.phase === 'clear') return;
  if (R.skillCd[i] > 0) { G.ui && G.ui.toast(t('技能冷卻中')); return; }
  R.skillCd[i] = d.cd; G.SKILL_FX[d.id](R);
};

// ---------------- 特效 ----------------
function boom(bx, by, col, n) {
  if (R.fx.length > 400) return;
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 110; R.fx.push({ x: bx, y: by, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.4, col: Math.random() < 0.5 ? col : '#ffe600', sz: Math.random() < 0.3 ? 3 : 2 }); }
}
const popText = (tx, ty, s, col, size) => { if (R.texts.length > 60) R.texts.shift(); R.texts.push({ x: tx, y: ty, s, col: col || '#fff', life: 0.8, size: size || 8 }); };
const hitBox = (a, ax, ay, aw, ah) => Math.abs(a.x - ax) < aw / 2 && Math.abs(a.y - ay) < ah / 2;

function hurtPlayer() {
  const p = R.pl; if (p.inv > 0 || p.shield > 0 || R.phase === 'over' || R.phase === 'clear') return;
  if (Math.random() * 100 < effDodge()) { p.inv = D.PLAYER.dodgeInv; popText(p.x, p.y - 18, t('閃避!'), '#00e5ff'); return; }
  R.hp--; p.inv = D.PLAYER.inv; R.power = Math.max(powerFloor(), R.power - 1); R.shake = 0.3;
  if (has('D6')) avenge(p);   // 復仇者聯盟
  boom(p.x, p.y, '#00e5ff', 18);
  if (R.hp <= 0) { R.phase = 'over'; R.phaseT = 0; boom(p.x, p.y, '#ff3b3b', 40); }
}
function killEnemy(e) {
  earn(e.d.score * R.stage); R.kills++;
  boom(e.x, e.y, e.d.pal.m, e.d.big ? 30 : 14); popText(e.x, e.y - 8, '+$' + e.d.score * R.stage, '#ffe600');
  const r = Math.random();
  if (r < D.DROP.heart) R.drops.push({ x: e.x, y: e.y, k: 'heart' });
  else if (r < D.DROP.heart + D.DROP.power + (e.d.big ? 0.5 : 0)) R.drops.push({ x: e.x, y: e.y, k: 'power' });
  if (misHas('A3', TAG)) for (let i = 0; i < SK.parasiteN; i++) addMissile(e.x, e.y, i * Math.PI * 2 / SK.parasiteN, 150, SK.parasiteDmg, { homing: true, tag: 'A3' });   // 飛彈寄生
  necroKill(e);
}
// ---------------- 第 22 輪：死靈術式 ----------------
// R.minions：k＝'F2'／'F4'／'F5'（D.MINION），每種最多 SK.minionMax 台；R.legion＝亡者軍團剩餘秒數；R.bshield＝骨骸盾牌數
const minionMaxHp = () => SK.minionHp + (has('F6') ? SK.gymHp : 0);
function addMinion(k, mx, my) {
  if (R.minions.filter(q => q.k === k && q.hp > 0).length >= SK.minionMax) return;
  const hp = minionMaxHp();
  R.minions.push({ k, hp, max: hp, x: Math.max(8, Math.min(W - 8, mx)), y: Math.max(20, Math.min(H - 12, my)), inv: SK.minionInv, fire: Math.random() * SK.minionFire });
  boom(mx, my, '#ffffff', 5);
}
// 殺死敵人時：每種已學的小飛機各生一台、噴骨矛
function necroKill(e) {
  for (const k in D.MINION) if (has(k)) addMinion(k, e.x + (Math.random() - 0.5) * 16, e.y + (Math.random() - 0.5) * 10);
  if (has('F3')) for (let i = 0; i < SK.spearN; i++) addMissile(e.x, e.y, i * Math.PI * 2 / SK.spearN, SK.spearSpeed, SK.spearUnits, { homing: true, bone: 1, tag: 'F3', cadd: SK.spearCrit - effCrit() });
}
function hurtMinion(q) {
  if (q.hp <= 0 || q.inv > 0) return;
  q.hp--; q.inv = SK.minionInv; boom(q.x, q.y, '#ffffff', 4);
  if (q.hp <= 0) { boom(q.x, q.y, '#c8b8ff', 10); if (has('F7')) R.bshield = Math.min(SK.bshieldMax, R.bshield + 1); }
}
function stepMinions(dt, fighting) {
  R.legion = Math.max(0, R.legion - dt);
  if (!has('F7')) R.bshield = 0;
  const gym = has('F6'), max = minionMaxHp(), learned = Object.keys(D.MINION).filter(has);
  if (fighting && gym && learned.length && (R.tm.F6 -= dt) <= 0) {   // 死靈健身房：補數量最少的那種 1 台
    R.tm.F6 = SK.gymGap;
    const n = k => R.minions.filter(q => q.k === k && q.hp > 0).length, k = learned.sort((a, b) => n(a) - n(b))[0];
    addMinion(k, R.pl.x + (Math.random() - 0.5) * 60, R.pl.y - 20);
  }
  R.minions = R.minions.filter(q => q.hp > 0 && has(q.k));
  if (!R.minions.length) return;
  const foes = R.enemies.filter(e => !e.dead && onScreen(e)), bs = bossOn() ? R.boss : null, sp = D.BASE_MINION_SPEED * (gym ? SK.gymSpeed : 1);
  const cadd = (gym ? SK.gymCrit : 0) + (R.legion > 0 ? SK.legionCrit : 0), cdadd = (gym ? SK.gymCritDmg : 0) + (R.legion > 0 ? SK.legionCritDmg : 0);
  R.minions.forEach((q, i) => {
    if (q.max !== max) { q.hp = Math.max(1, q.hp + max - q.max); q.max = max; }   // 學了／重置健身房
    q.inv = Math.max(0, q.inv - dt);
    if (q.tg && (q.tg.dead || q.tg.hp <= 0 || !onScreen(q.tg))) q.tg = null;
    if (!q.tg && foes.length) q.tg = foes[Math.floor(Math.random() * foes.length)];   // 各自挑目標，自然分散
    const col = (i * 7 % 24) / 23, tg = q.tg || bs, row = H * 0.58 + (i % 4) * 28;
    const tx = q.tg ? q.tg.x : bs ? bs.x + (col - 0.5) * bs.w * 1.1 : 16 + col * (W - 32), ty = tg ? Math.min(H - 20, Math.max(row, tg.y + 60)) : row;
    let vx = (tx - q.x) / 24, vy = (ty - q.y) / 24, ax = 0, ay = 0;
    for (const b of R.ebullets) {   // 閃子彈（跟傭兵同一套算法）
      const rx = q.x - b.x, ry = q.y - b.y; if (rx > 36 || rx < -36 || ry > 36 || ry < -36) continue;
      const d = Math.hypot(rx, ry), bv = Math.hypot(b.vx, b.vy) || 1; if (d > 36 || d < 0.01 || ((b.vx * rx + b.vy * ry) / bv <= 0 && d > 12)) continue;
      const w = (36 - d) / 36; let px = -b.vy / bv, py = b.vx / bv; if (px * rx + py * ry < 0) { px = -px; py = -py; }
      ax += (px * 1.6 + rx / d * 0.6) * w; ay += (py * 1.6 + ry / d * 0.6) * w;
    }
    for (const e of foes) { const rx = q.x - e.x, ry = q.y - e.y, d = Math.hypot(rx, ry), far = 14 + Math.max(e.w, e.h) * 0.5; if (d < far && d > 0.01) { ax += rx / d * (far - d) / far * 2; ay += ry / d * (far - d) / far * 2; } }
    for (const o of R.minions) { if (o === q) continue; const rx = q.x - o.x, ry = q.y - o.y; if (rx > 14 || rx < -14 || ry > 14 || ry < -14) continue; const d = Math.hypot(rx, ry) || 1; if (d < 14) { ax += rx / d * (14 - d) / 14 * 0.5; ay += ry / d * (14 - d) / 14 * 0.5; } }
    let mx = vx + ax * 3, my = vy + ay * 3; const l = Math.hypot(mx, my); if (l > 1) { mx /= l; my /= l; }
    q.x = Math.max(8, Math.min(W - 8, q.x + mx * sp * dt)); q.y = Math.max(20, Math.min(H - 12, q.y + my * sp * dt));
    for (const e of foes) if (hitBox(q, e.x, e.y, e.w * 0.7 + 4, e.h * 0.7 + 4)) { hurtMinion(q); break; }
    if (bs && hitBox(q, bs.x, bs.y, bs.w * 0.7, bs.h * 0.7)) hurtMinion(q);
    if (fighting && tg && q.hp > 0 && (q.fire -= dt) <= 0) {
      q.fire = SK.minionFire; const lv = R.legion > 0 ? SK.legionLv : D.MINION[q.k].lv;
      for (let j = 0; j < lv; j++) addBeam(q.x + (j - (lv - 1) / 2) * 4, q.y - 9, -Math.PI / 2, { tag: q.k, mn: 1, cadd, cdadd });
    }
  });
}
// 敵人子彈：骨骸盾牌（靠近本體就用掉一個）、召喚物
function necroBlock(b) {
  if (R.bshield > 0 && R.pl.shield <= 0 && R.pl.inv <= 0 && Math.hypot(b.x - R.pl.x, b.y - R.pl.y) < SK.bshieldR) { R.bshield--; boom(b.x, b.y, '#ffffff', 5); return true; }
  for (const q of R.minions) if (q.hp > 0 && Math.abs(b.x - q.x) < 5 && Math.abs(b.y - q.y) < 5) { hurtMinion(q); return true; }
  return false;
}
function drawMinions() {
  R.minions.forEach(q => {
    if (q.hp <= 0 || (q.inv > 0 && Math.floor(q.inv * 15) % 2)) return;
    const qx = Math.round(q.x), qy = Math.round(q.y);
    if (R.legion > 0) { x.globalAlpha = 0.35; x.fillStyle = '#8a5cff'; x.beginPath(); x.arc(qx, qy, 10, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1; }
    x.drawImage(A.bonePlane(D.MINION[q.k].model), qx - 9, qy - 8, 18, 16);
    if (q.max > 1) for (let i = 0; i < q.max; i++) { x.fillStyle = i < q.hp ? '#ffffff' : '#12002b'; x.fillRect(qx - q.max + i * 2, qy + 9, 1, 2); }
  });
  for (let i = 0; i < R.bshield; i++) {   // 骨骸盾牌
    const a = R.clock * 2.4 + i * Math.PI * 2 / R.bshield, sx = Math.round(R.pl.x + Math.cos(a) * SK.bshieldR), sy = Math.round(R.pl.y + Math.sin(a) * SK.bshieldR);
    x.fillStyle = '#12002b'; x.fillRect(sx - 3, sy - 3, 6, 7); x.fillStyle = '#f4f1e4'; x.fillRect(sx - 2, sy - 2, 4, 4); x.fillRect(sx - 1, sy + 2, 2, 1); x.fillStyle = '#6a3dff'; x.fillRect(sx - 1, sy - 1, 1, 1); x.fillRect(sx + 1, sy - 1, 1, 1);
  }
}
function dronePos(d, p) { const o = D.DRONE_SLOTS[d.slot]; return [p.x + o[0], p.y + o[1]]; }
function addDrones(slots, hp) {
  slots.forEach(s => { if (R.drones.some(d => d.slot === s)) return; const [dx, dy] = dronePos({ slot: s }, R.pl); R.drones.push({ slot: s, hp, max: hp, x: dx, y: dy + 20 }); boom(dx, dy, '#00e5ff', 6); });
}

// ---------------- 第 17 輪：伐木電鋸狗（圓鋸） ----------------
// R.orbit＝環繞圓鋸（依 Power 套 D.ORBIT），R.saws＝飛出去的圓鋸（碰邊反彈；party＝伐木派對，會消子彈、時間到飛回來）
// 圓鋸會穿過敵人，同一個圓鋸對同一隻每 SK.sawHitGap 秒最多打一下（hits＝WeakMap 目標→下次可打的時間）
const orbitOn = () => has('D2') && R.sawParty <= 0;
function syncOrbit() {
  const cfg = has('D2') ? D.ORBIT[Math.max(1, Math.min(D.POWER_MAX, R.power)) - 1] : [];
  const key = cfg.join(',');
  if (R.orbitKey === key) return;
  R.orbitKey = key; R.orbit = [];
  cfg.forEach((n, L) => { for (let i = 0; i < n; i++) R.orbit.push({ L, i, n, x: R.pl.x, y: R.pl.y, rot: 0, tag: 'D2', hits: new WeakMap() }); });
}
function addSaw(sx, sy, ang, life, tag, o) {
  if (!(o && (o.party || o.free)) && R.saws.filter(w => !w.party && !w.free).length >= SK.sawCap) return;
  R.saws.push(Object.assign({ x: sx, y: sy, vx: Math.cos(ang) * SK.sawSpeed, vy: Math.sin(ang) * SK.sawSpeed, life, tag, rot: 0, gap: SK.kidHitGap, hits: new WeakMap() }, o || {}));
}
// 復仇者聯盟：往四面八方平均噴出（不受 sawCap 限制，免得胎教圓鋸佔滿時噴不出來）
function avenge(p) { for (let i = 0; i < SK.avengerN; i++) addSaw(p.x, p.y, Math.PI / 8 + i * Math.PI * 2 / SK.avengerN, SK.kidT, 'D6', { free: 1, units: SK.kidUnits }); }
function sawParty() {
  syncOrbit();
  const n = Math.max(SK.sawPartyMin, R.orbit.length * 2), p = R.pl;
  for (let i = 0; i < n; i++) addSaw(p.x, p.y, -Math.PI / 2 + i * Math.PI * 2 / n, SK.sawPartyT, 'D1', { party: 1, gap: SK.sawHitGap });
  R.sawParty = SK.sawPartyT + 0.6;   // 派對期間身邊的圓鋸飛出去了，飛回來才重新環繞
}
// 圓鋸打一下；kid＝這下可以觸發圓鋸胎教（環繞、派對圓鋸才會，胎教生出來的不會再生）
function sawHit(w, kid) {
  const now = R.clock, rr = SK.sawR;
  for (const e of R.enemies) {
    if (e.dead || !onScreen(e) || Math.hypot(e.x - w.x, e.y - w.y) > rr + Math.max(e.w, e.h) * 0.4) continue;
    if ((w.hits.get(e) || 0) > now) continue;
    w.hits.set(e, now + (w.gap || SK.sawHitGap)); TAG = w.tag; hurtEnemy(e, roll(w.units || SK.sawUnits)); boom(w.x, w.y, '#e8e8e8', 2);
    if (kid && has('D4') && Math.random() * 100 < SK.kidChance) addSaw(w.x, w.y, Math.random() * Math.PI * 2, SK.kidT, 'D4', { units: SK.kidUnits });
  }
  const bs = R.boss;
  if (bossOn() && Math.abs(bs.x - w.x) < rr + bs.w * 0.4 && Math.abs(bs.y - w.y) < rr + bs.h * 0.4 && (w.hits.get(bs) || 0) <= now) {
    w.hits.set(bs, now + (w.gap || SK.sawHitGap)); TAG = w.tag; hurtBoss(roll(w.units || SK.sawUnits), w.x, w.y);
    if (kid && has('D4') && Math.random() * 100 < SK.kidChance) addSaw(w.x, w.y, Math.random() * Math.PI * 2, SK.kidT, 'D4', { units: SK.kidUnits });
  }
}
function stepSaws(dt, fighting) {
  const p = R.pl;
  syncOrbit();
  R.sawParty = Math.max(0, R.sawParty - dt);
  const spin = SK.orbitSpin * (has('D5') ? SK.typhoon : 1);
  R.sawA += spin * dt;
  if (orbitOn()) R.orbit.forEach(w => {
    const dir = w.L === 1 ? -1 : 1, a = dir * R.sawA + w.i * Math.PI * 2 / w.n + w.L * 0.5;
    w.x = p.x + Math.cos(a) * SK.orbitR[w.L]; w.y = p.y + Math.sin(a) * SK.orbitR[w.L]; w.rot += dt * 14;
    if (fighting) sawHit(w, true);
  });
  R.saws = R.saws.filter(w => {
    w.rot += dt * 16;
    if (w.ret) {   // 伐木派對結束：飛回飛機身邊
      const d = Math.hypot(p.x - w.x, p.y - w.y), sp = 360;
      w.x += (p.x - w.x) / (d || 1) * Math.min(d, sp * dt); w.y += (p.y - w.y) / (d || 1) * Math.min(d, sp * dt);
      return d > 10 && (w.ret -= dt) > 0;
    }
    w.life -= dt; w.x += w.vx * dt; w.y += w.vy * dt;
    if (w.x < 5 && w.vx < 0 || w.x > W - 5 && w.vx > 0) w.vx = -w.vx;
    if (w.y < 5 && w.vy < 0 || w.y > H - 5 && w.vy > 0) w.vy = -w.vy;
    if (fighting || R.phase === 'clear') sawHit(w, !!w.party);
    if (w.life <= 0) { if (w.party) { w.ret = 0.6; return true; } return false; }
    return true;
  });
}
// 敵人子彈碰到圓鋸：派對圓鋸一律消除；居合斬＝環繞圓鋸 25%（每顆子彈只擲一次）
function sawBlock(b) {
  for (const w of R.saws) if (w.party && !w.ret && Math.abs(b.x - w.x) < 8 && Math.abs(b.y - w.y) < 8) { boom(b.x, b.y, '#e8e8e8', 2); return true; }
  if (has('D3') && orbitOn() && !b.iai) for (const w of R.orbit) if (Math.abs(b.x - w.x) < 7 && Math.abs(b.y - w.y) < 7) { b.iai = 1; if (Math.random() * 100 < SK.iaiChance) { boom(b.x, b.y, '#e8e8e8', 3); return true; } break; }
  return false;
}

// ---------------- 第 17 輪：不孤單砲台 ----------------
// R.turrets：src＝'E2' 砲台放送（佔 Power+1 的名額）／'E1' 買1送1／'E5' 富二代（這兩種不佔名額）；第 21 輪：每台飛機全部加起來最多 SK.turretCap 座；fly＝丟出去飛行中（還不會打、也不會被打）
const turretMax = () => SK.turretHp + (has('E3') ? 1 : 0);
function throwTurret(sx, sy, tx, ty, src) {
  if (R.turrets.filter(q => q.hp > 0).length >= SK.turretCap) return;   // R.turrets 是目前這台飛機自己的
  const hp = turretMax();
  R.turrets.push({ x: sx, y: sy, tx: Math.max(10, Math.min(W - 10, tx)), tyy: Math.max(36, Math.min(H - 30, ty)), fly: 1, hp, max: hp, src, ang: -Math.PI / 2, fire: Math.random() * SK.turretFire, mis: SK.uniGap * Math.random() });
}
function hitTurret(q) {
  q.hp--;
  if (q.hp > 0) return;
  boom(q.x, q.y, '#7dff4f', 10);
  if (has('E4')) explode(q.x, q.y, SK.turretBoomR, SK.turretBoomDmg, true, 'E4');   // 砲台復仇
  if (has('E5') && Math.random() * 100 < SK.heirChance) for (let i = 0; i < 2; i++) { const a = Math.random() * Math.PI * 2; throwTurret(q.x, q.y, q.x + Math.cos(a) * 30, q.y + Math.sin(a) * 30, 'E5'); }   // 砲台富二代
}
function stepTurrets(dt, fighting) {
  const p = R.pl;
  if (fighting && has('E2') && (R.tm.E2 -= dt) <= 0) {
    R.tm.E2 = SK.turretGap;
    if (R.turrets.filter(q => q.src === 'E2').length < R.power + 1) throwTurret(p.x, p.y - 10, p.x + (Math.random() - 0.5) * 50, p.y - 70 - Math.random() * 40, 'E2');
  }
  const mit = has('E7'), flat = mit ? SK.mitDmg : 0, cadd = mit ? SK.mitCrit : 0;
  for (const q of R.turrets) {
    if (q.fly) {
      const d = Math.hypot(q.tx - q.x, q.tyy - q.y), s = SK.turretThrow * dt;
      if (d <= s) { q.x = q.tx; q.y = q.tyy; q.fly = 0; boom(q.x, q.y, '#c8c8c8', 4); }
      else { q.x += (q.tx - q.x) / d * s; q.y += (q.tyy - q.y) / d * s; }
      continue;
    }
    if (!fighting) continue;
    const tg = nearest(q.x, q.y);
    if (!tg) continue;
    q.ang = Math.atan2(tg.y - q.y, tg.x - q.x);
    if ((q.fire -= dt) <= 0) {   // 固定 LV2：兩發平行
      q.fire = SK.turretFire;
      const c = Math.cos(q.ang), s = Math.sin(q.ang), sp = 320;
      for (const o of [-3, 3]) R.bullets.push({ x: q.x + c * 7 - s * o, y: q.y + s * 7 + c * o, vx: c * sp, vy: s * sp, tag: 'E2', flat, cadd });
    }
    if (has('E6') && (q.mis -= dt) <= 0) { q.mis = SK.uniGap; addMissile(q.x, q.y, q.ang, SK.missileSpeed, SK.uniDmg, { homing: true, tag: 'E6', flat, cadd }); }   // 砲台讀大學
  }
}

// ---------------- 更新：技能 ----------------
function stepSkills(dt) {
  const p = R.pl, tm = R.tm, fighting = R.phase === 'play' || R.phase === 'warn' || R.phase === 'boss' || (R.phase === 'train' && R.train.run);
  p.shield = Math.max(0, p.shield - dt);
  if (fighting) {
    // A 飛彈快遞
    if (has('A2') && (tm.A2 -= dt) <= 0) { tm.A2 = SK.autoGap; addMissile(p.x - 10, p.y, -Math.PI / 2 - 0.7, SK.missileSpeed, SK.autoDmg, { homing: true, tag: 'A2' }); addMissile(p.x + 10, p.y, -Math.PI / 2 + 0.7, SK.missileSpeed, SK.autoDmg, { homing: true, tag: 'A2' }); }
    if (has('A5') && (tm.A5 -= dt) <= 0) { tm.A5 = SK.saleGap; for (let i = 0; i < SK.saleN; i++) { addMissile(p.x - 10 - i * 4, p.y + i * 3, -Math.PI / 2, SK.saleSpeed, SK.saleDmg, { small: 1 }); addMissile(p.x + 10 + i * 4, p.y + i * 3, -Math.PI / 2, SK.saleSpeed, SK.saleDmg, { small: 1 }); } }
    if (has('A6') && (tm.A6 -= dt) <= 0) {
      tm.A6 = SK.babyGap;
      addMissile(p.x, p.y - 14, -Math.PI / 2, 220, 0, { big: 1, dest: { x: p.x, y: Math.max(30, p.y - 80) }, arrive: m => {
        explode(m.x, m.y, SK.babyR, SK.babyDmg, true, 'A6');
        for (let i = 0; i < SK.babyN; i++) addMissile(m.x, m.y, i * Math.PI * 2 / SK.babyN, 170, SK.babyKidDmg, { homing: true, tag: 'A6' });
      } });
    }
    // B 量子光線
    // 量化交易：左右側飛一段（慢一點看得出來）再 90 度轉上，像「L」；靠牆時縮短側飛距離免得飛出畫面
    if (has('B6') && (tm.B6 -= dt) <= 0) { tm.B6 = SK.tradeGap; addBeam(p.x, p.y + 12, Math.PI / 2, { tag: 'B6' }); }   // 第 13 輪：量化交易改成往正下方射 1 道光束

    // C 3D列印
    const fast = has('C5') ? SK.fastGap : 0;
    if (has('C2') && (tm.C2 -= dt) <= 0) { tm.C2 = SK.droneGap - fast; addDrones(['L1', 'R1'], SK.droneHp); }
    if (has('C3') && (tm.C3 -= dt) <= 0) { tm.C3 = SK.tankGap - fast; addDrones(['F'], SK.tankHp); }
    if (has('C7') && (tm.C7 -= dt) <= 0) { tm.C7 = SK.worldGap - fast; addDrones(['L2', 'R2'], SK.droneHp); }
  }
  stepSaws(dt, fighting);
  stepTurrets(dt, fighting);
  stepMinions(dt, fighting);
  // 飛彈派對
  if (R.party) {
    R.party.next -= dt;
    if (R.party.next <= 0 && R.party.k < SK.partyN) {
      const k = R.party.k++, c = R.party.order[k] % 4, r = Math.floor(R.party.order[k] / 4);   // 第 11 輪：20 顆隨機順序炸滿 4×5 格
      const tx = W * (0.125 + 0.25 * c) + (Math.random() - 0.5) * 16, ty = H * (0.08 + 0.17 * r) + (Math.random() - 0.5) * 14;
      R.party.next = SK.partyGap;
      addMissile(p.x, p.y - 10, Math.atan2(ty - p.y, tx - p.x), 360, 0, { big: 1, dest: { x: tx, y: ty }, life: 1.5, force: 1, arrive: m => explode(m.x, m.y, SK.partyR, SK.partyDmg, true, 'A1') });
    }
    if (R.party.k >= SK.partyN && R.party.next <= 0) R.party = null;
  }
  // 量子光環
  if (R.aura > 0) {
    R.aura -= dt; R.auraT -= dt;
    if (R.auraT <= 0) {
      R.auraT = SK.auraTick;
      TAG = 'B1';
      for (const e of R.enemies.slice()) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < SK.auraR + e.w / 3) hurtEnemy(e, roll(SK.auraDmg));
      if (bossOn() && Math.abs(R.boss.x - p.x) < SK.auraR + R.boss.w * 0.4 && Math.abs(R.boss.y - p.y) < SK.auraR + R.boss.h * 0.4) hurtBoss(roll(SK.auraDmg), p.x, p.y - 30);
    }
  }
  // 假飛機
  const dc = R.decoy;
  if (dc) {
    dc.t += dt; dc.y = Math.max(dc.ty, dc.y - 160 * dt);
    if (dc.hp <= 0 || dc.t > SK.decoyMaxT) { R.decoy = null; explode(dc.x, dc.y, 9999, SK.decoyDmg, true, 'C1'); R.shake = 0.5; }
  }
  // 無人機跟隨
  R.drones.forEach(d => { const [tx, ty] = dronePos(d, p); d.x += (tx - d.x) * Math.min(1, dt * 12); d.y += (ty - d.y) * Math.min(1, dt * 12); d.inv = Math.max(0, (d.inv || 0) - dt); });
  // 飛彈
  // 第 11 輪：filter 途中新生的飛彈（懷孕飛彈的小飛彈、寄生飛彈）先放進新陣列，最後再接回去（以前會被 filter 的結果蓋掉）
  const oldM = R.missiles; R.missiles = [];
  const keepM = oldM.filter(m => {
    const ny = !m.bone && misHas('A7', m.tag);
    m.life -= dt; m.age += dt;
    if (m.homing && m.age > 0.12) {
      const tg = nearest(m.x, m.y);
      if (tg) { const cur = Math.atan2(m.vy, m.vx); let d = Math.atan2(tg.y - m.y, tg.x - m.x) - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); const na = cur + Math.max(-7 * dt, Math.min(7 * dt, d)); m.vx = Math.cos(na) * m.sp; m.vy = Math.sin(na) * m.sp; }
    }
    m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.dest) {
      if (Math.hypot(m.dest.x - m.x, m.dest.y - m.y) < 8 || m.life <= 0) { m.arrive(m); if (ny) explode(m.x, m.y, SK.nyR, SK.nyDmg, false, 'A7'); return false; }
      return true;
    }
    TAG = m.tag || 'A5';
    for (const e of R.enemies) if (!e.dead && onScreen(e) && hitBox(m, e.x, e.y, e.w * 0.8, e.h * 0.8)) { hurtEnemy(e, roll(m.units, false, m.flat || 0, m.cadd || 0)); if (ny) explode(m.x, m.y, SK.nyR, SK.nyDmg, false, 'A7'); return false; }
    if (bossOn() && hitBox(m, R.boss.x, R.boss.y, R.boss.w * 0.75, R.boss.h * 0.75)) { hurtBoss(roll(m.units, false, m.flat || 0, m.cadd || 0), m.x, m.y); if (ny) explode(m.x, m.y, SK.nyR, SK.nyDmg, false, 'A7'); return false; }
    return m.life > 0 && m.y > -30 && m.y < H + 30 && m.x > -30 && m.x < W + 30;
  });
  let nb = 0, nm = 0; R.missiles = keepM.concat(R.missiles).filter(m => m.bone ? nb++ < SK.spearCap : nm++ < SK.missileCap);
}

// 第 18 輪：子彈移動＋打敵人包成函式，本機跑一次、傭兵（asMerc）再跑一次
function stepBullets(dt) {
  // 玩家子彈／紫光束移動（量子糾纏：碰邊反彈；量化交易：飛一段後轉上）
  const edge = has('B3');
  const oldB = R.bullets; R.bullets = [];   // 第 11 輪：碰邊時雙縫干涉新生的光束不要被 filter 吃掉
  const keepB = oldB.filter(b => {
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (!b.beam) return b.y > -10 && b.y < H + 10 && b.x > -10 && b.x < W + 10;   // 第 17 輪：砲台會往下打，加下緣
    b.life -= dt;
    if (b.turn != null && (b.turn -= dt) <= 0) { b.turn = null; b.vx = 0; b.vy = -SK.beamSpeed; }
    if (edge && b.b > 0) {
      let hit = false;
      // 第 6 輪：碰邊往畫面內隨機方向彈（全畫面亂竄）
      let nx = 0, ny = 0;
      if (b.x < 1 && b.vx < 0) nx = 1; else if (b.x > W - 1 && b.vx > 0) nx = -1;
      if (b.y < 1 && b.vy < 0) ny = 1; else if (b.y > H - 1 && b.vy > 0) ny = -1;
      if (nx || ny) { const base = Math.atan2(ny, nx), a = base + (Math.random() - 0.5) * 2.4; b.vx = Math.cos(a) * SK.beamSpeed; b.vy = Math.sin(a) * SK.beamSpeed; b.turn = null; b.last = null; bounced(b); }
    }
    return b.life > 0 && b.y > -10 && b.y < H + 10 && b.x > -10 && b.x < W + 10;
  });
  R.bullets = keepB.concat(R.bullets.slice(0, Math.max(0, SK.beamCap + SK.minionBeamCap - keepB.filter(b => b.beam).length)));

  // 子彈打敵人（紫光束：打到後折射向附近敵人）
  const foes = R.enemies.filter(e => !e.dead && onScreen(e));   // 第 22 輪：先挑出打得到的，光束很多時省運算
  R.bullets.forEach(b => {
    if (b.used) return;
    let tg = null;
    for (const e of foes) { if (e.dead || e === b.last || !hitBox(b, e.x, e.y, e.w * 0.85, e.h * 0.85)) continue; tg = e; break; }
    if (!tg && bossOn() && R.boss !== b.last && hitBox(b, R.boss.x, R.boss.y, R.boss.w * 0.8, R.boss.h * 0.8)) tg = R.boss;
    if (!tg) return;
    const h = b.beam ? roll(b.mul, true, has('B5') ? SK.tunnelFlat : 0, b.cadd || 0, b.cdadd || 0) : roll(1, false, b.flat || 0, b.cadd || 0);
    TAG = b.tag || (b.beam ? 'B2' : 'gun');
    if (tg === R.boss) { hurtBoss(h, b.x, b.y); if (Math.random() < 0.3) boom(b.x, b.y, '#fff', 2); }
    else hurtEnemy(tg, h);
    if (b.beam && b.b > 0) {
      b.last = tg;
      const nx = nearest(b.x, b.y, tg), ang = nx ? Math.atan2(nx.y - b.y, nx.x - b.x) : Math.random() * Math.PI * 2;   // 第 6 輪：附近沒敵人就隨機方向
      b.vx = Math.cos(ang) * SK.beamSpeed; b.vy = Math.sin(ang) * SK.beamSpeed;
      boom(b.x, b.y, '#c8b8ff', 2);
      bounced(b);
    } else b.used = 1;
  });
  R.bullets = R.bullets.filter(b => !b.used);
}

// ---------------- 更新 ----------------
game.step = dt => {
  if (!R) return;
  const p = R.pl;
  G.terrain.step(dt);
  R.fx = R.fx.filter(f => (f.x += f.vx * dt, f.y += f.vy * dt, f.vx *= 0.94, f.vy *= 0.94, (f.life -= dt) > 0));
  R.texts = R.texts.filter(o => (o.y -= 20 * dt, (o.life -= dt) > 0));
  R.shake = Math.max(0, R.shake - dt);
  R.phaseT += dt; R.clock += dt;
  if (R.phase === 'over') { if (R.phaseT > 1.4 && !R.reported) { R.reported = 1; G.ui && G.ui.gameOver(); } return; }
  if (R.phase === 'clear') { if (R.phaseT > 2.2 && !R.reported) { R.reported = 1; G.ui && G.ui.stageClear(); } }

  // 玩家移動
  const kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), ky = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
  if (kx || ky) { const l = Math.hypot(kx, ky), sp = effSpeed(); p.x = Math.max(8, Math.min(W - 8, p.x + kx / l * sp * dt)); p.y = Math.max(20, Math.min(H - 12, p.y + ky / l * sp * dt)); }
  p.inv = Math.max(0, p.inv - dt);
  R.skillCd = R.skillCd.map(c => Math.max(0, c - dt));
  if (R.phase !== 'clear' && !(R.train && !R.train.run)) { p.fire -= dt; if (p.fire <= 0) { firePlayer(); p.fire = 1 / game.fireRate(R.st, R.power); } }

  // 木頭人訓練場：計時、自動放技能
  if (R.phase === 'train') {
    if (R.train.run) { R.train.time += dt; if (R.train.auto) R.skillCd.forEach((c, i) => { if (c <= 0 && has(loadout().skills[i])) game.useSkill(i); }); }
  }
  // 關卡進度
  else if (R.phase === 'play') {
    R.t += dt; R.waveT -= dt;
    if (R.t < D.STAGE_LEN && R.waveT <= 0) { spawnWave(); R.waveT = Math.max(1.3, D.WAVE_GAP - R.stage * 0.15); }
    if (R.t >= D.STAGE_LEN && (R.enemies.length === 0 || R.t > D.STAGE_LEN + 5)) { R.phase = 'warn'; R.phaseT = 0; }
  } else if (R.phase === 'warn' && R.phaseT > 2.2) spawnBoss();

  stepSkills(dt);
  for (const M of R.mercs) stepMerc(M, dt, R.phase === 'play' || R.phase === 'warn' || R.phase === 'boss');
  R.blasts = R.blasts.filter(b => (b.life -= dt) > 0);
  R.flash = Math.max(0, R.flash - dt);
  stepBullets(dt); eachMerc(() => stepBullets(dt));

  // 敵人
  R.enemies.forEach(e => {
    e.age += dt; e.hit = Math.max(0, e.hit - dt);
    if (onScreen(e)) e.vt = (e.vt || 0) + dt;   // 第 16 輪：在畫面內的秒數
    if (e.dummy) return;   // 木頭人不會動也不會打人
    if (e.dive) {
      if (e.age < e.delay) return;
      if (!e.locked) { e.locked = 1; const a = Math.atan2(p.y - e.y, p.x - e.x); e.vx = Math.cos(a) * e.d.sp; e.vy = Math.sin(a) * e.d.sp; }
      e.x += e.vx * dt; e.y += e.vy * dt;
    } else if (e.d.move === 'zig') { e.y += e.vy * dt; e.x = e.x0 + Math.sin(e.age * 2.2) * 34; e.flip = Math.cos(e.age * 2.2) < 0; }
    else if (e.d.move === 'hop') e.y += e.vy * dt * (0.3 + 1.4 * Math.abs(Math.sin(e.age * 3.5)));   // 第 8 輪：蛙、沙蟲、章魚一跳一跳
    else e.y += e.vy * dt;
    if (e.d.shoot && e.y > 0 && e.y < H * 0.7) { e.shot -= dt; if (e.shot <= 0) { e.shot = e.d.shoot / (1 + (R.stage - 1) * 0.12); const a = aim(e.x, e.y); eShot(e.x, e.y + 8, a, 90 + R.stage * 6); if (e.d.big) { eShot(e.x, e.y + 8, a - 0.3, 90); eShot(e.x, e.y + 8, a + 0.3, 90); } } }
    if (!e.dead) { bumpTurrets(e); eachMerc(() => bumpTurrets(e)); }
    for (const M of R.mercs) if (!e.dead && !M.dead && hitBox(M.c.pl, e.x, e.y, e.w * 0.7 + 6, e.h * 0.7 + 6)) { hurtMerc(M); if (!e.d.big) e.hp = 0, e.dead = 1, boom(e.x, e.y, e.d.pal.m, 10); }
    if (!e.dead && !e.dummy && hitBox(p, e.x, e.y, e.w * 0.7 + 6, e.h * 0.7 + 6)) { hurtPlayer(); if (!e.d.big) e.hp = 0, e.dead = 1, boom(e.x, e.y, e.d.pal.m, 10); }
  });

  R.enemies = R.enemies.filter(e => !e.dead && e.y < H + 40 && e.x > -60 && e.x < W + 60);

  // Boss
  const bs = R.boss;
  if (bs && bs.hp > 0) {
    bs.age += dt; bs.hit = Math.max(0, bs.hit - dt);
    if (bs.y < 100) bs.y += 50 * dt;
    else {
      bs.x = W / 2 + Math.sin(bs.age * 0.7) * (W / 2 - bs.w / 2 - 6);
      const rage = bs.hp < bs.max / 2 ? 0.65 : 1, by = bs.y + bs.h / 2 - 8;
      let pat = bs.d.pattern; if (pat === 'mix') pat = Math.floor(bs.age / 4) % 2 ? 'spiral' : 'fan';
      bs.shot -= dt;
      if (bs.shot <= 0) {
        if (pat === 'fan') { const a0 = aim(bs.x, by), n = 7 + Math.min(4, R.stage); for (let i = 0; i < n; i++) eShot(bs.x, by, a0 + (i - (n - 1) / 2) * 0.16, 95); bs.shot = 1.25 * rage; }
        else if (pat === 'spiral') { bs.a += 0.42; for (let k = 0; k < 3; k++) eShot(bs.x, by, bs.a + k * Math.PI * 2 / 3, 80); bs.shot = 0.13 * rage; }
        else if (pat === 'rain') { eShot(bs.x - bs.w / 2 + Math.random() * bs.w, by, Math.PI / 2 + (Math.random() - 0.5) * 0.6, 70 + Math.random() * 50); if (Math.random() < 0.18) for (let i = -1; i <= 1; i++) eShot(bs.x, by, aim(bs.x, by) + i * 0.2, 110); bs.shot = 0.2 * rage; }
      }
    }
    if (hitBox(p, bs.x, bs.y, bs.w * 0.7, bs.h * 0.7)) hurtPlayer();
    for (const M of R.mercs) if (!M.dead && hitBox(M.c.pl, bs.x, bs.y, bs.w * 0.7, bs.h * 0.7)) hurtMerc(M);
  }

  // 敵方子彈：先打假飛機、再打無人機（擋子彈）、最後才打本體
  R.ebullets = R.ebullets.filter(b => {
    if (b.dead) return false;
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (blockShot(b) || R.mercs.some(M => asMerc(M, () => blockShot(b)))) return false;   // 第 18 輪：傭兵的假飛機／無人機／砲台／圓鋸也會擋
    for (const M of R.mercs) if (!M.dead && Math.abs(b.x - M.c.pl.x) < 5 && Math.abs(b.y - M.c.pl.y) < 6) { hurtMerc(M); return false; }
    if (Math.abs(b.x - p.x) < 5 && Math.abs(b.y - p.y) < 6) { hurtPlayer(); return false; }
    return b.y > -10 && b.y < H + 10 && b.x > -10 && b.x < W + 10;
  });
  R.drones = R.drones.filter(d => d.hp > 0);
  R.turrets = R.turrets.filter(q => q.hp > 0);
  for (const M of R.mercs) { M.c.drones = M.c.drones.filter(d => d.hp > 0); M.c.turrets = M.c.turrets.filter(q => q.hp > 0); }

  // 掉落物
  R.drops = R.drops.filter(d => {
    d.y += 45 * dt;
    if (Math.abs(d.x - p.x) < 14 && Math.abs(d.y - p.y) < 14) {
      if (d.k === 'power') { if (R.power < D.POWER_MAX) { R.power++; popText(p.x, p.y - 16, t('火力 UP!'), '#7dff4f'); } else { earn(500); popText(p.x, p.y - 16, '+$500', '#ffe600'); } }
      else { R.hp = Math.min(R.maxHp, R.hp + 1); popText(p.x, p.y - 16, '+❤', '#ff3b3b'); }
      return false;
    }
    return d.y < H + 10;
  });
};
// 敵人子彈被擋下：假飛機、無人機、砲台、圓鋸（在 asMerc 裡呼叫就是傭兵的）
// 第 20 輪：肉盾無人機爆掉，本機 HP +2（R.hp 永遠是本機的，傭兵的肉盾也算；不超過上限）
function tankHeal() {
  if (R.phase === 'over' || R.hp <= 0 || R.hp >= R.maxHp) return;
  const me = R.inMerc ? R.inMerc.c.pl : R.pl, n = Math.min(SK.tankHeal, R.maxHp - R.hp);
  R.hp += n; popText(me.x, me.y - 16, '+' + n + '❤', '#ff3b3b');
}
function blockShot(b) {
  if (necroBlock(b)) return true;
  const dc = R.decoy;
  if (dc && dc.hp > 0 && Math.abs(b.x - dc.x) < 12 && Math.abs(b.y - dc.y) < 12) { dc.hp--; boom(b.x, b.y, '#ffffff', 3); return true; }
  const gang = has('C6');
  for (const d of R.drones) {
    if (d.hp <= 0 || Math.abs(b.x - d.x) > 8 || Math.abs(b.y - d.y) > 8) continue;
    if (gang && Math.random() * 100 < effDodge()) continue;   // 飛機幫派：小飛機閃避＝本體
    if (d.inv > 0) { boom(b.x, b.y, '#ffffff', 2); return true; }   // 第 18 輪：無敵 1 秒內照樣幫本機消子彈、不扣血
    d.hp--; d.inv = SK.droneInv; boom(b.x, b.y, '#00e5ff', 3);
    if (d.hp <= 0) { explode(d.x, d.y, SK.droneR, SK.droneDmg, true, 'C2'); if (d.slot === 'F') tankHeal(); }
    return true;
  }
  for (const q of R.turrets) { if (q.hp > 0 && !q.fly && Math.abs(b.x - q.x) < 7 && Math.abs(b.y - q.y) < 7) { hitTurret(q); boom(b.x, b.y, '#7dff4f', 3); return true; } }
  return sawBlock(b);   // 第 17 輪：伐木派對的圓鋸、居合斬
}
function bumpTurrets(e) {
  for (const q of R.turrets) if (q.hp > 0 && !q.fly && (q.bump || 0) <= R.clock && hitBox(q, e.x, e.y, e.w * 0.7 + 6, e.h * 0.7 + 6)) { q.bump = R.clock + 0.5; hitTurret(q); }
}
function bossDown() {
  const bs = R.boss;
  earn(1000 * R.stage); R.ebullets.length = 0; R.shake = 0.6;
  for (let i = 0; i < 6; i++) boom(bs.x + (Math.random() - 0.5) * bs.w, bs.y + (Math.random() - 0.5) * bs.h, '#ff7a00', 20);
  popText(bs.x, bs.y, '+$' + 1000 * R.stage, '#ffe600');
  R.enemies.forEach(e => { e.dead = 1; boom(e.x, e.y, e.d.pal.m, 8); }); R.enemies.length = 0;
  const tidy = () => { R.party = null; R.decoy = null; R.saws = R.saws.filter(w => w.party); R.sawParty = Math.min(R.sawParty, 0.01); };
  tidy(); eachMerc(tidy);
  R.phase = 'clear'; R.phaseT = 0;
}

// ---------------- 繪製 ----------------
const HEART = A.sprite(['.kk.kk.', 'kppkppk', 'kpwpppk', 'kpppppk', '.kpppk.', '..kpk..', '...k...'], { p: '#ff3b3b' }, 'heart');
const PBOX = A.sprite(['kkkkkkk', 'kgggggk', 'kgkkkgk', 'kgkggk.', 'kgkkgk.', 'kgkgggk', 'kkkkkkk'], null, 'pbox');
// 文字：位置對齊到實際像素、字型用高解析度畫，所以銳利
function txt(s, tx, ty, size, col, align) {
  x.font = `bold ${size}px "Press Start 2P", "Courier New", monospace`; x.textAlign = align || 'center'; x.textBaseline = 'middle';
  const px = Math.round(tx * K) / K, py = Math.round(ty * K) / K, o = Math.max(1, Math.round(size / 8)) ;
  x.fillStyle = '#12002b'; x.fillText(s, px + o, py + o); x.fillText(s, px - o / 2, py + o); x.fillText(s, px + o, py - o / 2);
  x.fillStyle = col; x.fillText(s, px, py);
}
function drawMissile(m) {
  if (m.bone) {   // 骨矛：白色長骨
    x.save(); x.translate(m.x, m.y); x.rotate(Math.atan2(m.vy, m.vx));
    x.fillStyle = '#12002b'; x.fillRect(-7, -2, 15, 4); x.fillStyle = '#f4f1e4'; x.fillRect(-6, -1, 12, 2); x.fillRect(-7, -2, 2, 4); x.fillStyle = '#c8b8ff'; x.fillRect(5, -1, 3, 2);
    x.restore(); return;
  }
  const a = Math.atan2(m.vy, m.vx), L = m.big ? 7 : m.small ? 4 : 5, w = m.big ? 3 : 2;
  x.save(); x.translate(m.x, m.y); x.rotate(a);
  x.fillStyle = '#12002b'; x.fillRect(-L - 1, -w / 2 - 1, L * 2 + 2, w + 2);
  x.fillStyle = '#e8e8e8'; x.fillRect(-L, -w / 2, L * 2, w);
  x.fillStyle = '#ff7a00'; x.fillRect(L - 2, -w / 2, 2, w);
  x.fillStyle = Math.random() < 0.5 ? '#ffe600' : '#ff7a00'; x.fillRect(-L - 3, -1, 3, 2);
  x.restore();
}
// 第 17 輪：圓鋸（銀色鋸齒、中心色：環繞橘／派對黃／胎教・復仇綠）、砲台（藍底座＋砲管朝目標＋綠色血條）
function drawSaw(sx, sy, rot, kind) {
  const cx = Math.round(sx), cy = Math.round(sy);
  x.save(); x.translate(cx, cy); x.rotate(rot);
  x.fillStyle = '#12002b'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 4); x.fillRect(-6, -1.5, 12, 3); }
  x.fillStyle = '#e8e8e8'; for (let i = 0; i < 4; i++) { x.rotate(Math.PI / 4); x.fillRect(-5, -1, 10, 2); }
  x.beginPath(); x.arc(0, 0, 3.6, 0, Math.PI * 2); x.fillStyle = '#12002b'; x.fill();
  x.beginPath(); x.arc(0, 0, 2.8, 0, Math.PI * 2); x.fillStyle = '#b8c4cc'; x.fill();
  x.fillStyle = kind === 1 ? '#ffe600' : kind === 2 ? '#7dff4f' : '#ff7a00'; x.fillRect(-1, -1, 2, 2);
  x.restore();
}
function drawTurret(q) {
  const tx = Math.round(q.x), ty = Math.round(q.y);
  x.save(); x.translate(tx, ty); x.rotate(q.fly ? R.clock * 12 : q.ang);
  x.fillStyle = '#12002b'; x.fillRect(0, -2, 9, 4); x.fillStyle = '#e8e8e8'; x.fillRect(0, -1, 8, 2);
  x.restore();
  x.fillStyle = '#12002b'; x.fillRect(tx - 5, ty - 4, 10, 9); x.fillStyle = q.src === 'E2' ? '#3a7bd5' : '#00b8d9'; x.fillRect(tx - 4, ty - 3, 8, 7);
  x.fillStyle = '#8ff4ff'; x.fillRect(tx - 2, ty - 2, 4, 2);
  for (let i = 0; i < q.max; i++) { x.fillStyle = i < q.hp ? '#7dff4f' : '#12002b'; x.fillRect(tx - q.max * 1.5 + i * 3, ty + 7, 2, 2); }
}
function drawBeam(b) {
  const v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v;
  x.lineCap = 'round';
  x.strokeStyle = '#6a3dff'; x.lineWidth = 3; x.beginPath(); x.moveTo(b.x - ux * 9, b.y - uy * 9); x.lineTo(b.x, b.y); x.stroke();
  x.strokeStyle = '#e6dcff'; x.lineWidth = 1; x.beginPath(); x.moveTo(b.x - ux * 8, b.y - uy * 8); x.lineTo(b.x, b.y); x.stroke();
}
// 第 18 輪：一架飛機的子彈／飛彈／砲台（R 目前是誰就畫誰）
function drawShots() {
  R.bullets.forEach(b => { if (b.beam) return drawBeam(b); x.fillStyle = '#ffe600'; x.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 4, 3, 8); x.fillStyle = '#fff'; x.fillRect(Math.round(b.x), Math.round(b.y) - 3, 1, 6); });
  R.missiles.forEach(drawMissile);
  R.turrets.forEach(drawTurret);
}
// 一架飛機本體＋假飛機、無人機、圓鋸、光環／護盾；M＝傭兵（血條顏色 D.MERC.ui）
function drawBody(plane, M) {
  const p = R.pl;
  if (R.decoy) { const dc = R.decoy; x.globalAlpha = 0.85; x.drawImage(plane, Math.round(dc.x - 17), Math.round(dc.y - 15), 34, 30); x.globalAlpha = 1; for (let i = 0; i < SK.decoyHp; i++) { x.fillStyle = i < dc.hp ? '#7dff4f' : '#12002b'; x.fillRect(Math.round(dc.x) - 10 + i * 4, Math.round(dc.y) + 17, 3, 2); } }
  R.drones.forEach(d => {
    const dx = Math.round(d.x), dy = Math.round(d.y);
    if (d.inv > 0 && Math.floor(d.inv * 15) % 2) return;   // 無敵中閃爍
    if (d.slot === 'F') x.drawImage(A.flash(plane), dx - 11, dy - 10, 22, 20);
    x.drawImage(plane, dx - 8, dy - 7, 17, 15);
    for (let i = 0; i < d.max; i++) { x.fillStyle = i < d.hp ? '#00e5ff' : '#12002b'; x.fillRect(dx - d.max + i * 2, dy + 9, 1, 2); }
  });
  drawMinions();
  if (R.orbit.length && R.sawParty <= 0 && has('D2')) R.orbit.forEach(w => drawSaw(w.x, w.y, w.rot, 0));
  R.saws.forEach(w => drawSaw(w.x, w.y, w.rot, w.party ? 1 : 2));
  if (R.phase !== 'over' && !(p.inv > 0 && Math.floor(p.inv * 15) % 2)) {
    x.fillStyle = (M ? D.FLAME.merc[M.i] : D.FLAME.me)[Math.random() < 0.5 ? 0 : 1]; x.fillRect(Math.round(p.x) - 2, Math.round(p.y) + 14, 4, 3 + Math.floor(Math.random() * 5));
    x.drawImage(plane, Math.round(p.x - 17), Math.round(p.y - 15), 34, 30);
  }
  if (M) for (let i = 0; i < M.maxHp; i++) { x.fillStyle = i < M.hp ? D.MERC.ui[M.i] : '#12002b'; x.fillRect(Math.round(p.x) - M.maxHp * 2 + i * 4, Math.round(p.y) + 17, 3, 2); }
  if (R.aura > 0) { const r = SK.auraR + Math.sin(performance.now() / 60) * 2; x.globalAlpha = 0.35; x.fillStyle = '#6a3dff'; x.beginPath(); x.arc(p.x, p.y, r, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1; x.strokeStyle = '#e6dcff'; x.lineWidth = 2; x.stroke(); }
  else if (p.shield > 0) { x.globalAlpha = 0.5 + 0.3 * Math.sin(performance.now() / 50); x.strokeStyle = M ? D.MERC.ui[M.i] : '#00e5ff'; x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, 20, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; }
}
function draw() {
  x.setTransform(K, 0, 0, K, 0, 0);
  x.save();
  if (R && R.shake > 0) x.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  G.terrain.draw(x, R ? R.stage : 1);
  if (!R) { x.restore(); return; }

  R.drops.forEach(d => { const img = d.k === 'power' ? PBOX : HEART, bob = Math.sin(performance.now() / 150) * 1.5; x.drawImage(img, Math.round(d.x - img.width), Math.round(d.y - img.height + bob), img.width * 2, img.height * 2); });
  R.enemies.forEach(e => {
    const img = e.hit > 0 ? A.flash(e.img) : e.img, ex = Math.round(e.x - e.w / 2), ey = Math.round(e.y - e.h / 2);
    if (e.d.kind === 'px' && (e.dive ? e.vx < 0 : e.flip)) { x.save(); x.translate(ex + e.w, ey); x.scale(-1, 1); x.drawImage(img, 0, 0, e.w, e.h); x.restore(); }   // 大世界小怪原圖面向右，往左走就翻面
    else x.drawImage(img, ex, ey, e.w, e.h);
  });
  const bs = R.boss;
  if (bs && bs.hp > 0) {
    const img = bs.hit > 0 ? A.flash(bs.img) : bs.img;
    x.drawImage(img, Math.round(bs.x - bs.w / 2), Math.round(bs.y - bs.h / 2), bs.w, bs.h);
    x.fillStyle = '#12002b'; x.fillRect(10, 24, W - 20, 10);
    x.fillStyle = '#ff3b3b'; x.fillRect(12, 26, (W - 24) * bs.hp / bs.max, 6);
    x.fillStyle = '#ffe600'; x.fillRect(12, 26, (W - 24) * bs.hp / bs.max, 2);
    txt(t(bs.d.n), W / 2, 44, 10, '#ffe600');
  }
  // 第 18 輪：本機／傭兵的子彈、飛彈、砲台各畫一次（傭兵用 asMerc 換成它的那份）
  drawShots(); eachMerc(drawShots);
  R.blasts.forEach(b => { if (!b.r) return; const k = 1 - b.life / b.max; x.globalAlpha = 0.6 * (1 - k); x.strokeStyle = '#ffe600'; x.lineWidth = 3; x.beginPath(); x.arc(b.x, b.y, b.r * (0.4 + 0.6 * k), 0, Math.PI * 2); x.stroke(); x.fillStyle = '#ff7a00'; x.globalAlpha = 0.25 * (1 - k); x.fill(); x.globalAlpha = 1; });
  const EB = D.EBULLET, pulse = Math.floor(performance.now() / 120) % 2;
  R.ebullets.forEach(b => { const bx = Math.round(b.x), by = Math.round(b.y); x.fillStyle = EB.edge; x.fillRect(bx - 4, by - 3, 8, 6); x.fillRect(bx - 3, by - 4, 6, 8); x.fillStyle = EB.fill; x.fillRect(bx - 3, by - 2, 6, 4); x.fillRect(bx - 2, by - 3, 4, 6); x.fillStyle = EB.core; x.fillRect(bx - 1 - pulse, by - 1, 2 + pulse, 2); });
  eachMerc(M => drawBody(A.mercPlane(game.mercLook(M.i), M.i), M));
  drawBody(A.plane(game.look()), null);
  R.fx.forEach(f => { x.fillStyle = f.col; x.fillRect(Math.round(f.x), Math.round(f.y), f.sz, f.sz); });
  if (R.flash > 0) { x.globalAlpha = R.flash * 1.5; x.fillStyle = '#fff3c0'; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
  R.texts.forEach(o => txt(o.s, o.x, o.y, o.size, o.col));

  // HUD
  for (let i = 0; i < R.maxHp; i++) { x.globalAlpha = i < R.hp ? 1 : 0.25; x.drawImage(HEART, 6 + i * 16, 6, 14, 14); }
  x.globalAlpha = 1;
  txt('PWR ' + (R.power >= D.POWER_MAX ? 'MAX' : R.power), W - 6, 13, 9, '#7dff4f', 'right');
  R.mercs.filter(M => M.dead).forEach((M, j) => txt(t('傭兵復活 {n}', { n: Math.ceil(M.revive) }), W - 6, 27 + j * 11, 8, D.MERC.ui[M.i], 'right'));
  if (R.phase === 'play') { x.fillStyle = '#12002b'; x.fillRect(6, H - 8, W - 12, 4); x.fillStyle = '#ffe600'; x.fillRect(6, H - 8, (W - 12) * Math.min(1, R.t / D.STAGE_LEN), 4); }
  if (R.phase === 'warn' && Math.floor(R.phaseT * 4) % 2 === 0) { x.fillStyle = 'rgba(255,0,60,.35)'; x.fillRect(0, H / 2 - 22, W, 44); txt('WARNING!!', W / 2, H / 2 - 6, 18, '#ffe600'); txt(t('關底頭目來襲'), W / 2, H / 2 + 12, 9, '#fff'); }
  if (R.phase === 'play' && R.t < 2) txt('STAGE ' + R.stage, W / 2, H / 2 - 20, 20, '#ffe600');
  if (R.phase === 'train' && !R.train.run) txt(t('按「開始」打木頭人'), W / 2, H / 2 + 40, 10, '#ffe600');
  if (R.phase === 'clear') txt('STAGE CLEAR!', W / 2, H / 2 - 20, 18, '#7dff4f');
  if (R.phase === 'over') txt('GAME OVER', W / 2, H / 2 - 20, 20, '#ff3b3b');
  if (G.paused && R.phase !== 'over' && R.phase !== 'clear') txt('PAUSE', W / 2, H / 2, 20, '#fff');
  x.restore();
}

// ---------------- 主迴圈 ----------------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (R && !G.paused && !document.hidden) game.step(dt);
  else if (!R) G.terrain.step(dt);
  fit();
  draw();
  G.ui && G.ui.hudTick && G.ui.hudTick();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();
