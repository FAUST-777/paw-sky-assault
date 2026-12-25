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
  S.loadout.skills = S.loadout.skills.map((id, i) => /^skill\d$/.test(id) ? D.DEFAULT_LOADOUT.skills[i] || '' : id);
  // 第 11 輪：技能體系開關（最多 D.TREE_MAX 個）。舊存檔：先開學最多技能的兩個體系
  if (!Array.isArray(S.treeOn)) S.treeOn = D.TREES.map((tr, i) => [tr.k, S.skillNodes.filter(id => id[0] === tr.k).length, -i]).sort((a, b) => b[1] - a[1] || b[2] - a[2]).slice(0, D.TREE_MAX).map(a => a[0]);
  S.treeOn = S.treeOn.slice(0, D.TREE_MAX); fixSlots();
  // 第 8 輪：上次打到第幾關 S.lastStage、外觀 S.look（空＝跟裝備一樣）
  S.lastStage = S.lastStage || S.maxStage; S.look = S.look || {};
  // 第 18 輪：傭兵（owned 已僱用、on 出擊開關、tree 技能體系、look 機型外觀 ''＝跟本機一樣）
  // 第 19 輪：最多 2 台 S.mercs[]，舊存檔的 S.merc 變第 1 台
  S.mercs = D.MERC.price.map((_, i) => Object.assign({ owned: false, on: true, tree: '', look: '' }, (S.mercs && S.mercs[i]) || (i === 0 && S.merc) || {})); delete S.merc;
  if (!Array.isArray(S.owned)) {
    const addedModels = new Set(D.PART_MODELS.filter(model => model.statsFrom).map(model => model.id));
    S.owned = Object.values(D.PARTS).flat().filter(p => p.price && p.need <= S.cleared && !addedModels.has(p.model)).map(p => p.id);
  }
  G.S = S; G.settings = S.settings; if (!G.LANGS.some(l => l.id === S.settings.lang)) S.settings.lang = G.detectLang(); }
// 主動技能只能放開啟中的體系；被關掉的欄位清空
function fixSlots() { S.loadout.skills = S.loadout.skills.map(id => id && S.treeOn.includes(id[0]) ? id : ''); }
let wiping = false;   // 第 16 輪：清除進度時 reload 會觸發 visibilitychange→save()，把舊存檔寫回去，所以清除中不存
const save = () => { if (wiping) return; try { localStorage.setItem(D.SAVE_KEY, JSON.stringify(S)); } catch (e) { /* 無痕模式存不了就算了 */ } };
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
  $('#bestTxt').textContent = S.best || S.maxStage > 1 ? t('上次打到第 {l} 關・最遠第 {n} 關・單局最高賺 {s}', { l: S.lastStage, n: S.maxStage, s: money(S.best) }) : '';
  hintTick(true);
}
// 第 8 輪：還有沒學的技能、錢又夠學 10 招（剩不到 10 招就看剩幾招）→ 整備按鈕／技能分頁閃爍
const skillLeft = () => D.TREES.reduce((a, tr) => a + tr.nodes.filter(nd => !S.skillNodes.includes(nd.id)).length, 0);
const skillHint = () => { const left = skillLeft(); return left > 0 && S.money >= D.SKILL_COST * Math.min(D.SKILL_HINT_N, left); };
ui.skillHint = skillHint;
let lastHint = null;
function hintTick(force) {
  const h = skillHint(); if (h === lastHint && !force) return; lastHint = h;
  document.querySelectorAll('[data-prep], [data-tab="skill"]').forEach(b => b.classList.toggle('blink', h));
}
let lastScore = -1, lastStage = -1, lastSave = 0;
ui.hudTick = () => {
  const R = G.game.R;
  const sc = S.money, st = R ? R.stage : 1;   // 頂列顯示錢包台幣
  if (sc !== lastScore) { $('#scoreTxt').textContent = money(sc); lastScore = sc; hintTick(); }
  if (Date.now() - lastSave > 10000) { lastSave = Date.now(); save(); }
  const stLabel = R && R.train ? '🪵 ' + t('訓練場') : 'STAGE ' + st;
  if (stLabel !== lastStage) { $('#stageTxt').textContent = stLabel; lastStage = stLabel; }
  trainTick();
  // 技能冷卻
  S.loadout.skills.forEach((sid, i) => { const d = skillDef(sid), c = document.getElementById('cd' + i); if (!c) return;
    const cd = R && d.cd ? R.skillCd[i] : 0, live = R && $('#title').hidden && S.skillNodes.includes(sid);
    c.style.transform = `scaleY(${d.cd ? cd / d.cd : 0})`;
    c.parentNode.classList.toggle('cooling', cd > 0); c.parentNode.classList.toggle('ready', !!live && cd <= 0); });   // 第 20 輪：CD 中反灰、好了亮紅點
};
const skillDef = id => D.SKILLS.find(s => s.id === id);
function skillbar() {
  // 第 19 輪：整備跟主動技能同一排、同樣大小；傭兵併進整備的分頁
  $('#skillbar').innerHTML = `<button class="skill prep" data-prep><span class="ic">🔧</span><span>${t('整備')}</span></button>` +
    S.loadout.skills.map((sid, i) => { const d = skillDef(sid), lk = d && !S.skillNodes.includes(d.id); return d ? `<button class="skill${lk ? ' locked' : ''}" data-skill="${i}"><span class="key">${i + 1}</span><span class="ic">${d.i}</span><span>${lk ? t('未解鎖') : t(d.n)}</span><i class="cd" id="cd${i}"></i></button>`
      : `<button class="skill locked" data-skill="${i}"><span class="key">${i + 1}</span><span class="ic">＋</span><span>${t('空欄位')}</span></button>`; }).join('');
  hintTick(true);
}

// ---------------- 第 3 輪：整備（組裝飛機＋技能配置）；第 4 輪：能力值面板＋商店分頁 ----------------
const partUnlocked = () => true;   // 第 16 輪：部件不看關卡，有錢就能買
const partOwned = p => !p.price || S.allParts || S.owned.includes(p.id);
let prepTab = 'build';
let lookModel = '';
function statPanel(st) {
  const R = G.game.R, pw = R && $('#title').hidden ? R.power : G.game.powerFloor();
  const cells = [['💥', '傷害', st.dmg], ['⚡', '攻速', G.game.fireRate(st, pw).toFixed(1) + '/s'], ['🎯', '暴率', st.crit + '%'], ['💢', '暴傷', st.critDmg + '%'],
    ['❤', '最大HP', st.hearts], ['💨', '速度', st.speed], ['🌀', '閃避', st.dodge + '%'], ['🔫', 'Power', 'LV ' + (pw >= D.POWER_MAX ? 'MAX' : pw)]];
  return `<div class="pstats">${cells.map(([i, n, v]) => `<div>${i}${t(n)}<b>${v}</b></div>`).join('')}</div>`;
}
const partVal = (k, p) => (k === 'nose' ? `${t('速度')}+${p.speedUp}・${t('閃避')}+${p.dodgeUp}%` : k === 'body' ? '❤×' + p.hearts : k === 'wing' ? `${t('速度')} ${p.speed}` : `${t('閃避')} ${p.dodge}%`) + (p.tier >= 5 ? ' MAX' : '');   // 第 12 輪：只看速度／愛心／閃避，第 5 組起都是最高值
// 第 8 輪：商店併進組裝（點沒買的部件＝購買，要點兩次確認）；外觀分頁可以裝備 A、外觀用 B
let armBuy = '';
function prepModal() {
  const lo = S.loadout, st = G.game.stats(lo), keep = $('#modalBody').scrollTop, look = G.game.look(lo);
  const tab = (k, i, n) => `<button class="${prepTab === k ? 'on' : ''}" data-tab="${k}">${i} ${t(n)}</button>`;
  const tabs = `<div class="tabs">${tab('build', '🔧', '組裝')}${tab('look', '🎨', '外觀')}${tab('skill', '✨', '技能')}${tab('merc', '🛩', '傭兵')}<span class="wallet">💰 ${money(S.money)}</span></div>`;
  const nextPw = S.powerLv + 1, pwCost = D.POWER_SHOP[nextPw];
  const power = `<div class="sgroup"><div class="slabel">🔫 ${t('子彈 Power 保底')} <span class="muted small">（${t('每關開局至少這個等級，被打中也不會掉到它以下')}）</span></div>
      <div class="shoprow"><span>${t('目前保底')} <b>LV ${S.powerLv}</b>${pwCost ? ` → LV ${nextPw}` : ''}</span>${pwCost ? `<button class="primary" data-buypow${S.money < pwCost ? ' disabled' : ''}>${money(pwCost)}</button>` : `<em>${t('已滿級')}</em>`}</div></div>`;
  const build = `<p class="muted small">${t('點部件就裝上；還沒買的部件會顯示價格，點兩下直接購買並裝上。')}</p>${power}
    ${D.PART_TYPES.map(pt => `<div class="sgroup"><div class="slabel">${pt.i} ${t(pt.n)} <span class="muted small">（${t('影響{s}', { s: t(pt.stat) })}）</span></div><div class="parts">${D.PARTS[pt.k].map(p => {
      const own = partOwned(p), ok = partUnlocked(p), armed = armBuy === p.id, poor = !own && ok && S.money < p.price;
      const label = own ? partVal(pt.k, p) : !ok ? '🔒 ' + t('通過第 {n} 關', { n: p.need }) : armed ? '❓ ' + t('再點一次購買') : '🛒 ' + money(p.price);
      return `<button class="part${lo[pt.k] === p.id ? ' on' : ''}${own ? '' : ok ? ' buy' : ''}${armed ? ' armed' : ''}${poor ? ' poor' : ''}" data-part="${pt.k}" data-pid="${p.id}"${own || ok ? '' : ' disabled'} title="${esc(partVal(pt.k, p))}"><canvas data-pv="${pt.k}:${p.id}"></canvas><span>${t(p.n)}</span><em>${label}</em>${own ? '' : ok ? `<small>${partVal(pt.k, p)}</small>` : ''}</button>`; }).join('')}</div></div>`).join('')}`;
  modal(`<h2>🔧 ${t('整備')}</h2>
    ${prepTab === 'merc' ? tabs + mercTab() : `<div class="prev${prepTab === 'skill' ? '' : ' stick'}"><canvas id="prepCv"></canvas>${D.PART_TYPES.some(pt => look[pt.k] !== lo[pt.k]) ? `<span class="muted small">🎨 ${t('外觀與裝備不同')}</span>` : ''}</div>
    ${statPanel(st)}${tabs}${prepTab === 'look' ? looksTab(lo) : prepTab === 'skill' ? skillTab() : build}`}
    <div class="brow"><button class="primary" data-prepdone>✔ ${t('完成')}</button></div>`);
  $('#modalBody').scrollTop = keep;
  if (prepTab === 'merc') { drawMercs(); hintTick(true); return; }
  const preview = $('#prepCv'), plane = G.A.plane(look);
  preview.width = plane.width; preview.height = plane.height;
  preview.getContext('2d').drawImage(plane, 0, 0);
  document.querySelectorAll('[data-pv]').forEach(c => { const [k, id] = c.dataset.pv.split(':'), img = G.A.part(k, id); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); });
  hintTick(true);
}

function looksTab(lo) {
  const options = [{ id: '', n: '全部機型' }, { id: 'gear', n: '裝備外觀' }, ...D.PART_MODELS];
  const model = D.PART_MODELS.find(m => m.id === lookModel);
  return `<p class="muted small">${t('機型外觀可免費套用，飛機能力由組裝的裝備決定。')}</p>
    <label class="modelpicker" for="lookModel">${t('機型')}
      <select id="lookModel">${options.map(({ id, n }) => `<option value="${id}"${id === lookModel ? ' selected' : ''}>${t(n)}</option>`).join('')}</select>
    </label>
    <div class="wrow">${model ? `<button class="primary" data-lookset="${model.id}">${t('套用整組外觀')}</button>` : ''}<button data-lookreset>↺ ${t('全部跟裝備一樣')}</button></div>
    ${D.PART_TYPES.map(({ k, i, n }) => {
      const gear = D.PARTS[k], equipped = gear.find(p => p.id === lo[k]) || gear[0];
      const modelParts = D.LOOK_PARTS[k];
      const selected = S.look[k], owned = gear.filter(partOwned);
      const selectedModel = gear.find(p => p.id === selected)?.model || modelParts.find(p => p.id === selected)?.model;
      const choices = model ? modelParts.filter(p => p.model === model.id)
        : lookModel === 'gear' ? owned : [...owned.filter(p => !p.model), ...modelParts];
      return `<div class="sgroup"><div class="slabel">${i} ${t(n)}${t('外觀')} <span class="muted small">（${t('裝備中：{p}', { p: t(equipped.n) })}）</span></div><div class="parts">
        <button class="part${!selected ? ' on' : ''}" data-look="${k}" data-pid=""><canvas data-pv="${k}:${equipped.id}"></canvas><span>${t('跟裝備一樣')}</span><em>${t('預設')}</em></button>
        ${choices.map(p => `<button class="part${selected === p.id || (p.model && p.model === selectedModel) ? ' on' : ''}" data-look="${k}" data-pid="${p.id}"><canvas data-pv="${k}:${p.id}"></canvas><span>${t(p.n)}</span></button>`).join('')}
      </div></div>`;
    }).join('')}`;
}
// 第 5 輪：技能分頁（三條體系，每個 NT$7 解鎖，免費重置退回台幣）
function skillTab() {
  const n = S.skillNodes.length, on = S.treeOn;
  return `<p class="muted small">${t('每個技能 {c} 解鎖，可以隨時免費重置（台幣全部退回）。第一個是主動技能，要放進下面的欄位，按 1／2 或底部按鈕施放；其他是被動，解鎖就生效。', { c: money(D.SKILL_COST) })}</p>
    <p class="muted small">${t('體系右邊的開關可以開啟／關閉整個體系，最多同時開啟 {n} 個；關閉的體系技能不會生效，主動技能也不能放進欄位。', { n: D.TREE_MAX })}</p>
    ${[...D.TREES].reverse().map(tr => { const act = on.includes(tr.k);   /* 第 18 輪：新的體系放上面 */ return `<div class="sgroup tree${act ? '' : ' off'}"><div class="slabel trhead"><span>${tr.i} ${t(tr.n)}</span><label class="sw" title="${esc(t(act ? '關閉體系' : '開啟體系'))}"><input type="checkbox" data-tree="${tr.k}"${act ? ' checked' : ''}><i></i><b>${act ? t('開啟') : t('關閉')}</b></label></div>${tr.nodes.map(nd => { const own = S.skillNodes.includes(nd.id);
      return `<div class="shoprow skrow${own ? ' own' : ''}"><span><b>${t(nd.n)}</b>${nd.active ? `<i class="tag">${t('主動')}</i>` : ''}<small class="muted">${t(nd.desc)}</small></span>${own ? `<em>✔</em>` : `<button class="primary" data-sk="${nd.id}"${S.money < D.SKILL_COST ? ' disabled' : ''}>${money(D.SKILL_COST)}</button>`}</div>`; }).join('')}</div>`; }).join('')}
    <div class="sgroup"><div class="slabel">🎮 ${t('主動技能欄位')}</div><div class="slots">${S.loadout.skills.map((sid, i) => `<label>${t('欄位 {n}', { n: i + 1 })}<select data-slot="${i}"><option value="">${t('— 空 —')}</option>${D.SKILLS.filter(d => on.includes(d.id[0])).map(d => `<option value="${d.id}"${sid === d.id ? ' selected' : ''}>${d.i} ${t(d.n)}${S.skillNodes.includes(d.id) ? '' : '（' + t('未解鎖') + '）'}</option>`).join('')}</select></label>`).join('')}</div></div>
    <div class="wrow"><button data-skreset${n ? '' : ' disabled'}>🔄 ${t('免費重置技能（退回 {m}）', { m: money(n * D.SKILL_COST) })}</button></div>`;
}
// 第 11 輪：開關技能體系（最多 D.TREE_MAX 個）
function toggleTree(k, want) {
  if (want && !S.treeOn.includes(k)) {
    if (S.treeOn.length >= D.TREE_MAX) { ui.toast(t('最多只能開啟 {n} 個體系，請先關掉一個', { n: D.TREE_MAX }), 'bad'); return prepModal(); }
    S.treeOn.push(k);
    const act = D.TREES.find(tr => tr.k === k).nodes.find(nd => nd.active), empty = S.loadout.skills.indexOf('');
    if (act && empty >= 0 && !S.loadout.skills.includes(act.id)) S.loadout.skills[empty] = act.id;   // 有空欄位就自動放上主動技能
  } else if (!want) S.treeOn = S.treeOn.filter(x => x !== k);
  fixSlots(); save(); G.game.refreshSkills(); skillbar(); prepModal();
}
// ---------------- 第 18 輪：傭兵；第 19 輪：併進整備分頁、第 2 台 ----------------
function mercTab() {
  const base = G.game.stats(D.DEFAULT_LOADOUT);
  return S.mercs.map((M, i) => !M.owned && i > 0 && !S.mercs[i - 1].owned ? '' : mercCard(M, i)).join('') +
    `<div class="pstats">${[['💥', '傷害', base.dmg], ['❤', '最大HP', base.hearts], ['💨', '速度', base.speed], ['🌀', '閃避', base.dodge + '%']].map(([i, n, v]) => `<div>${i}${t(n)}<b>${v}</b></div>`).join('')}</div>
    <p class="muted small">${t('傭兵駕駛跟你一樣的飛機，能力值都是最基礎；外觀可以選機型，一律塗成鐵灰色（第 1 台配金色、第 2 台配青色），不會跟本機搞混。')}</p>
    <p class="muted small">${t('全程自動閃子彈、打敵人、放主動技能，子彈 Power 跟本機一樣。陣亡後倒數 {n} 秒復活，進下一關直接復活。', { n: D.MERC.revive })}</p>
    <p class="muted small">${t('傭兵會用你在這個體系已解鎖的技能，主動技能冷卻好就自動放；跟你自己開哪些體系無關。')}</p>`;
}
function mercCard(M, i) {
  const head = `<div class="slabel" style="color:${D.MERC.ui[i]}">🛩 ${t('傭兵 {n}', { n: i + 1 })}</div>`;
  if (!M.owned) {
    const price = D.MERC.price[i], armed = armBuy === 'merc' + i;
    return `<div class="sgroup">${head}<div class="shoprow"><span>${i ? t('第 2 台可以另外選技能體系與外觀，兩台一起出擊。') : t('自動戰鬥的僚機')}</span><button class="primary" data-mercbuy="${i}"${S.money < price ? ' disabled' : ''}>${armed ? '❓ ' + t('再點一次購買') : money(price)}</button></div></div>`;
  }
  const trees = [{ k: '', i: '🚫', n: '不用技能' }, ...[...D.TREES].reverse()];
  const looks = [{ id: '', n: '跟本機外觀一樣' }, ...D.PART_MODELS];
  return `<div class="sgroup">${head}
    <div class="mhead"><canvas data-merccv="${i}"></canvas><div><button class="${M.on ? 'primary' : ''}" data-merctoggle="${i}">${M.on ? '✅ ' + t('出擊中（點一下改待命）') : '💤 ' + t('待命中（點一下放出來）')}</button>
      <select data-merclook="${i}" class="mlook" aria-label="${esc(t('傭兵外觀'))}">${looks.map(({ id, n }) => `<option value="${id}"${id === M.look ? ' selected' : ''}>🎨 ${t(n)}</option>`).join('')}</select></div></div>
    <div class="slabel">✨ ${t('傭兵技能體系（選一個）')}</div>
    <div class="mtrees">${trees.map(tr => { const n = tr.k ? S.skillNodes.filter(id => id[0] === tr.k).length : 0; return `<button class="${M.tree === tr.k ? 'primary' : ''}" data-merctree="${i}:${tr.k}">${tr.i} ${t(tr.n)}${tr.k ? ` <small>${n}/7</small>` : ''}</button>`; }).join('')}</div></div>`;
}
function drawMercs() {
  document.querySelectorAll('[data-merccv]').forEach(c => { const i = +c.dataset.merccv, img = G.A.mercPlane(G.game.mercLook(i), i); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); });
}
function mercChanged() { save(); G.game.syncMerc(); prepModal(); }
function buyMerc(i) {
  const M = S.mercs[i], price = D.MERC.price[i]; if (!M || M.owned || (i > 0 && !S.mercs[i - 1].owned)) return;
  if (S.money < price) { ui.toast(t('台幣不夠'), 'bad'); return; }
  if (armBuy !== 'merc' + i) { armBuy = 'merc' + i; return prepModal(); }
  armBuy = ''; S.money -= price; M.owned = true; M.on = true;
  ui.toast(t('僱用了傭兵！'), 'good'); mercChanged();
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
function prepDone() { prepTab = 'build'; armBuy = ''; save(); skillbar(); G.game.applyLoadout(); const T = G.game.R && G.game.R.train; if (T) { G.game.trainSet({}); trainPanel(); ui.toast(t('整備改了：傷害重新計算')); } closeModal(); }
function drawLogo() {
  const c = $('#logoCv'), x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const cat = G.A.enemy('catSoldier', D.ENEMIES.catSoldier), dog = G.A.enemy('dogSoldier', D.ENEMIES.dogSoldier), sh = G.A.ship();
  x.drawImage(cat, 4, 14, 32, 30); x.drawImage(dog, 60, 14, 32, 28); x.drawImage(sh, 38, 2, 20, 16);
}

// ---------------- 開局／結束 ----------------
function startGame(stage) {
  if (!S.name) { nameModal(true); return; }
  $('#title').hidden = true; hideModal(); S.plays++;
  G.game.start(stage || 1); markStage(stage || 1);
}
// 第 8 輪：記錄上次打到第幾關、最遠到第幾關（進到該關就算）
function markStage(n) { S.lastStage = n; S.maxStage = Math.max(S.maxStage, n); save(); refreshTop(); }
function goNext() { hideModal(); G.game.nextStage(); markStage(G.game.R.stage); }
// 第 8 輪：選關（1～最遠到過的關卡）
function stageModal() {
  const max = S.maxStage, bossN = n => t(D.BOSSES[(n - 1) % D.BOSSES.length].n);
  modal(`<h2>🗺 ${t('選擇關卡')}</h2>
    <p class="muted small">${t('上次打到第 {l} 關，最遠到過第 {n} 關。可以從第 1 關到最遠的關卡任選一關開始。', { l: S.lastStage, n: max })}</p>
    <div class="brow"><button class="primary" data-stage="${S.lastStage}">▶ ${t('從上次第 {n} 關', { n: S.lastStage })}</button>${max !== S.lastStage ? `<button class="primary" data-stage="${max}">⏭ ${t('從最遠第 {n} 關', { n: max })}</button>` : ''}</div>
    <div class="stages">${Array.from({ length: max }, (_, i) => i + 1).map(n => `<button class="stg${n === S.lastStage ? ' last' : ''}" data-stage="${n}"><b>${n}</b><small>${bossN(n)}</small>${n <= S.cleared ? '<i>✔</i>' : ''}</button>`).join('')}</div>
    <div class="brow"><button data-close>${t('取消')}</button></div>`);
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
  if (R.stage > S.cleared) { S.cleared = R.stage; save(); }
  modal(`<h2>🎉 STAGE ${R.stage} CLEAR!</h2><p>${t('打倒了 {b}！', { b: t(D.BOSSES[(R.stage - 1) % D.BOSSES.length].n) })}</p>
    <div class="sum"><span>${t('本局賺到')}</span><b>${money(R.score)}</b><span>${t('錢包')}</span><b>${money(S.money)}</b><span>${t('擊落')}</span><b>${R.kills}</b></div>
    <p class="muted small">${t('下一關會回復 1 顆愛心，敵人也會更硬。可以到「整備」花台幣升級。')}</p>
    <div class="brow"><button data-prep>🔧 ${t('整備')}</button><button class="primary" data-next>▶ ${t('前往第 {n} 關', { n: R.stage + 1 })} <span id="cdNum">(${D.CLEAR_COUNTDOWN})</span></button></div>`, true);
  // 第 6 輪：倒數 5 秒沒選就自動進下一關（按任何按鈕就停止倒數）
  let left = D.CLEAR_COUNTDOWN;
  stopCountdown(); cdTimer = setInterval(() => {
    left--; const el = $('#cdNum'); if (el) el.textContent = `(${left})`;
    if (left <= 0) { stopCountdown(); if ($('#cdNum')) goNext(); }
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

// ---------------- 第 14 輪：木頭人訓練場（參考《貓狗裝盔甲》武道訓練場、下潛模式木頭訓練場）----------------
const fmtK = v => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e4 ? (v / 1e3).toFixed(1) + 'K' : String(Math.round(v)));
const srcName = k => { const nd = D.TREES.flatMap(tr => tr.nodes).find(n => n.id === k); return D.DMG_SRC[k] ? t(D.DMG_SRC[k]) : nd ? t(nd.n) : k; };
function startTraining() {
  if (!S.name) { nameModal(true); return; }
  $('#title').hidden = true; hideModal();
  const c = S.trainCfg || {};
  G.game.train(Math.max(1, Math.min(D.TRAIN.maxN, c.n || 1)), Math.max(1, Math.min(D.POWER_MAX, c.pw || D.POWER_MAX)), { auto: c.auto !== false });
  trainPanel(); ui.toast(t('選好木頭人數量和 Power，按「開始」就會自動射擊'));
}
let trainFold = false, lastTrainOn = false;
function trainPanel() {
  const box = $('#trainPanel'), T = G.game.R && G.game.R.train;
  box.hidden = !T; if (!T) return;
  box.classList.toggle('mini', trainFold);
  box.innerHTML = `<div class="trh" data-tr="fold"><b>🪵 ${t('木頭人訓練場')}</b><i>${trainFold ? '▸' : '▾'}</i></div>
    <div class="trb">
      <div class="trrow"><span>${t('木頭人')}</span>${Array.from({ length: D.TRAIN.maxN }, (_, i) => i + 1).map(n => `<button class="${T.n === n ? 'on' : ''}" data-tr="n:${n}">${n}</button>`).join('')}</div>
      <div class="trrow"><span>Power</span>${Array.from({ length: D.POWER_MAX }, (_, i) => i + 1).map(n => `<button class="${T.pw === n ? 'on' : ''}" data-tr="pw:${n}">${n}</button>`).join('')}</div>
      <div class="trrow"><label><input type="checkbox" data-trauto${T.auto ? ' checked' : ''}> ${t('自動放主動技能')}</label></div>
      <div class="trrow">${T.run ? `<button data-tr="stop">⏹ ${t('停止')}</button>` : `<button class="primary" data-tr="start">▶ ${t('開始')}</button>`}<button data-tr="reset">🧹 ${t('清空')}</button><button data-tr="dist">📊 ${t('分布')}</button><button data-tr="out">🏃 ${t('離開')}</button></div>
    </div>
    <div class="trstat" data-trstat>${trainStat()}</div>`;
}
function trainStat() {
  const T = G.game.R && G.game.R.train; if (!T) return '';
  return `<span>⚔ DPS <b>${fmtK(T.time > 0.5 ? T.total / T.time : 0)}</b></span><span>💥 <b>${fmtK(T.total)}</b></span><span>⏱ <b>${T.time.toFixed(1)}s</b></span>`;
}
let trainUiT = 0;
function trainTick() {
  const T = G.game.R && G.game.R.train, on = !!T && $('#title').hidden;
  if (on !== lastTrainOn) { lastTrainOn = on; if (on) trainPanel(); else $('#trainPanel').hidden = true; }
  if (!on || Date.now() - trainUiT < 250) return; trainUiT = Date.now();
  const el = document.querySelector('[data-trstat]'); if (el) el.innerHTML = trainStat();
}
function trainDist() {
  const T = G.game.R.train, rows = Object.entries(T.br).sort((a, b) => b[1].sum - a[1].sum), sum = rows.reduce((a, [, r]) => a + r.sum, 0) || 1;
  const body = rows.length ? rows.map(([k, r], i) => `<tr><td>${i + 1}</td><td>${esc(srcName(k))}</td><td><div class="trpct"><i style="width:${(r.sum / sum * 100).toFixed(1)}%"></i><span>${(r.sum / sum * 100).toFixed(1)}%</span></div></td><td>${fmtK(r.sum)}</td><td>${fmtK(T.time > 0.5 ? r.sum / T.time : 0)}</td><td>${fmtK(r.max)}</td><td>${r.n}</td></tr>`).join('')
    : `<tr><td colspan="7" class="muted">${t('還沒有傷害紀錄，按「開始」打木頭人吧')}</td></tr>`;
  modal(`<h2>📊 ${t('傷害分布')}</h2>
    <p class="muted small">⚔ DPS ${fmtK(T.time > 0.5 ? T.total / T.time : 0)}　💥 ${t('總傷害')} ${fmtK(T.total)}　⏱ ${T.time.toFixed(1)}s　🪵 ${t('木頭人 {n} 隻・Power {p}', { n: T.n, p: T.pw })}</p>
    <div class="trtabw"><table class="trtab"><thead><tr><th>#</th><th>${t('傷害來源')}</th><th>${t('佔比')}</th><th>${t('總傷害')}</th><th>DPS</th><th>${t('最高單下')}</th><th>${t('次數')}</th></tr></thead><tbody>${body}</tbody></table></div>
    <p class="muted small">${t('木頭人不會死，所以「飛彈寄生」這種擊殺才觸發的技能不會出現。')}</p>
    <div class="brow"><button data-trdist>🔄 ${t('重新整理')}</button><button class="primary" data-close>${t('關閉')}</button></div>`);
}
function trainAct(k) {
  const R = G.game.R, T = R && R.train; if (!T) return;
  const [a, v] = k.split(':');
  if (a === 'fold') { trainFold = !trainFold; return trainPanel(); }
  if (a === 'n' || a === 'pw') { G.game.trainSet({ [a]: +v }); S.trainCfg = { n: T.n, pw: T.pw, auto: T.auto }; save(); }
  if (a === 'start') G.game.trainRun(true);
  if (a === 'stop') G.game.trainRun(false);
  if (a === 'reset') G.game.trainSet({});
  if (a === 'dist') { trainPanel(); return trainDist(); }
  if (a === 'out') { $('#trainPanel').hidden = true; record0(); G.game.start(1); G.paused = true; $('#title').hidden = false; lastTrainOn = false; return; }
  trainPanel();
}
const record0 = () => refreshTop();   // 離開訓練場不記分數

// ---------------- 個人檔案 ----------------
function profileModal() {
  modal(`<h2>👤 ${esc(S.name || '—')}</h2>
    <div class="sum"><span>${t('錢包')}</span><b>${money(S.money)}</b><span>${t('單局最高')}</span><b>${money(S.best)}</b><span>${t('最遠關卡')}</span><b>STAGE ${S.maxStage}</b><span>${t('出擊次數')}</span><b>${S.plays}</b></div>
    <div class="brow"><button data-rename>✏️ ${t('修改名字')}</button>${donateBtn()}<button class="primary" data-close>${t('關閉')}</button></div>${otherGames()}`);
}

// ---------------- 系統設定 ----------------
function settingsModal() {
  modal(`<h2>⚙ ${t('系統設定')}</h2>
    <div class="sgroup"><label class="slabel" for="langSel">🌐 ${t('語言 Language')}</label><div class="wrow"><select id="langSel" data-lang>${G.LANGS.map(l => `<option value="${l.id}" lang="${l.html}"${G.lang() === l.id ? ' selected' : ''}>${l.n}</option>`).join('')}</select></div></div>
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
  if (q('[data-start]')) return S.name && S.maxStage > 1 ? stageModal() : startGame(1);
  const sg = q('[data-stage]'); if (sg) return startGame(+sg.dataset.stage);
  const set = q('[data-lookset]');
  if (set) {
    const model = D.PART_MODELS.find(m => m.id === set.dataset.lookset);
    if (!model) return;
    S.look = Object.fromEntries(D.PART_TYPES.map(({ k }) => [k, D.LOOK_PARTS[k].find(p => p.model === model.id).id]));
    save(); return prepModal();
  }
  const lk = q('[data-look]'); if (lk) { if (lk.dataset.pid) S.look[lk.dataset.look] = lk.dataset.pid; else delete S.look[lk.dataset.look]; save(); return prepModal(); }
  if (q('[data-lookreset]')) { S.look = {}; save(); return prepModal(); }
  if (q('[data-namesave]')) return saveName();
  const tb = q('[data-tab]'); if (tb) { prepTab = tb.dataset.tab; armBuy = ''; return prepModal(); }
  const by = q('[data-buy]'); if (by) { if (by.disabled) return; const [k, id] = by.dataset.buy.split(':'); return buyPart(k, id); }
  if (q('[data-buypow]')) return buyPower();
  const mb = q('[data-mercbuy]'); if (mb) { if (mb.disabled) return; return buyMerc(+mb.dataset.mercbuy); }
  const mg = q('[data-merctoggle]'); if (mg) { const M = S.mercs[+mg.dataset.merctoggle]; M.on = !M.on; return mercChanged(); }
  const mt = q('[data-merctree]'); if (mt) { const [i, k] = mt.dataset.merctree.split(':'); S.mercs[+i].tree = k; return mercChanged(); }
  const sb = q('[data-sk]'); if (sb) { if (sb.disabled) return; return buySkill(sb.dataset.sk); }
  if (q('[data-skreset]')) return resetSkills();
  const pb = q('[data-part]'); if (pb) {
    if (pb.disabled) return; const pp = D.PARTS[pb.dataset.part].find(p => p.id === pb.dataset.pid);
    if (!partOwned(pp)) {   // 第 8 輪：直接在組裝頁購買（點第二次確認）
      if (S.money < pp.price) { armBuy = ''; ui.toast(t('台幣不夠，還差 {m}', { m: money(pp.price - S.money) }), 'bad'); return prepModal(); }
      if (armBuy !== pp.id) { armBuy = pp.id; return prepModal(); }
      armBuy = ''; return buyPart(pb.dataset.part, pp.id);
    }
    armBuy = ''; S.loadout[pb.dataset.part] = pb.dataset.pid; save(); G.game.applyLoadout(); return prepModal(); }
  if (q('[data-prepdone]')) return prepDone();
  if (q('[data-prep]')) return prepModal();
  if (q('[data-close]')) return closeModal();
  if (q('[data-settings]')) return settingsModal();
  if (q('[data-profile]')) return S.name ? profileModal() : nameModal(true);
  if (q('[data-pause]')) return ui.togglePause();
  if (q('[data-rename]')) return nameModal(false);
  if (q('[data-retry]')) return startGame(1);
  if (q('[data-continue]')) { const st = G.game.R.stage; return startGame(st); }
  if (q('[data-next]')) return goNext();
  if (q('[data-train]')) return startTraining();
  const tr = e.target.closest('#trainPanel [data-tr]'); if (tr) return trainAct(tr.dataset.tr);
  if (q('[data-trdist]')) return trainDist();
  if (q('[data-totitle]')) { hideModal(); if (!(G.game.R && G.game.R.train)) record(); G.game.start(1); G.paused = true; $('#title').hidden = false; return; }
  const sk = q('[data-skill]'); if (sk) { G.game.R && $('#title').hidden ? G.game.useSkill(+sk.dataset.skill) : ui.toast(t('出擊中才能施放技能')); return; }
  if (q('[data-secret]')) {
    const v = $('#secretCode').value.trim(), R = G.game.R;
    if (v !== D.SECRET_CODE) { ui.toast(t('密碼不對喔'), 'bad'); return; }
    if (!R || !$('#title').hidden) { ui.toast(t('請在出擊中使用'), 'bad'); return; }
    R.power = D.POWER_MAX; R.hp = R.maxHp; S.allParts = true; S.money += D.SECRET_MONEY; save(); ui.toast(t('神秘力量啟動！火力全開、愛心補滿、全部部件免費解鎖、台幣 +{m}', { m: fmt(D.SECRET_MONEY) }), 'good'); closeModal(); return;
  }
  if (q('[data-hardreset]')) {
    if (Date.now() - hardArm > 3000) { hardArm = Date.now(); ui.toast(t('再按一次確定清除'), 'bad'); return; }
    wiping = true; try { localStorage.removeItem(D.SAVE_KEY); } catch (e) { /* 無痕模式 */ } location.reload(); return;
  }
});
document.addEventListener('change', e => {
  if (e.target.matches('[data-merclook]')) { S.mercs[+e.target.dataset.merclook].look = e.target.value; return mercChanged(); }
  if (e.target.id === 'lookModel') {
    lookModel = e.target.value;
    prepModal();
    $('#lookModel').focus({ preventScroll: true });
    return;
  }
  if (e.target.id === 'langSel') { S.settings.lang = e.target.value; save(); applyLang(); refreshTop(); skillbar(); settingsModal(); $('#langSel').focus(); return; }
  if (e.target.matches('[data-trauto]')) { const T = G.game.R && G.game.R.train; if (T) { T.auto = e.target.checked; S.trainCfg = { n: T.n, pw: T.pw, auto: T.auto }; save(); } return; }
  const tg = e.target.closest('[data-tree]'); if (tg) return toggleTree(tg.dataset.tree, tg.checked);
  const sl = e.target.closest('[data-slot]');
  if (sl) { S.loadout.skills[+sl.dataset.slot] = sl.value; save(); skillbar(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && $('#nameIn') && !$('#modal').hidden) saveName(); });
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal' && !ui.modalLock) closeModal(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); if (document.hidden && G.game.R && $('#title').hidden && $('#modal').hidden) ui.togglePause(); });

// 第 11 輪：多語系。index.html 的 data-i18n／data-i18n-title、<html lang>、分頁標題
function applyLang() {
  const L = G.LANGS.find(l => l.id === G.lang());
  document.documentElement.lang = L.html; document.title = t('飛機旅行');
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); });
}
// ---------------- 初始化 ----------------
load(); applyLang(); refreshTop(); skillbar(); drawLogo();
G.paused = true;
if (!S.name) nameModal(true);
})();
