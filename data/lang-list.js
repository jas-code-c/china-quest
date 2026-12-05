// data/lang-list.js —— 语种元数据（纯常量，**不含任何词库**）
//
// 为什么单独一个文件：`utils/i18n.js` 为了做运行时取词，静态 require 了 17 份 messages/*.json
// （≈3MB）。客户端组件只要 import 它，整个词库就会被塞进首屏 chunk。
// LangSwitcher 只需要 native / short / group 这些元数据，因此拆到这里：
//   · utils/i18n.js（服务端 / 脚本）继续 require 本文件，保持单一数据源
//   · 客户端组件直接从本文件 import，不牵动词库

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
];

// 分组顺序（下拉框按此顺序渲染 optgroup）
const LANG_GROUPS = ['common', 'asia', 'europe', 'other'];

module.exports = { LANG_LIST, LANG_GROUPS };
