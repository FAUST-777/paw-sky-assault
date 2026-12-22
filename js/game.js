// 遊戲核心：往上飛的縱向射擊。邏輯解析度 240×400，畫面用像素放大
window.G = window.G || {};
(function () {
const D = G.D, A = G.A, t = G.t;
const W = D.W, H = D.H, SC = 2, BOSS_SC = 2;
const cv = document.getElementById('cv'), x = cv.getContext('2d');
x.imageSmoothingEnabled = false;

let R = null;               // 本局狀態
const game = G.game = { get R() { return R; } };

// 第 3 輪：由部件算能力值（傷害、愛心、速度、閃避率 1~50%）
const partOf = (type, id) => D.PARTS[type].find(q => q.id === id) || D.PARTS[type][0];
game.stats = lo => ({
  dmg: partOf('nose', lo.nose).dmg, hearts: partOf('body', lo.body).hearts, speed: partOf('wing', lo.wing).speed,
  dodge: Math.max(D.DODGE_MIN, Math.min(D.DODGE_MAX, partOf('tail', lo.tail).dodge)),
});
const loadout = () => (G.S && G.S.loadout) || D.DEFAULT_LOADOUT;
// 整備後套用到本局：愛心上限跟著機身變，現有愛心不會超過上限
game.applyLoadout = () => { if (!R) return; R.st = game.stats(loadout()); R.maxHp = R.st.hearts; R.hp = Math.min(R.hp, R.maxHp); };

// 技能效果（預留）：key＝D.SKILLS 的 id，函式收到本局狀態 R。之後補技能時寫在這裡。
//   例：G.SKILL_FX.skill1 = R => { R.ebullets.length = 0; };
G.SKILL_FX = {};

// ---------------- 背景 ----------------
const stars = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 20 + Math.random() * 80, z: Math.random() < 0.3 ? 2 : 1 }));
const clouds = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * W, y: i * 70, w: 30 + Math.random() * 50, s: 40 + Math.random() * 30 }));

// ---------------- 開局／關卡 ----------------
game.start = (stage = 1, keep) => {
  const st = game.stats(loadout());
  R = {
    stage, st, maxHp: st.hearts, score: keep ? keep.score : 0, hp: keep ? Math.min(st.hearts, keep.hp) : st.hearts, power: keep ? keep.power : 1, energy: keep ? keep.energy : 0,
    pl: { x: W / 2, y: H - 50, inv: 1, fire: 0 },
    bullets: [], ebullets: [], enemies: [], drops: [], fx: [], texts: [],
    t: 0, waveT: 1, phase: 'play', phaseT: 0, boss: null,
    skillCd: Array(D.SKILL_SLOTS).fill(0), kills: 0, shake: 0,
  };
  G.paused = false;
};
game.nextStage = () => { const k = { score: R.score, hp: Math.min(R.maxHp, R.hp + 1), power: R.power, energy: R.energy }; game.start(R.stage + 1, k); };
const hpMul = () => 1 + (R.stage - 1) * 0.35;
const sky = () => D.SKY[(R ? R.stage - 1 : 0) % D.SKY.length];

// ---------------- 產生敵人 ----------------
function spawnEnemy(id, ex, ey, extra) {
  const d = D.ENEMIES[id], img = A.enemy(id, d), sc = d.big ? 3 : SC;
  const e = Object.assign({ id, d, img, sc, w: img.width * sc, h: img.height * sc, x: ex, y: ey, x0: ex, hp: d.elite ? Math.ceil(d.hp * D.ELITE_HP_MUL * hpMul()) : 1, age: 0, shot: d.shoot ? d.shoot * (0.5 + Math.random()) : 0, hit: 0, vx: 0, vy: d.sp }, extra || {});
  R.enemies.push(e);
}
function spawnWave() {
  const list = D.WAVES.filter(w => !w.from || R.stage >= w.from), w = list[Math.floor(Math.random() * list.length)];
  const n = w.n + Math.floor((R.stage - 1) / 2);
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
  const hp = Math.ceil(b.hp * hpMul());
  R.boss = { d: b, img, w: img.width * BOSS_SC, h: img.height * BOSS_SC, x: W / 2, y: -70, hp, max: hp, age: 0, shot: 1.5, a: 0, hit: 0, mode: 0 };
  R.phase = 'boss';
}

// ---------------- 子彈 ----------------
function firePlayer() {
  const p = R.pl, lv = R.power, sp = -320;
  const shot = (dx, ang) => R.bullets.push({ x: p.x + dx, y: p.y - 15, vx: Math.sin(ang) * -sp, vy: Math.cos(ang) * sp, dmg: R.st.dmg });
  if (lv === 1) shot(0, 0);
  else if (lv === 2) { shot(-4, 0); shot(4, 0); }
  else if (lv === 3) { shot(0, 0); shot(-6, -0.18); shot(6, 0.18); }
  else if (lv === 4) { shot(-3, 0); shot(3, 0); shot(-8, -0.2); shot(8, 0.2); }
  else { shot(0, 0); shot(-5, -0.1); shot(5, 0.1); shot(-9, -0.28); shot(9, 0.28); }
}
function eShot(sx, sy, ang, sp, col) { R.ebullets.push({ x: sx, y: sy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, col: col || '#ff2e88' }); }
const aim = (sx, sy) => Math.atan2(R.pl.y - sy, R.pl.x - sx);

// ---------------- 輸入 ----------------
const keys = {};
addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (['1', '2', '3'].includes(e.key) && R && R.phase !== 'over') game.useSkill(+e.key - 1);
  if ((e.key === 'Escape' || e.key.toLowerCase() === 'p') && G.ui) G.ui.togglePause();
  if (e.key.startsWith('Arrow') || e.key === ' ') e.preventDefault();
});
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
let drag = null;
const toLogic = (cx, cy) => { const r = cv.getBoundingClientRect(); return { x: (cx - r.left) / r.width * W, y: (cy - r.top) / r.height * H }; };
cv.addEventListener('pointerdown', e => { if (!R) return; drag = toLogic(e.clientX, e.clientY); cv.setPointerCapture(e.pointerId); });
cv.addEventListener('pointermove', e => {
  if (!drag || !R || G.paused) return;
  const q = toLogic(e.clientX, e.clientY);
  R.pl.x = Math.max(8, Math.min(W - 8, R.pl.x + (q.x - drag.x) * 1.3));
  R.pl.y = Math.max(20, Math.min(H - 12, R.pl.y + (q.y - drag.y) * 1.3));
  drag = q;
});
const endDrag = () => { drag = null; };
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);

// ---------------- 技能（預留）----------------
game.useSkill = i => {
  const sid = loadout().skills[i], d = D.SKILLS.find(s => s.id === sid);
  if (!R) return;
  if (!d) { G.ui && G.ui.toast(t('這個欄位沒有放技能，到「整備」設定')); return; }
  const fx = G.SKILL_FX[d.id];
  if (d.locked || !fx) { G.ui && G.ui.toast(t('技能開發中，敬請期待！')); return; }
  if (R.skillCd[i] > 0) { G.ui && G.ui.toast(t('技能冷卻中')); return; }
  if (R.energy < d.cost) { G.ui && G.ui.toast(t('能量不足'), 'bad'); return; }
  R.energy -= d.cost; R.skillCd[i] = d.cd; fx(R);
};

// ---------------- 特效 ----------------
function boom(bx, by, col, n) {
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, s = 30 + Math.random() * 110; R.fx.push({ x: bx, y: by, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.4 + Math.random() * 0.4, col: Math.random() < 0.5 ? col : '#ffe600', sz: Math.random() < 0.3 ? 3 : 2 }); }
}
const popText = (tx, ty, s, col, size) => { if (R.texts.length > 60) R.texts.shift(); R.texts.push({ x: tx, y: ty, s, col: col || '#fff', life: 0.8, size: size || 8 }); };
const hitBox = (a, ax, ay, aw, ah) => Math.abs(a.x - ax) < aw / 2 && Math.abs(a.y - ay) < ah / 2;

function hurtPlayer() {
  const p = R.pl; if (p.inv > 0 || R.phase === 'over' || R.phase === 'clear') return;
  if (Math.random() * 100 < R.st.dodge) { p.inv = D.PLAYER.dodgeInv; popText(p.x, p.y - 18, t('閃避!'), '#00e5ff'); return; }
  R.hp--; p.inv = D.PLAYER.inv; R.power = Math.max(1, R.power - 1); R.shake = 0.3;
  boom(p.x, p.y, '#00e5ff', 18);
  if (R.hp <= 0) { R.phase = 'over'; R.phaseT = 0; boom(p.x, p.y, '#ff2e88', 40); }
}
function killEnemy(e) {
  R.score += e.d.score * R.stage; R.kills++; R.energy = Math.min(D.ENERGY_MAX, R.energy + 4);
  boom(e.x, e.y, e.d.pal.m, e.d.big ? 30 : 14); popText(e.x, e.y - 8, '+' + e.d.score * R.stage, '#ffe600');
  const r = Math.random();
  if (r < D.DROP.heart) R.drops.push({ x: e.x, y: e.y, k: 'heart' });
  else if (r < D.DROP.heart + D.DROP.power + (e.d.big ? 0.5 : 0)) R.drops.push({ x: e.x, y: e.y, k: 'power' });
}

// ---------------- 更新 ----------------
game.step = dt => {
  if (!R) return;
  const p = R.pl;
  // 背景永遠捲動（往上飛的感覺）
  stars.forEach(s => { s.y += s.s * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } });
  clouds.forEach(c => { c.y += c.s * dt; if (c.y > H + 20) { c.y = -30; c.x = Math.random() * W; c.w = 30 + Math.random() * 50; } });
  R.fx = R.fx.filter(f => (f.x += f.vx * dt, f.y += f.vy * dt, f.vx *= 0.94, f.vy *= 0.94, (f.life -= dt) > 0));
  R.texts = R.texts.filter(o => (o.y -= 20 * dt, (o.life -= dt) > 0));
  R.shake = Math.max(0, R.shake - dt);
  R.phaseT += dt;
  if (R.phase === 'over') { if (R.phaseT > 1.4 && !R.reported) { R.reported = 1; G.ui && G.ui.gameOver(); } return; }
  if (R.phase === 'clear') { if (R.phaseT > 2.2 && !R.reported) { R.reported = 1; G.ui && G.ui.stageClear(); } }

  // 玩家移動
  const kx = (keys.arrowright || keys.d ? 1 : 0) - (keys.arrowleft || keys.a ? 1 : 0), ky = (keys.arrowdown || keys.s ? 1 : 0) - (keys.arrowup || keys.w ? 1 : 0);
  if (kx || ky) { const l = Math.hypot(kx, ky); p.x = Math.max(8, Math.min(W - 8, p.x + kx / l * R.st.speed * dt)); p.y = Math.max(20, Math.min(H - 12, p.y + ky / l * R.st.speed * dt)); }
  p.inv = Math.max(0, p.inv - dt);
  R.skillCd = R.skillCd.map(c => Math.max(0, c - dt));
  if (R.phase !== 'clear') { p.fire -= dt; if (p.fire <= 0) { firePlayer(); p.fire = D.PLAYER.fire * (R.power >= 5 ? 0.8 : 1); } }

  // 關卡進度
  if (R.phase === 'play') {
    R.t += dt; R.waveT -= dt;
    if (R.t < D.STAGE_LEN && R.waveT <= 0) { spawnWave(); R.waveT = Math.max(1.3, D.WAVE_GAP - R.stage * 0.15); }
    if (R.t >= D.STAGE_LEN && (R.enemies.length === 0 || R.t > D.STAGE_LEN + 5)) { R.phase = 'warn'; R.phaseT = 0; }
  } else if (R.phase === 'warn' && R.phaseT > 2.2) spawnBoss();

  // 玩家子彈
  R.bullets = R.bullets.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; return b.y > -10 && b.x > -10 && b.x < W + 10; });

  // 敵人
  R.enemies.forEach(e => {
    e.age += dt; e.hit = Math.max(0, e.hit - dt);
    if (e.dive) {
      if (e.age < e.delay) return;
      if (!e.locked) { e.locked = 1; const a = Math.atan2(p.y - e.y, p.x - e.x); e.vx = Math.cos(a) * e.d.sp; e.vy = Math.sin(a) * e.d.sp; }
      e.x += e.vx * dt; e.y += e.vy * dt;
    } else if (e.d.move === 'zig') { e.y += e.vy * dt; e.x = e.x0 + Math.sin(e.age * 2.2) * 34; }
    else e.y += e.vy * dt;
    if (e.d.shoot && e.y > 0 && e.y < H * 0.7) { e.shot -= dt; if (e.shot <= 0) { e.shot = e.d.shoot / (1 + (R.stage - 1) * 0.12); const a = aim(e.x, e.y); eShot(e.x, e.y + 8, a, 90 + R.stage * 6, e.d.pal.m); if (e.d.big) { eShot(e.x, e.y + 8, a - 0.3, 90, e.d.pal.m); eShot(e.x, e.y + 8, a + 0.3, 90, e.d.pal.m); } } }
    if (hitBox(p, e.x, e.y, e.w * 0.7 + 6, e.h * 0.7 + 6)) { hurtPlayer(); if (!e.d.big) e.hp = 0, e.dead = 1, boom(e.x, e.y, e.d.pal.m, 10); }
  });

  // 子彈打敵人
  R.bullets.forEach(b => {
    for (const e of R.enemies) {
      if (e.hp <= 0 || !hitBox(b, e.x, e.y, e.w * 0.85, e.h * 0.85)) continue;
      e.hp -= b.dmg; e.hit = 0.06; b.used = 1;
      if (e.d.elite) popText(b.x + (Math.random() - 0.5) * 8, b.y, String(b.dmg), '#ffffff', 7);
      if (e.hp <= 0 && !e.dead) { e.dead = 1; killEnemy(e); }
      break;
    }
    const bs = R.boss;
    if (!b.used && bs && bs.hp > 0 && bs.y > 0 && hitBox(b, bs.x, bs.y, bs.w * 0.8, bs.h * 0.8)) {
      bs.hp -= b.dmg; bs.hit = 0.05; b.used = 1;
      popText(b.x + (Math.random() - 0.5) * 10, b.y, String(b.dmg), '#ffe600', 7);
      if (Math.random() < 0.3) boom(b.x, b.y, '#fff', 2);
      if (bs.hp <= 0) bossDown();
    }
  });
  R.bullets = R.bullets.filter(b => !b.used);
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
        if (pat === 'fan') { const a0 = aim(bs.x, by), n = 7 + Math.min(4, R.stage); for (let i = 0; i < n; i++) eShot(bs.x, by, a0 + (i - (n - 1) / 2) * 0.16, 95, bs.d.col); bs.shot = 1.25 * rage; }
        else if (pat === 'spiral') { bs.a += 0.42; for (let k = 0; k < 3; k++) eShot(bs.x, by, bs.a + k * Math.PI * 2 / 3, 80, k % 2 ? '#00e5ff' : bs.d.col); bs.shot = 0.13 * rage; }
        else if (pat === 'rain') { eShot(bs.x - bs.w / 2 + Math.random() * bs.w, by, Math.PI / 2 + (Math.random() - 0.5) * 0.6, 70 + Math.random() * 50, bs.d.col); if (Math.random() < 0.18) for (let i = -1; i <= 1; i++) eShot(bs.x, by, aim(bs.x, by) + i * 0.2, 110, '#ff2e88'); bs.shot = 0.2 * rage; }
      }
    }
    if (hitBox(p, bs.x, bs.y, bs.w * 0.7, bs.h * 0.7)) hurtPlayer();
  }

  // 敵方子彈
  R.ebullets = R.ebullets.filter(b => { b.x += b.vx * dt; b.y += b.vy * dt; if (Math.abs(b.x - p.x) < 5 && Math.abs(b.y - p.y) < 6) { hurtPlayer(); return false; } return b.y > -10 && b.y < H + 10 && b.x > -10 && b.x < W + 10; });

  // 掉落物
  R.drops = R.drops.filter(d => {
    d.y += 45 * dt;
    if (Math.abs(d.x - p.x) < 14 && Math.abs(d.y - p.y) < 14) {
      if (d.k === 'power') { if (R.power < D.POWER_MAX) { R.power++; popText(p.x, p.y - 16, t('火力 UP!'), '#7dff4f'); } else { R.score += 500; popText(p.x, p.y - 16, '+500', '#ffe600'); } }
      else { R.hp = Math.min(R.maxHp, R.hp + 1); popText(p.x, p.y - 16, '+❤', '#ff5c8a'); }
      return false;
    }
    return d.y < H + 10;
  });
};
function bossDown() {
  const bs = R.boss;
  R.score += 1000 * R.stage; R.energy = D.ENERGY_MAX; R.ebullets.length = 0; R.shake = 0.6;
  for (let i = 0; i < 6; i++) boom(bs.x + (Math.random() - 0.5) * bs.w, bs.y + (Math.random() - 0.5) * bs.h, bs.d.col, 20);
  popText(bs.x, bs.y, '+' + 1000 * R.stage, '#ffe600');
  R.enemies.forEach(e => { boom(e.x, e.y, e.d.pal.m, 8); }); R.enemies.length = 0;
  R.phase = 'clear'; R.phaseT = 0;
}

// ---------------- 繪製 ----------------
const HEART = A.sprite(['.kk.kk.', 'kppkppk', 'kpwpppk', 'kpppppk', '.kpppk.', '..kpk..', '...k...'], { p: '#ff2e88' }, 'heart');
const PBOX = A.sprite(['kkkkkkk', 'kgggggk', 'kgkkkgk', 'kgkggk.', 'kgkkgk.', 'kgkgggk', 'kkkkkkk'], null, 'pbox');
function txt(s, tx, ty, size, col, align) {
  x.font = `bold ${size}px "Press Start 2P", monospace`; x.textAlign = align || 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#12002b'; x.fillText(s, tx + 1, ty + 1); x.fillText(s, tx + 2, ty + 2);
  x.fillStyle = col; x.fillText(s, tx, ty);
}
function draw() {
  const s = sky();
  x.save();
  if (R && R.shake > 0) x.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
  // 撞色漸層：用色帶切出像素感
  const bands = 10;
  for (let i = 0; i < bands; i++) { x.fillStyle = mix(s.top, s.bot, i / (bands - 1)); x.fillRect(-4, Math.floor(i * H / bands) - 4, W + 8, Math.ceil(H / bands) + 8); }
  x.fillStyle = s.cloud; x.globalAlpha = 0.35;
  clouds.forEach(c => { const cx = Math.round(c.x), cy = Math.round(c.y); x.fillRect(cx - c.w / 2, cy, c.w, 6); x.fillRect(cx - c.w / 3, cy - 4, c.w * 0.6, 4); x.fillRect(cx - c.w / 2 + 6, cy + 6, c.w - 12, 3); });
  x.globalAlpha = 1;
  stars.forEach(st => { x.fillStyle = st.z === 2 ? s.star : '#ffffff'; x.fillRect(Math.round(st.x), Math.round(st.y), st.z, st.z * (st.s > 70 ? 3 : 1)); });
  if (!R) { x.restore(); return; }

  R.drops.forEach(d => { const img = d.k === 'power' ? PBOX : HEART, bob = Math.sin(performance.now() / 150) * 1.5; x.drawImage(img, Math.round(d.x - img.width), Math.round(d.y - img.height + bob), img.width * 2, img.height * 2); });
  R.enemies.forEach(e => { const img = e.hit > 0 ? A.flash(e.img, 'f_' + e.id) : e.img; x.drawImage(img, Math.round(e.x - e.w / 2), Math.round(e.y - e.h / 2), e.w, e.h); });
  const bs = R.boss;
  if (bs && bs.hp > 0) {
    const img = bs.hit > 0 ? A.flash(bs.img, 'fb_' + bs.d.id) : bs.img;
    x.drawImage(img, Math.round(bs.x - bs.w / 2), Math.round(bs.y - bs.h / 2), bs.w, bs.h);
    // Boss 血條
    x.fillStyle = '#12002b'; x.fillRect(10, 24, W - 20, 10);
    x.fillStyle = '#ff2e88'; x.fillRect(12, 26, (W - 24) * bs.hp / bs.max, 6);
    x.fillStyle = '#ffe600'; x.fillRect(12, 26, (W - 24) * bs.hp / bs.max, 2);
    txt(t(bs.d.n), W / 2, 44, 10, '#ffe600');
  }
  R.bullets.forEach(b => { x.fillStyle = '#ffe600'; x.fillRect(Math.round(b.x) - 1, Math.round(b.y) - 4, 3, 8); x.fillStyle = '#fff'; x.fillRect(Math.round(b.x), Math.round(b.y) - 3, 1, 6); });
  R.ebullets.forEach(b => { const bx = Math.round(b.x), by = Math.round(b.y); x.fillStyle = '#12002b'; x.fillRect(bx - 3, by - 3, 6, 6); x.fillStyle = b.col; x.fillRect(bx - 2, by - 2, 4, 4); x.fillStyle = '#fff'; x.fillRect(bx - 1, by - 1, 1, 1); });
  const p = R.pl;
  if (R.phase !== 'over' && !(p.inv > 0 && Math.floor(p.inv * 15) % 2)) {
    const sh = A.plane(loadout());   // 17×15 放大 2 倍，中心在 p
    x.fillStyle = Math.random() < 0.5 ? '#ff7a00' : '#ffe600'; x.fillRect(Math.round(p.x) - 2, Math.round(p.y) + 14, 4, 3 + Math.floor(Math.random() * 5));
    x.drawImage(sh, Math.round(p.x - 17), Math.round(p.y - 15), 34, 30);
  }
  R.fx.forEach(f => { x.fillStyle = f.col; x.fillRect(Math.round(f.x), Math.round(f.y), f.sz, f.sz); });
  R.texts.forEach(o => txt(o.s, o.x, o.y, o.size, o.col));

  // HUD
  for (let i = 0; i < R.maxHp; i++) { x.globalAlpha = i < R.hp ? 1 : 0.25; x.drawImage(HEART, 6 + i * 16, 6, 14, 14); }
  x.globalAlpha = 1;
  txt('PWR ' + (R.power >= D.POWER_MAX ? 'MAX' : R.power), W - 6, 13, 8, '#7dff4f', 'right');
  if (R.phase === 'play') { x.fillStyle = '#12002b'; x.fillRect(6, H - 8, W - 12, 4); x.fillStyle = '#ffe600'; x.fillRect(6, H - 8, (W - 12) * Math.min(1, R.t / D.STAGE_LEN), 4); }
  if (R.phase === 'warn' && Math.floor(R.phaseT * 4) % 2 === 0) { x.fillStyle = 'rgba(255,0,60,.35)'; x.fillRect(0, H / 2 - 22, W, 44); txt('WARNING!!', W / 2, H / 2 - 6, 18, '#ffe600'); txt(t('關底頭目來襲'), W / 2, H / 2 + 12, 9, '#fff'); }
  if (R.phase === 'play' && R.t < 2) txt('STAGE ' + R.stage, W / 2, H / 2 - 20, 20, '#ffe600');
  if (R.phase === 'clear') txt('STAGE CLEAR!', W / 2, H / 2 - 20, 18, '#7dff4f');
  if (R.phase === 'over') txt('GAME OVER', W / 2, H / 2 - 20, 20, '#ff2e88');
  if (G.paused && R.phase !== 'over' && R.phase !== 'clear') txt('PAUSE', W / 2, H / 2, 20, '#fff');
  x.restore();
}
function mix(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = s => Math.round(((pa >> s) & 255) * (1 - k) + ((pb >> s) & 255) * k);
  return `rgb(${ch(16)},${ch(8)},${ch(0)})`;
}

// ---------------- 主迴圈 ----------------
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (R && !G.paused && !document.hidden) game.step(dt);
  else if (!R) { stars.forEach(s => { s.y += s.s * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } }); clouds.forEach(c => { c.y += c.s * dt; if (c.y > H + 20) c.y = -30; }); }
  draw();
  G.ui && G.ui.hudTick && G.ui.hudTick();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
})();
