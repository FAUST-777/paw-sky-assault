// 介面：存檔、取名字、標題、設定、暫停、過關／失敗、技能列
window.G = window.G || {};
(function () {
const D = G.D, t = G.t, $ = s => document.querySelector(s);
const ui = G.ui = {};
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.floor(n).toLocaleString();
const money = n => D.MONEY + ' ' + fmt(n);

// ---------------- 存檔 ----------------
let S;
function load() { try { S = JSON.parse(localStorage.getItem(D.SAVE_KEY)) || {}; } catch (e) { S = {}; } S.best = S.best || 0; S.maxStage = S.maxStage || 1; S.plays = S.plays || 0; S.settings = S.settings || {}; S.cleared = S.cleared || 0;
  S.loadout = Object.assign({}, G.D.DEFAULT_LOADOUT, S.loadout || {}); S.loadout.skills = (S.loadout.skills || []).slice(0, D.SKILL_SLOTS); while (S.loadout.skills.length < D.SKILL_SLOTS) S.loadout.skills.push('');
  // 第 4 輪：台幣錢包、子彈 Power 保底、已購買部件（舊存檔：已經過關解鎖的部件直接算買過）
  S.money = S.money || 0; S.powerLv = S.powerLv || 1;
  // 第 5 輪：技能節點；舊的預留技能欄位 skill1~3 換成三個主動技能
  S.skillNodes = Array.isArray(S.skillNodes) ? S.skillNodes : [];
  S.loadout.skills = S.loadout.skills.map((id, i) => /^skill\d$/.test(id) ? D.DEFAULT_LOADOUT.skills[i] : id);
  if (!Array.isArray(S.owned)) S.owned = Object.values(D.PARTS).flat().filter(p => p.price && p.need <= S.cleared).map(p => p.id);
  G.S = S; G.settings = S.settings; }
const save = () => { try { localStorage.setItem(D.SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 無痕模式存不了就算了 */ } };
ui.save = save;

// ---------------- 小工具 ----------------
ui.toast = (msg, cls) => { const d = document.createElement('div'); d.textContent = msg; if (cls) d.className = cls; $('#toast').appendChild(d); setTimeout(() => d.remove(), 2200); };
function modal(html, lock) { $('#modalBody').innerHTML = html; $('#modal').hidden = false; ui.modalLock = !!lock; G.paused = true; }
const hideModal = () => { $('#modal').hidden = true; ui.modalLock = false; };
// 關掉視窗：出擊中就繼續；已經過關／失敗的話，回到結算畫面（例如從過關畫面進整備再出來）
function closeModal() {
  hideModal();
  const R = G.game.R; if (!R || !$('#title').hidden) return;
  if ((R.phase === 'over' || R.phase === 'clear') && R.reported) { if (R.phase === 'over') ui.gameOver(); else ui.stageClear(); return; }
  G.paused = false;
}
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
  $('#bestTxt').textContent = S.best ? t('單局最高賺 {s}・最遠到第 {n} 關', { s: money(S.best), n: S.maxStage }) : '';
}
let lastScore = -1, lastStage = -1, lastSave = 0;
ui.hudTick = () => {
  const R = G.game.R;
  const sc = S.money, st = R ? R.stage : 1;   // 頂列顯示錢包台幣
  if (sc !== lastScore) { $('#scoreTxt').textContent = money(sc); lastScore = sc; }
  if (Date.now() - lastSave > 10000) { lastSave = Date.now(); save(); }
  if (st !== lastStage) { $('#stageTxt').textContent = 'STAGE ' + st; lastStage = st; }
  // 技能冷卻／能量
  const en = $('#energyBar'); if (en) en.style.width = (R ? R.energy / D.ENERGY_MAX * 100 : 0) + '%';
  S.loadout.skills.forEach((sid, i) => { const d = skillDef(sid), c = document.getElementById('cd' + i); if (c) c.style.transform = `scaleY(${R && d && d.cd ? R.skillCd[i] / d.cd : 0})`; });
};
const skillDef = id => D.SKILLS.find(s => s.id === id);
function skillbar() {
  $('#skillbar').innerHTML = `<button class="skill prep" data-prep><span class="ic">🔧</span><span>${t('整備')}</span></button><div class="energy"><span>⚡ ${t('能量')}</span><div class="bar"><i id="energyBar"></i></div></div>` +
    S.loadout.skills.map((sid, i) => { const d = skillDef(sid), lk = d && !S.skillNodes.includes(d.id); return d ? `<button class="skill${lk ? ' locked' : ''}" data-skill="${i}"><span class="key">${i + 1}</span><span class="ic">${d.i}</span><span>${lk ? t('未解鎖') : t(d.n)}</span><i class="cd" id="cd${i}"></i></button>`
      : `<button class="skill locked" data-skill="${i}"><span class="key">${i + 1}</span><span class="ic">＋</span><span>${t('空欄位')}</span></button>`; }).join('');
}

// ---------------- 第 3 輪：整備（組裝飛機＋技能配置）；第 4 輪：能力值面板＋商店分頁 ----------------
const partUnlocked = p => S.allParts || S.cleared >= p.need;
const partOwned = p => !p.price || S.allParts || S.owned.includes(p.id);
let prepTab = 'build';
function statPanel(st) {
  const R = G.game.R, pw = R && $('#title').hidden ? R.power : G.game.powerFloor();
  const cells = [['💥', '傷害', st.dmg], ['⚡', '攻速', G.game.fireRate(st, pw).toFixed(1) + '/s'], ['🎯', '暴率', st.crit + '%'], ['💢', '暴傷', st.critDmg + '%'],
    ['❤', '最大HP', st.hearts], ['💨', '速度', st.speed], ['🌀', '閃避', st.dodge + '%'], ['🔫', 'Power', 'LV ' + (pw >= D.POWER_MAX ? 'MAX' : pw)]];
  return `<div class="pstats">${cells.map(([i, n, v]) => `<div>${i}${t(n)}<b>${v}</b></div>`).join('')}</div>`;
}
const partVal = (k, p) => k === 'nose' ? `${p.dmg}・${t('暴傷')}${p.critDmg}%` : k === 'body' ? '❤×' + p.hearts : k === 'wing' ? `${p.speed}・${t('攻速')}${p.atk}%` : `${p.dodge}%・${t('暴率')}${p.crit}%`;
function prepModal() {
  const lo = S.loadout, st = G.game.stats(lo), keep = $('#modalBody').scrollTop;
  const tabs = `<div class="tabs"><button class="${prepTab === 'build' ? 'on' : ''}" data-tab="build">🔧 ${t('組裝')}</button><button class="${prepTab === 'skill' ? 'on' : ''}" data-tab="skill">✨ ${t('技能')}</button><button class="${prepTab === 'shop' ? 'on' : ''}" data-tab="shop">🛒 ${t('商店')}</button><span class="wallet">💰 ${money(S.money)}</span></div>`;
  const build = `${D.PART_TYPES.map(pt => `<div class="sgroup"><div class="slabel">${pt.i} ${t(pt.n)} <span class="muted small">（${t('影響{s}', { s: t(pt.stat) })}）</span></div><div class="parts">${D.PARTS[pt.k].map(p => {
      const own = partOwned(p), ok = partUnlocked(p);
      return `<button class="part${lo[pt.k] === p.id ? ' on' : ''}" data-part="${pt.k}" data-pid="${p.id}"${own || ok ? '' : ' disabled'}><canvas data-pv="${pt.k}:${p.id}"></canvas><span>${t(p.n)}</span><em>${own ? partVal(pt.k, p) : ok ? '🛒 ' + money(p.price) : '🔒 ' + t('通過第 {n} 關', { n: p.need })}</em></button>`; }).join('')}</div></div>`).join('')}`;
  const nextPw = S.powerLv + 1, pwCost = D.POWER_SHOP[nextPw];
  const shop = `<p class="muted small">${t('打怪賺台幣，買下的部件會自動裝上。部件要先通過指定關卡才會上架。')}</p>
    <div class="sgroup"><div class="slabel">🔫 ${t('子彈 Power 保底')} <span class="muted small">（${t('每關開局至少這個等級，被打中也不會掉到它以下')}）</span></div>
      <div class="shoprow"><span>${t('目前保底')} <b>LV ${S.powerLv}</b>${pwCost ? ` → LV ${nextPw}` : ''}</span>${pwCost ? `<button class="primary" data-buypow${S.money < pwCost ? ' disabled' : ''}>${money(pwCost)}</button>` : `<em>${t('已滿級')}</em>`}</div></div>
    ${D.PART_TYPES.map(pt => `<div class="sgroup"><div class="slabel">${pt.i} ${t(pt.n)}</div>${D.PARTS[pt.k].filter(p => p.price).map(p => {
      const own = partOwned(p), ok = partUnlocked(p);
      return `<div class="shoprow"><canvas data-pv="${pt.k}:${p.id}"></canvas><span>${t(p.n)}<small class="muted"> ${partVal(pt.k, p)}</small></span>${own ? `<em>✔ ${t('已擁有')}</em>` : ok ? `<button class="primary" data-buy="${pt.k}:${p.id}"${S.money < p.price ? ' disabled' : ''}>${money(p.price)}</button>` : `<em>🔒 ${t('通過第 {n} 關', { n: p.need })}</em>`}</div>`; }).join('')}</div>`).join('')}`;
  modal(`<h2>🔧 ${t('整備')}</h2>
    <div class="prev"><canvas id="prepCv"></canvas></div>
    ${statPanel(st)}${tabs}${prepTab === 'shop' ? shop : prepTab === 'skill' ? skillTab() : build}
    <div class="brow"><button class="primary" data-prepdone>✔ ${t('完成')}</button></div>`);
  $('#modalBody').scrollTop = keep;
  const preview = $('#prepCv'), plane = G.A.plane(lo);
  preview.width = plane.width; preview.height = plane.height;
  preview.getContext('2d').drawImage(plane, 0, 0);
  document.querySelectorAll('[data-pv]').forEach(c => { const [k, id] = c.dataset.pv.split(':'), img = G.A.part(k, id); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); });
}
// 第 5 輪：技能分頁（三條體系，每個 NT$7 解鎖，免費重置退回台幣）
function skillTab() {
  const n = S.skillNodes.length;
  return `<p class="muted small">${t('每個技能 {c} 解鎖，可以隨時免費重置（台幣全部退回）。第一個是主動技能，要放進下面的欄位，按 1／2／3 或底部按鈕施放；其他是被動，解鎖就生效。', { c: money(D.SKILL_COST) })}</p>
    ${D.TREES.map(tr => `<div class="sgroup"><div class="slabel">${tr.i} ${t(tr.n)}</div>${tr.nodes.map(nd => { const own = S.skillNodes.includes(nd.id);
      return `<div class="shoprow skrow${own ? ' own' : ''}"><span><b>${t(nd.n)}</b>${nd.active ? `<i class="tag">${t('主動')}</i>` : ''}<small class="muted">${t(nd.desc)}</small></span>${own ? `<em>✔</em>` : `<button class="primary" data-sk="${nd.id}"${S.money < D.SKILL_COST ? ' disabled' : ''}>${money(D.SKILL_COST)}</button>`}</div>`; }).join('')}</div>`).join('')}
    <div class="sgroup"><div class="slabel">🎮 ${t('主動技能欄位')}</div><div class="slots">${S.loadout.skills.map((sid, i) => `<label>${t('欄位 {n}', { n: i + 1 })}<select data-slot="${i}"><option value="">${t('— 空 —')}</option>${D.SKILLS.map(d => `<option value="${d.id}"${sid === d.id ? ' selected' : ''}>${d.i} ${t(d.n)}${S.skillNodes.includes(d.id) ? '' : '（' + t('未解鎖') + '）'}</option>`).join('')}</select></label>`).join('')}</div></div>
    <div class="wrow"><button data-skreset${n ? '' : ' disabled'}>🔄 ${t('免費重置技能（退回 {m}）', { m: money(n * D.SKILL_COST) })}</button></div>`;
}
function buySkill(id) {
  if (S.skillNodes.includes(id)) return;
  if (S.money < D.SKILL_COST) { ui.toast(t('台幣不夠'), 'bad'); return; }
  S.money -= D.SKILL_COST; S.skillNodes.push(id); save(); G.game.refreshSkills(); skillbar(); prepModal();
}
function resetSkills() {
  const n = S.skillNodes.length; if (!n) return;
  S.money += n * D.SKILL_COST; S.skillNodes = []; save(); G.game.refreshSkills(); skillbar();
  ui.toast(t('技能已重置，退回 {m}', { m: money(n * D.SKILL_COST) }), 'good'); prepModal();
}
function buyPart(k, id) {
  const p = D.PARTS[k].find(q => q.id === id); if (!p || partOwned(p) || !partUnlocked(p)) return;
  if (S.money < p.price) { ui.toast(t('台幣不夠'), 'bad'); return; }
  S.money -= p.price; S.owned.push(p.id); S.loadout[k] = p.id; save(); G.game.applyLoadout();
  ui.toast(t('買下 {p}，已裝上！', { p: t(p.n) }), 'good'); prepModal();
}
function buyPower() {
  const cost = D.POWER_SHOP[S.powerLv + 1]; if (!cost) return;
  if (S.money < cost) { ui.toast(t('台幣不夠'), 'bad'); return; }
  S.money -= cost; S.powerLv++; save();
  const R = G.game.R; if (R) R.power = Math.max(R.power, S.powerLv);
  ui.toast(t('子彈 Power 保底升到 LV {n}', { n: S.powerLv }), 'good'); prepModal();
}
function prepDone() { prepTab = 'build'; save(); skillbar(); G.game.applyLoadout(); closeModal(); }
function drawLogo() {
  const c = $('#logoCv'), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const cat = G.A.enemy('catSoldier', D.ENEMIES.catSoldier), dog = G.A.enemy('dogSoldier', D.ENEMIES.dogSoldier), sh = G.A.ship();
  x.drawImage(cat, 4, 14, 32, 30); x.drawImage(dog, 60, 14, 32, 28); x.drawImage(sh, 38, 2, 20, 16);
}

// ---------------- 開局／結束 ----------------
function startGame(stage) {
  if (!S.name) { nameModal(true); return; }
  $('#title').hidden = true; hideModal(); S.plays++; save();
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
    <div class="sum"><span>${t('飛行員')}</span><b>${esc(S.name)}</b><span>${t('到達關卡')}</span><b>STAGE ${R.stage}</b><span>${t('本局賺到')}</span><b>${money(R.score)}${nb ? ' 🏆NEW!' : ''}</b><span>${t('錢包')}</span><b>${money(S.money)}</b><span>${t('擊落')}</span><b>${R.kills}</b></div>
    <div class="brow"><button data-totitle>${t('回標題')}</button><button data-retry>${t('從第 1 關重來')}</button>${R.stage > 1 ? `<button class="primary" data-continue>${t('從第 {n} 關接關', { n: R.stage })}</button>` : ''}</div>`, true);
};
ui.stageClear = () => {
  const R = G.game.R; record();
  const newParts = Object.values(D.PARTS).flat().filter(p => p.need === R.stage && S.cleared < R.stage);
  if (R.stage > S.cleared) { S.cleared = R.stage; save(); }
  modal(`<h2>🎉 STAGE ${R.stage} CLEAR!</h2>${newParts.length ? `<p class="lvup">🔓 ${t('解鎖新部件：{p}', { p: newParts.map(p => t(p.n)).join('、') })}</p>` : ''}<p>${t('打倒了 {b}！', { b: t(D.BOSSES[(R.stage - 1) % D.BOSSES.length].n) })}</p>
    <div class="sum"><span>${t('本局賺到')}</span><b>${money(R.score)}</b><span>${t('錢包')}</span><b>${money(S.money)}</b><span>${t('擊落')}</span><b>${R.kills}</b></div>
    <p class="muted small">${t('下一關會回復 1 顆愛心，敵人也會更硬。可以到「整備」的商店花台幣升級。')}</p>
    <div class="brow"><button data-prep>🔧 ${t('整備')}</button><button class="primary" data-next>▶ ${t('前往第 {n} 關', { n: R.stage + 1 })} <span id="cdNum">(${D.CLEAR_COUNTDOWN})</span></button></div>`, true);
  // 第 6 輪：倒數 5 秒沒選就自動進下一關（按任何按鈕就停止倒數）
  let left = D.CLEAR_COUNTDOWN;
  stopCountdown(); cdTimer = setInterval(() => {
    left--; const el = $('#cdNum'); if (el) el.textContent = `(${left})`;
    if (left <= 0) { stopCountdown(); if ($('#cdNum')) { hideModal(); G.game.nextStage(); } }
  }, 1000);
};
let cdTimer = 0;
function stopCountdown() { clearInterval(cdTimer); cdTimer = 0; }
ui.stopCountdown = stopCountdown;
ui.togglePause = () => {
  const R = G.game.R; if (!R || R.phase === 'over' || R.phase === 'clear') return;
  if (!$('#modal').hidden) { if (!ui.modalLock) closeModal(); return; }
  modal(`<h2>⏸ ${t('暫停中')}</h2><div class="brow"><button data-totitle>${t('放棄回標題')}</button><button class="primary" data-close>▶ ${t('繼續')}</button></div>`);
};

// ---------------- 個人檔案 ----------------
function profileModal() {
  modal(`<h2>👤 ${esc(S.name || '—')}</h2>
    <div class="sum"><span>${t('錢包')}</span><b>${money(S.money)}</b><span>${t('單局最高')}</span><b>${money(S.best)}</b><span>${t('最遠關卡')}</span><b>STAGE ${S.maxStage}</b><span>${t('出擊次數')}</span><b>${S.plays}</b></div>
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
  if (cdTimer && e.target.closest('#modal button, #skillbar button, #topbar button')) stopCountdown();
  if (q('[data-start]')) return startGame(1);
  if (q('[data-namesave]')) return saveName();
  const tb = q('[data-tab]'); if (tb) { prepTab = tb.dataset.tab; return prepModal(); }
  const by = q('[data-buy]'); if (by) { if (by.disabled) return; const [k, id] = by.dataset.buy.split(':'); return buyPart(k, id); }
  if (q('[data-buypow]')) return buyPower();
  const sb = q('[data-sk]'); if (sb) { if (sb.disabled) return; return buySkill(sb.dataset.sk); }
  if (q('[data-skreset]')) return resetSkills();
  const pb = q('[data-part]'); if (pb) { if (pb.disabled) return; const pp = D.PARTS[pb.dataset.part].find(p => p.id === pb.dataset.pid); if (!partOwned(pp)) { prepTab = 'shop'; return prepModal(); } S.loadout[pb.dataset.part] = pb.dataset.pid; save(); return prepModal(); }
  if (q('[data-prepdone]')) return prepDone();
  if (q('[data-prep]')) return prepModal();
  if (q('[data-close]')) return closeModal();
  if (q('[data-settings]')) return settingsModal();
  if (q('[data-profile]')) return S.name ? profileModal() : nameModal(true);
  if (q('[data-pause]')) return ui.togglePause();
  if (q('[data-rename]')) return nameModal(false);
  if (q('[data-retry]')) return startGame(1);
  if (q('[data-continue]')) { const st = G.game.R.stage; return startGame(st); }
  if (q('[data-next]')) { hideModal(); G.game.nextStage(); return; }
  if (q('[data-totitle]')) { hideModal(); record(); G.game.start(1); G.paused = true; $('#title').hidden = false; return; }
  const sk = q('[data-skill]'); if (sk) { G.game.R && $('#title').hidden ? G.game.useSkill(+sk.dataset.skill) : ui.toast(t('出擊中才能施放技能')); return; }
  if (q('[data-secret]')) {
    const v = $('#secretCode').value.trim(), R = G.game.R;
    if (v !== D.SECRET_CODE) { ui.toast(t('密碼不對喔'), 'bad'); return; }
    if (!R || !$('#title').hidden) { ui.toast(t('請在出擊中使用'), 'bad'); return; }
    R.power = D.POWER_MAX; R.hp = R.maxHp; S.allParts = true; save(); ui.toast(t('神秘力量啟動！火力全開、愛心補滿、全部部件免費解鎖'), 'good'); closeModal(); return;
  }
  if (q('[data-hardreset]')) {
    if (Date.now() - hardArm > 3000) { hardArm = Date.now(); ui.toast(t('再按一次確定清除'), 'bad'); return; }
    localStorage.removeItem(D.SAVE_KEY); location.reload(); return;
  }
});
document.addEventListener('change', e => { const sl = e.target.closest('[data-slot]'); if (sl) { S.loadout.skills[+sl.dataset.slot] = sl.value; save(); skillbar(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && $('#nameIn') && !$('#modal').hidden) saveName(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !ui.modalLock) closeModal(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); if (document.hidden && G.game.R && $('#title').hidden && $('#modal').hidden) ui.togglePause(); });

// ---------------- 初始化 ----------------
load(); refreshTop(); skillbar(); drawLogo();
G.paused = true;
if (!S.name) nameModal(true);
})();
