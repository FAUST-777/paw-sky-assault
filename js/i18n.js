// 文字翻譯：畫面文字一律 G.t('繁中原文')。第一版只有繁中，之後加語言時在 G.LANG_DICT 放字典。
window.G = window.G || {};
G.LANG_DICT = {};
G.t = (s, v) => {
  const lang = (G.settings && G.settings.lang) || 'zh-TW';
  let r = (G.LANG_DICT[lang] && G.LANG_DICT[lang][s]) || s;
  if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  return r;
};
