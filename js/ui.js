// 介面：存檔、取名字、標題、設定、暫停、過關／失敗、技能列
window.G = window.G || {};
(function () {
const D = G.D, t = G.t, $ = s => document.querySelector(s);
const ui = G.ui = {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.floor(n).toLocaleString();

// ---------------- 存檔 ----------------
let S;
function load() { try { S = JSON.parse(localStorage.getItem(D.SAVE_KEY)) || {}; } catch (e) { S = {}; } S.best = S.best || 0; S.maxStage = S.maxStage || 1; S.plays = S.plays || 0; S.settings = S.settings || {}; G.S = S; G.settings = S.settings; }
const save = () => { try { localStorage.setItem(D.SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 無痕模式存不了就算了 */ } };
ui.save = save;

// ---------------- 小工具 ----------------
ui.toast = (msg, cls) => { const d = document.createElement('div'); d.textContent = msg; if (cls) d.className = cls; $('#toast').appendChild(d); setTimeout(() => d.remove(), 2200); };
function modal(html, lock) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; ui.modalLock = !!lock; G.paused = true; }
function closeModal() { $('#modal').hidden = true; ui.modalLock = false; if (G.game.R && G.game.R.phase !== 'over' && G.game.R.phase !== 'clear') G.paused = false; }
const otherGames = () => `<div class="ogames"><div class="oglabel">🎮 ${t('作者其他遊戲')}</div><div class="oglist">${D.OTHER_GAMES.map(g => `<a class="oglink" href="${g.u}" target="_blank" rel="noopener noreferrer">${g.i} ${t(g.n)}</a>`).join('')}</div></div>`;
const donateBtn = () => `<a class="donate" href="${D.DONATE_URL}" target="_blank" rel="noopener noreferrer">💖 ${t('抖內作者')}</a>`;

// ---------------- 名字 ----------------
const nameWidth = s => [...s].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 2 : 1), 0);
function nameModal(first) {
  modal(`<h2>${first ? t('飛行員報到！') : t('修改名字')}</h2>
    <p class="muted">${t('請輸入你的名字。最多 {a} 個中文字或 {b} 個英文字。', { a: D.NAME_MAX / 2, b: D.NAME_MAX })}</p>
    <input id="nameIn" class="text-input" maxlength="12" autocomplete="off" value="${esc(S.name || '')}" placeholder="${esc(t('飛行員名字'))}">
    <p class="err" id="nameErr"></p>
    <div class="brow">${first ? '' : `<button data-close>${t('取消')}</button>`}<button class="primary" data-namesave>${t('確定')}</button></div>`, first);
  setTimeout(() => { const i = $('#nameIn'); i && i.focus(); }, 50);
}
function saveName() {
  const n = $('#nameIn').value.trim(), err = $('#nameErr');
  if (!n) { err.textContent = t('名字不能空白'); return; }
  if (nameWidth(n) > D.NAME_MAX) { err.textContent = t('名字太長了'); return; }
  const first = !S.name; S.name = n; save(); refreshTop(); closeModal();
  if (first) ui.toast(t('歡迎加入，{n}！準備出擊吧', { n }), 'good');
}

// ---------------- 頂列／標題 ----------------
function refreshTop() {
  $('#nameTxt').textContent = S.name || '—';
  $('#bestTxt').textContent = S.best ? t('最高分 {s}・最遠到第 {n} 關', { s: fmt(S.best), n: S.maxStage }) : '';
}
let lastScore = -1, lastStage = -1;
ui.hudTick = () => {
  const R = G.game.R;
  const sc = R ? R.score : 0, st = R ? R.stage : 1;
  if (sc !== lastScore) { $('#scoreTxt').textContent = fmt(sc); lastScore = sc; }
  if (st !== lastStage) { $('#stageTxt').textContent = 'STAGE ' + st; lastStage = st; }
  // 技能冷卻／能量
  const en = $('#energyBar'); if (en) en.style.width = (R ? R.energy / D.ENERGY_MAX * 100 : 0) + '%';
  D.SKILLS.forEach((d, i) => { const c = document.getElementById('cd' + i); if (c) c.style.transform = `scaleY(${R && d.cd ? R.skillCd[i] / d.cd : 0})`; });
};
function skillbar() {
  $('#skillbar').innerHTML = `<div class="energy"><span>⚡ ${t('能量')}</span><div class="bar"><i id="energyBar"></i></div></div>` +
    D.SKILLS.map((d, i) => `<button class="skill${d.locked ? ' locked' : ''}" data-skill="${i}"><span class="key">${d.key}</span><span class="ic">${d.i}</span><span>${d.locked ? t('待開放') : t(d.n)}</span><i class="cd" id="cd${i}"></i></button>`).join('');
}
function drawLogo() {
  const c = $('#logoCv'), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const cat = G.A.enemy('catSoldier', D.ENEMIES.catSoldier), dog = G.A.enemy('dogSoldier', D.ENEMIES.dogSoldier), sh = G.A.ship();
  x.drawImage(cat, 4, 14, 32, 30); x.drawImage(dog, 60, 14, 32, 28); x.drawImage(sh, 38, 2, 20, 16);
}

// ---------------- 開局／結束 ----------------
function startGame(stage) {
  if (!S.name) { nameModal(true); return; }
  $('#title').hidden = true; closeModal(); S.plays++; save();
  G.game.start(stage || 1);
}
function record() {
  const R = G.game.R; if (!R) return false;
  let nb = false;
  if (R.score > S.best) { S.best = R.score; nb = true; }
  S.maxStage = Math.max(S.maxStage, R.stage); save(); refreshTop();
  return nb;
}
ui.gameOver = () => {
  const R = G.game.R, nb = record();
  modal(`<h2>💥 GAME OVER</h2>
    <div class="sum"><span>${t('飛行員')}</span><b>${esc(S.name)}</b><span>${t('到達關卡')}</span><b>STAGE ${R.stage}</b><span>${t('分數')}</span><b>${fmt(R.score)}${nb ? ' 🏆NEW!' : ''}</b><span>${t('擊落')}</span><b>${R.kills}</b></div>
    <div class="brow"><button data-totitle>${t('回標題')}</button><button data-retry>${t('從第 1 關重來')}</button>${R.stage > 1 ? `<button class="primary" data-continue>${t('從第 {n} 關接關', { n: R.stage })}</button>` : ''}</div>`, true);
};
ui.stageClear = () => {
  const R = G.game.R; record();
  modal(`<h2>🎉 STAGE ${R.stage} CLEAR!</h2><p>${t('打倒了 {b}！', { b: t(D.BOSSES[(R.stage - 1) % D.BOSSES.length].n) })}</p>
    <div class="sum"><span>${t('分數')}</span><b>${fmt(R.score)}</b><span>${t('擊落')}</span><b>${R.kills}</b></div>
    <p class="muted small">${t('下一關會回復 1 顆愛心，敵人也會更硬。')}</p>
    <div class="brow"><button class="primary" data-next>▶ ${t('前往第 {n} 關', { n: R.stage + 1 })}</button></div>`, true);
};
ui.togglePause = () => {
  const R = G.game.R; if (!R || R.phase === 'over' || R.phase === 'clear') return;
  if (!$('#modal').hidden) { if (!ui.modalLock) closeModal(); return; }
  modal(`<h2>⏸ ${t('暫停中')}</h2><div class="brow"><button data-totitle>${t('放棄回標題')}</button><button class="primary" data-close>▶ ${t('繼續')}</button></div>`);
};

// ---------------- 個人檔案 ----------------
function profileModal() {
  modal(`<h2>👤 ${esc(S.name || '—')}</h2>
    <div class="sum"><span>${t('最高分')}</span><b>${fmt(S.best)}</b><span>${t('最遠關卡')}</span><b>STAGE ${S.maxStage}</b><span>${t('出擊次數')}</span><b>${S.plays}</b></div>
    <div class="brow"><button data-rename>✏️ ${t('修改名字')}</button>${donateBtn()}<button class="primary" data-close>${t('關閉')}</button></div>${otherGames()}`);
}

// ---------------- 系統設定 ----------------
function settingsModal() {
  modal(`<h2>⚙ ${t('系統設定')}</h2>
    <div class="sgroup"><div class="slabel">🔇 ${t('聲音')}</div><p class="muted small">${t('目前版本沒有音樂和音效。')}</p></div>
    <div class="sgroup"><div class="slabel">☕ ${t('支持作者')}</div><p class="muted small">${t('喜歡這款遊戲的話，歡迎抖內請作者喝杯咖啡，讓飛機旅行繼續飛下去！')}</p>${donateBtn()}${otherGames()}</div>
    <div class="sgroup"><div class="slabel">👤 ${t('飛行員')}</div><div class="wrow"><button data-rename>✏️ ${t('修改名字')}</button></div></div>
    <div class="sgroup"><div class="slabel">🔮 ${t('神秘模式')}</div><div class="wrow"><input id="secretCode" type="password" autocomplete="off" placeholder="${esc(t('輸入密碼'))}"><button class="primary" data-secret>${t('確定')}</button></div></div>
    <div class="sgroup"><div class="slabel">🗑️ ${t('重置遊戲紀錄')}</div><div class="wrow"><button class="danger" data-hardreset>${t('清除所有進度，重新開始')}</button></div></div>
    <div class="sgroup"><div class="slabel">📄 ${t('製作')}</div><p class="muted small">${t('角色、小怪、背景由程式繪製的像素圖；關底 Boss 沿用作者另一款遊戲《貓狗裝盔甲》的 Boss。')}</p></div>
    <div class="brow"><button class="primary" data-close>${t('關閉')}</button></div>`);
}

// ---------------- 事件 ----------------
let hardArm = 0;
document.addEventListener('click', e => {
  const q = s => e.target.closest(s);
  if (q('[data-start]')) return startGame(1);
  if (q('[data-namesave]')) return saveName();
  if (q('[data-close]')) return closeModal();
  if (q('[data-settings]')) return settingsModal();
  if (q('[data-profile]')) return S.name ? profileModal() : nameModal(true);
  if (q('[data-pause]')) return ui.togglePause();
  if (q('[data-rename]')) return nameModal(false);
  if (q('[data-retry]')) return startGame(1);
  if (q('[data-continue]')) { const st = G.game.R.stage; return startGame(st); }
  if (q('[data-next]')) { closeModal(); G.game.nextStage(); return; }
  if (q('[data-totitle]')) { closeModal(); record(); G.game.start(1); G.paused = true; $('#title').hidden = false; return; }
  const sk = q('[data-skill]'); if (sk) { G.game.R ? G.game.useSkill(+sk.dataset.skill) : ui.toast(t('技能開發中，敬請期待！')); return; }
  if (q('[data-secret]')) {
    const v = $('#secretCode').value.trim(), R = G.game.R;
    if (v !== D.SECRET_CODE) { ui.toast(t('密碼不對喔'), 'bad'); return; }
    if (!R || !$('#title').hidden) { ui.toast(t('請在出擊中使用'), 'bad'); return; }
    R.power = D.POWER_MAX; R.hp = Math.min(D.PLAYER.maxHp + 5, R.hp + 5); ui.toast(t('神秘力量啟動！火力全開、生命 +5'), 'good'); closeModal(); return;
  }
  if (q('[data-hardreset]')) {
    if (Date.now() - hardArm > 3000) { hardArm = Date.now(); ui.toast(t('再按一次確定清除'), 'bad'); return; }
    localStorage.removeItem(D.SAVE_KEY); location.reload(); return;
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && $('#nameIn') && !$('#modal').hidden) saveName(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !ui.modalLock) closeModal(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.game.R && $('#title').hidden && $('#modal').hidden) ui.togglePause(); });

// ---------------- 初始化 ----------------
load(); refreshTop(); skillbar(); drawLogo();
G.paused = true;
if (!S.name) nameModal(true);
})();
