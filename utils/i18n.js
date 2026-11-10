// utils/i18n.js —— Web 版多语言运行时（无 wx 依赖，纯 JSON）
// 与小程序 utils/i18n.js 保持相同 API：t / fmt / isRTL / LANG_LIST / normalize / getLangMeta / DEFAULT_LANG
// 数据来源：messages/{locale}.json（17 语种）
// 取词兜底链：目标语言 → 英文 → 中文 → key

const packs = {
  zh: require('../messages/zh.json'),
  en: require('../messages/en.json'),
  ja: require('../messages/ja.json'),
  ko: require('../messages/ko.json'),
  fr: require('../messages/fr.json'),
  de: require('../messages/de.json'),
  es: require('../messages/es.json'),
  ru: require('../messages/ru.json'),
  ar: require('../messages/ar.json'),
  pt: require('../messages/pt.json'),
  it: require('../messages/it.json'),
  th: require('../messages/th.json'),
  vi: require('../messages/vi.json'),
  id: require('../messages/id.json'),
  ms: require('../messages/ms.json'),
  tr: require('../messages/tr.json'),
  nl: require('../messages/nl.json')
}

const DEFAULT_LANG = 'en' // 面向外国游客，默认英文兜底

// group 用于下拉框分组：common 常用 / asia 东亚东南亚 / europe 欧洲 / other 其他
const LANG_LIST = [
  { code: 'zh', short: '中', native: '简体中文', rtl: false, group: 'common' },
  { code: 'en', short: 'EN', native: 'English', rtl: false, group: 'common' },
  { code: 'ja', short: 'JA', native: '日本語', rtl: false, group: 'asia' },
  { code: 'ko', short: 'KO', native: '한국어', rtl: false, group: 'asia' },
  { code: 'th', short: 'TH', native: 'ไทย', rtl: false, group: 'asia' },
  { code: 'vi', short: 'VI', native: 'Tiếng Việt', rtl: false, group: 'asia' },
  { code: 'id', short: 'ID', native: 'Bahasa Indonesia', rtl: false, group: 'asia' },
  { code: 'ms', short: 'MS', native: 'Bahasa Melayu', rtl: false, group: 'asia' },
  { code: 'fr', short: 'FR', native: 'Français', rtl: false, group: 'europe' },
  { code: 'de', short: 'DE', native: 'Deutsch', rtl: false, group: 'europe' },
  { code: 'es', short: 'ES', native: 'Español', rtl: false, group: 'europe' },
  { code: 'it', short: 'IT', native: 'Italiano', rtl: false, group: 'europe' },
  { code: 'pt', short: 'PT', native: 'Português', rtl: false, group: 'europe' },
  { code: 'nl', short: 'NL', native: 'Nederlands', rtl: false, group: 'europe' },
  { code: 'ru', short: 'RU', native: 'Русский', rtl: false, group: 'europe' },
  { code: 'ar', short: 'AR', native: 'العربية', rtl: true, group: 'other' },
  { code: 'tr', short: 'TR', native: 'Türkçe', rtl: false, group: 'other' }
]

// 分组顺序（下拉框按此顺序渲染 optgroup）
const LANG_GROUPS = ['common', 'asia', 'europe', 'other']

function normalize(lang) {
  const hit = LANG_LIST.some(function (m) { return m.code === lang })
  return hit ? lang : DEFAULT_LANG
}

function t(lang, key) {
  const code = normalize(lang)
  const pack = packs[code]
  if (pack && pack[key] !== undefined) return pack[key]
  if (packs.en && packs.en[key] !== undefined) return packs.en[key]
  if (packs.zh && packs.zh[key] !== undefined) return packs.zh[key]
  return key
}

function fmt(lang, key, params) {
  let str = String(t(lang, key))
  if (!params) return str
  Object.keys(params).forEach(function (k) {
    str = str.split('{' + k + '}').join(params[k])
  })
  return str
}

function isRTL(lang) {
  const meta = LANG_LIST.filter(function (m) { return m.code === normalize(lang) })[0]
  return !!(meta && meta.rtl)
}

function getLangMeta(lang) {
  const code = normalize(lang)
  const meta = LANG_LIST.filter(function (m) { return m.code === code })[0]
  return meta || LANG_LIST[0]
}

module.exports = {
  LANG_LIST: LANG_LIST,
  LANG_GROUPS: LANG_GROUPS,
  DEFAULT_LANG: DEFAULT_LANG,
  normalize: normalize,
  t: t,
  fmt: fmt,
  isRTL: isRTL,
  getLangMeta: getLangMeta
}
