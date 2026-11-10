// scripts/add-guide-entry-keys.mjs
// 引导弹窗的常驻入口文案：3 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  guide_nav_tooltip: {
    zh: '如何使用', en: 'How it works', ja: '使い方', ko: '사용 방법',
    fr: 'Comment ça marche', de: 'So funktioniert’s', es: 'Cómo funciona',
    ru: 'Как это работает', ar: 'كيف يعمل', pt: 'Como funciona',
    it: 'Come funziona', th: 'วิธีใช้งาน', vi: 'Cách hoạt động',
    id: 'Cara kerja', ms: 'Cara ia berfungsi', tr: 'Nasıl çalışır', nl: 'Hoe het werkt'
  },
  guide_footer_link: {
    zh: '使用指南', en: 'How it works', ja: '使い方ガイド', ko: '사용 가이드',
    fr: 'Guide d’utilisation', de: 'Anleitung', es: 'Guía de uso',
    ru: 'Как пользоваться', ar: 'دليل الاستخدام', pt: 'Guia de uso',
    it: 'Guida all’uso', th: 'คู่มือการใช้งาน', vi: 'Hướng dẫn sử dụng',
    id: 'Panduan penggunaan', ms: 'Panduan penggunaan', tr: 'Kullanım rehberi', nl: 'Gebruiksgids'
  },
  guide_ai_hint: {
    zh: '第一次来？查看新手指南',
    en: 'New here? View the quick guide',
    ja: 'はじめてですか？クイックガイドを見る',
    ko: '처음이신가요? 빠른 가이드 보기',
    fr: 'Nouveau ? Voir le guide rapide',
    de: 'Neu hier? Kurzanleitung ansehen',
    es: '¿Primera vez? Ver la guía rápida',
    ru: 'Впервые здесь? Краткое руководство',
    ar: 'أول مرة هنا؟ اطّلع على الدليل السريع',
    pt: 'Primeira vez? Ver o guia rápido',
    it: 'Prima volta? Vedi la guida rapida',
    th: 'มาครั้งแรก? ดูคู่มือแบบเร็ว',
    vi: 'Lần đầu? Xem hướng dẫn nhanh',
    id: 'Baru di sini? Lihat panduan singkat',
    ms: 'Baru di sini? Lihat panduan ringkas',
    tr: 'İlk kez mi? Hızlı rehbere bak',
    nl: 'Nieuw hier? Bekijk de korte gids'
  }
};

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];
const KEYS = Object.keys(T);

for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k of KEYS) json[k] = T[k][loc] ?? T[k].en;
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
}
console.log(`[guide-entry] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
