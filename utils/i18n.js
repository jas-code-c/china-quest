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

// 语种元数据统一放在 data/lang-list.js（纯常量，避免客户端 import 时把词库一起打进 bundle）
const { LANG_LIST, LANG_GROUPS } = require('../data/lang-list.js')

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
