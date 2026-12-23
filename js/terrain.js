// 第 4 輪：地面＋天空背景。地面配色借用《貓狗裝盔甲》js/terrain.js 的地表材質（森林／沼澤／沙丘／火山／亂葬岡／城市遺跡），
//   每關跟著該關 Boss 原本所在的區域換地形；上方疊一層柔和的天空漸層＋半透明雲（往上飛、從高空俯瞰的感覺）
window.G = window.G || {};
(function () {
const D = G.D, W = D.W, H = D.H;
const PX = 2, TW = W / PX, TH = H * 2 / PX;   // 1 格＝2 邏輯像素；地面圖高 2 個畫面、上下可無縫接
const mix = (a, b, t) => a + (b - a) * t;
const sm = t => t * t * (3 - 2 * t);
function hash(i, j, seed) {
  let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + seed * 144269;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
// 垂直方向週期性的 value noise（size 要能整除 TH）
function noise(x, y, size, seed) {
  const per = TH / size, sx = x / size, sy = y / size, i = Math.floor(sx), j = Math.floor(sy), u = sm(sx - i), v = sm(sy - j);
  const h = (a, b) => hash(a, ((b % per) + per) % per, seed);
  return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v);
}
const rgb = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

const cache = {};
function build(key) {
  const B = D.BIOMES[key], [base, surf, det] = B.ground;
  const c = document.createElement('canvas'); c.width = TW; c.height = TH;
  const x = c.getContext('2d'), img = x.createImageData(TW, TH), d = img.data;
  const put = (i, j, col) => { j = ((j % TH) + TH) % TH; if (i < 0 || i >= TW) return; const o = (j * TW + i) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255; };
  // 底色：大塊斑駁＋細顆粒（同 meowoof-knights 的 paint：base／surface／detail 三色）
  for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) {
    const patch = noise(i, j, 40, 1), grain = noise(i, j, 8, 2) * 0.35 + noise(i, j, 4, 3) * 0.15;
    let col = lerp3(lerp3(base, surf, sm(patch)), det, grain);
    const q = noise(i, j, 20, 4);
    if (B.water && q > 0.62) col = lerp3(B.water, shade(B.water, 0.8), Math.min(1, (q - 0.62) * 6));          // 沼澤水塘
    if (B.lava && Math.abs(q - 0.5) < 0.025) col = B.lava;                                                     // 熔岩裂縫
    if (B.dune) col = shade(col, 0.93 + 0.07 * Math.sin((j + noise(i, j, 40, 5) * 30) / 5));                 // 沙丘紋
    put(i, j, col);
  }
  // 小路（森林、亂葬岡）：跟 meowoof-knights 一樣蜿蜒，週期對齊地面圖高度
  if (B.road) for (let j = 0; j < TH; j++) { const cx = TW / 2 + Math.sin(j / TH * Math.PI * 4) * 16; for (let i = -3; i <= 3; i++) put(Math.round(cx + i), j, lerp3(B.road, shade(B.road, 0.85), hash(i, j, 9) * 0.6)); }
  // 城市遺跡：棋盤街道
  if (B.city) for (let j = 0; j < TH; j++) for (let i = 0; i < TW; i++) if (i % 30 < 4 || j % 40 < 4) put(i, j, lerp3(B.road, shade(B.road, 0.8), hash(i, j, 8) * 0.5));
  // 裝飾物（位置固定的亂數，上下週期接得起來）
  const n = B.decoN || 0;
  for (let k = 0; k < n; k++) {
    const i = Math.floor(hash(k, 1, 11) * TW), j = Math.floor(hash(k, 2, 11) * TH);
    if (B.road && Math.abs(i - (TW / 2 + Math.sin(j / TH * Math.PI * 4) * 16)) < 7) continue;
    if (B.deco === 'tree') { const g = B.tree, r = 2 + Math.floor(hash(k, 3, 11) * 2); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r + 1) put(i + a + 1, j + b + 1, shade(g, 0.55)); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r) put(i + a, j + b, a + b < -1 ? lerp3(g, [255, 255, 220], 0.25) : g); }
    else if (B.deco === 'reed') { for (let b = 0; b < 3; b++) put(i, j - b, B.tree); put(i + 1, j - 1, B.tree); }
    else if (B.deco === 'rock') { const g = B.tree; put(i, j, g); put(i + 1, j, g); put(i, j + 1, shade(g, 0.7)); put(i + 1, j + 1, shade(g, 0.7)); put(i, j - 1, lerp3(g, [255, 255, 255], 0.3)); }
    else if (B.deco === 'grave') { const g = B.tree; for (let b = 0; b < 3; b++) { put(i, j + b, g); put(i + 1, j + b, g); } put(i + 2, j + 1, shade(g, 0.6)); put(i + 2, j + 2, shade(g, 0.6)); put(i, j + 3, shade(g, 0.5)); put(i + 1, j + 3, shade(g, 0.5)); }
    else if (B.deco === 'building') { if (i % 30 < 6 || j % 40 < 6) continue; const g = B.tree, w = 4 + Math.floor(hash(k, 4, 11) * 4), h = 4 + Math.floor(hash(k, 5, 11) * 5); for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) put(i + a, j + b, a === 0 || b === 0 ? lerp3(g, [255, 255, 255], 0.2) : (a + b) % 3 === 0 ? shade(g, 0.75) : g); for (let a = 0; a < w; a++) put(i + a, j + h, shade(g, 0.45)); }
  }
  x.putImageData(img, 0, 0);
  return (cache[key] = c);
}

const T = G.terrain = { off: 0, route: [] };
const ROUTE_LENGTH = D.GROUND_SPEED * D.STAGE_LEN + H;
const clouds = Array.from({ length: 7 }, () => ({ x: Math.random() * W, y: Math.random() * H, w: 34 + Math.random() * 46, s: 55 + Math.random() * 35 }));
T.biome = stage => D.BIOMES[D.STAGE_BIOME[(stage - 1) % D.STAGE_BIOME.length]];
function sample(ids, count) {
  const pool = [...ids];
  return Array.from({ length: count }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
}
T.start = () => {
  const landmarks = sample(D.LANDMARKS, 3 + Math.floor(Math.random() * 2));
  const sites = sample(D.GROUND_SITES, 4);
  const stops = ['taipei101', ...sites.flatMap((id, i) => landmarks[i] ? [id, landmarks[i]] : [id])];
  const gap = D.GROUND_SPEED * D.STAGE_LEN / (stops.length + 1);
  const startLane = Math.floor(Math.random() * 2);
  T.off = 0;
  T.route = stops.map((id, i) => {
    const img = G.A.scenery(id), w = img.width * PX, h = img.height * PX;
    const lane = (startLane + i) % 2;
    const cx = W * (lane ? 0.73 : 0.27) + (Math.random() - 0.5) * 20;
    const cy = H * 0.61 - i * gap + (Math.random() - 0.5) * 14;
    return { id, img, w, h, x: Math.round(cx - w / 2), y: Math.round(cy - h / 2) };
  });
};
T.start();
T.step = dt => {
  T.off += D.GROUND_SPEED * dt;
  clouds.forEach(c => { c.y += c.s * dt; if (c.y > H + 30) { c.y = -30; c.x = Math.random() * W; c.w = 34 + Math.random() * 46; } });
};
function cloud(x, cx, cy, w, col, a) {
  // 三層疊出柔邊（不是一刀切的方塊）
  x.fillStyle = col;
  [[1, 0.35], [0.8, 0.55], [0.55, 0.8]].forEach(([k, al]) => {
    x.globalAlpha = a * al; const ww = w * k, hh = 7 * k + 3;
    x.fillRect(Math.round(cx - ww / 2), Math.round(cy - hh / 2), Math.round(ww), Math.round(hh));
    x.fillRect(Math.round(cx - ww / 3), Math.round(cy - hh / 2 - 3), Math.round(ww * 0.55), 3);
  });
  x.globalAlpha = 1;
}
T.draw = (x, stage) => {
  const key = D.STAGE_BIOME[(stage - 1) % D.STAGE_BIOME.length], g = cache[key] || build(key), B = D.BIOMES[key];
  const prev = x.imageSmoothingEnabled; x.imageSmoothingEnabled = false;
  const y0 = Math.round(T.off % (H * 2));
  x.drawImage(g, 0, y0 - H * 2, W, H * 2); x.drawImage(g, 0, y0, W, H * 2);
  // 地景跟地面等速。關底戰繼續捲動時，在畫面外銜接同一條路線。
  for (const stop of T.route) {
    const y = Math.round((T.off + stop.y + H + ROUTE_LENGTH) % ROUTE_LENGTH - H);
    if (y + stop.h > 0 && y < H) x.drawImage(stop.img, stop.x, y, stop.w, stop.h);
  }
  x.imageSmoothingEnabled = prev;
  // 雲影（在地面上）
  clouds.forEach(c => cloud(x, c.x + 14, c.y + 22, c.w, '#000', 0.16));
  // 天空：上方柔和漸層（多個色標，沒有分層色帶）＋整體一點點大氣霧
  const sk = x.createLinearGradient(0, 0, 0, H);
  sk.addColorStop(0, B.sky); sk.addColorStop(0.12, hexA(B.sky, 0.85)); sk.addColorStop(0.3, hexA(B.sky, 0.45)); sk.addColorStop(0.5, hexA(B.sky, 0.15)); sk.addColorStop(1, hexA(B.sky, 0.06));
  x.fillStyle = sk; x.fillRect(-4, -4, W + 8, H + 8);
  clouds.forEach(c => cloud(x, c.x, c.y, c.w, B.cloud, 0.75));
};
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
T._build = build;   // 測試用
})();
