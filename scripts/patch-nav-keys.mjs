// scripts/patch-nav-keys.mjs
// 1) guide_footer_link -> guide_nav_label（Header/Footer 共用，改名更贴切）
// 2) 新增 nav_primary / nav_footer（<nav> 的无障碍名称）
// 逐行处理，保留原文件排版与 key 顺序，不做整体 JSON.stringify 重排。
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve('messages');

const KEYS = {
  en: { nav_primary: 'Main navigation', nav_footer: 'Footer navigation' },
  zh: { nav_primary: '主导航', nav_footer: '页脚导航' },
  ja: { nav_primary: 'メインナビゲーション', nav_footer: 'フッターナビゲーション' },
  ko: { nav_primary: '주요 메뉴', nav_footer: '바닥글 메뉴' },
  fr: { nav_primary: 'Navigation principale', nav_footer: 'Navigation de pied de page' },
  de: { nav_primary: 'Hauptnavigation', nav_footer: 'Fußzeilen-Navigation' },
  es: { nav_primary: 'Navegación principal', nav_footer: 'Navegación del pie' },
  ru: { nav_primary: 'Основная навигация', nav_footer: 'Навигация в подвале' },
  ar: { nav_primary: 'التنقل الرئيسي', nav_footer: 'تنقل التذييل' },
  pt: { nav_primary: 'Navegação principal', nav_footer: 'Navegação do rodapé' },
  it: { nav_primary: 'Navigazione principale', nav_footer: 'Navigazione a piè di pagina' },
  th: { nav_primary: 'การนำทางหลัก', nav_footer: 'การนำทางส่วนท้าย' },
  vi: { nav_primary: 'Điều hướng chính', nav_footer: 'Điều hướng chân trang' },
  id: { nav_primary: 'Navigasi utama', nav_footer: 'Navigasi footer' },
  ms: { nav_primary: 'Navigasi utama', nav_footer: 'Navigasi pengaki' },
  tr: { nav_primary: 'Ana gezinme', nav_footer: 'Alt bilgi gezinmesi' },
  nl: { nav_primary: 'Hoofdnavigatie', nav_footer: 'Voettekstnavigatie' }
};

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json'));
let ok = 0;

for (const file of files) {
  const code = file.replace('.json', '');
  const extra = KEYS[code];
  if (!extra) {
    console.log('SKIP (no translations):', file);
    continue;
  }
  const full = path.join(DIR, file);
  const lines = fs.readFileSync(full, 'utf8').split('\n');

  // 1) key 改名（值保持不变）
  const idx = lines.findIndex((l) => l.trimStart().startsWith('"guide_footer_link"'));
  if (idx === -1) {
    // 已改过就跳过改名，但仍要补新 key
  } else {
    lines[idx] = lines[idx].replace('"guide_footer_link"', '"guide_nav_label"');
  }

  // 2) 插入新 key（紧跟 guide_nav_label 之后，保持导航相关 key 聚在一起）
  const anchor = lines.findIndex((l) => l.trimStart().startsWith('"guide_nav_label"'));
  const insertAt = anchor === -1 ? lines.length - 1 : anchor + 1;
  const block = [];
  if (!lines.some((l) => l.includes('"nav_primary"'))) {
    block.push(`  "nav_primary": ${JSON.stringify(extra.nav_primary)},`);
  }
  if (!lines.some((l) => l.includes('"nav_footer"'))) {
    block.push(`  "nav_footer": ${JSON.stringify(extra.nav_footer)},`);
  }
  if (block.length) lines.splice(insertAt, 0, ...block);

  const out = lines.join('\n');
  JSON.parse(out); // 合法性校验，解析失败直接抛错，不写盘
  fs.writeFileSync(full, out);
  ok += 1;
}

console.log('patched files:', ok, '/', files.length);
