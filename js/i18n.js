// 多語系：畫面文字一律 G.t('繁中原文', { 參數 })。key 就是繁中原文，找不到翻譯就顯示原文
//   翻譯在 lang/*.js（G.I18N[語言]）；簡中由 tools/i18n.js 用 OpenCC 產生；新增字串後跑 node tools/i18n.js --missing 檢查
//   語言設定存在存檔 S.settings.lang（ui.js 載入時 G.settings = S.settings）
window.G = window.G || {};
G.LANGS = [
  { id: 'zh-TW', n: '繁體中文', html: 'zh-Hant' },
  { id: 'zh-CN', n: '简体中文', html: 'zh-Hans' },
  { id: 'en', n: 'English', html: 'en' },
  { id: 'ja', n: '日本語', html: 'ja' },
  { id: 'ko', n: '한국어', html: 'ko' },
];
G.I18N = G.I18N || {};
G.settings = G.settings || {};
G.detectLang = () => {
  const nav = (typeof navigator !== 'undefined' && ((navigator.languages && navigator.languages[0]) || navigator.language)) || 'zh-TW';
  if (/^zh/i.test(nav)) return /(TW|HK|MO|Hant)/i.test(nav) ? 'zh-TW' : 'zh-CN';
  if (/^ja(?:-|$)/i.test(nav)) return 'ja';
  if (/^ko(?:-|$)/i.test(nav)) return 'ko';
  return 'en';
};
G.lang = () => { const l = G.settings && G.settings.lang; return G.LANGS.some(x => x.id === l) ? l : 'zh-TW'; };
G.t = (s, v) => {
  if (s == null) return '';
  const lang = G.lang();
  let r = lang === 'zh-TW' ? s : ((G.I18N[lang] || {})[s] || s);
  if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  return r;
};
