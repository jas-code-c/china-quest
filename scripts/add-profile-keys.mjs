// scripts/add-profile-keys.mjs
// 个人中心页专属文案，17 语种。幂等：已存在则覆盖。
// 注意：等级称号（level_badge_* / title_<dim>_<tier>）与雷达/分数说明复用小程序既有 key，不在此重复。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const K = {
  profile_my_profile: {
    en: 'My Profile', zh: '个人中心', ja: 'マイページ', ko: '내 프로필',
    fr: 'Mon profil', de: 'Mein Profil', es: 'Mi perfil', ru: 'Мой профиль',
    ar: 'ملفي الشخصي', pt: 'Meu perfil', it: 'Il mio profilo', th: 'โปรไฟล์ของฉัน',
    vi: 'Hồ sơ của tôi', id: 'Profil saya', ms: 'Profil saya', tr: 'Profilim', nl: 'Mijn profiel'
  },
  profile_signin_hint: {
    en: 'Sign in to save your progress across devices.',
    zh: '登录后可在多设备之间同步你的进度。',
    ja: 'ログインすると、複数の端末で進捗を同期できます。',
    ko: '로그인하면 여러 기기에서 진행 상황이 동기화됩니다.',
    fr: 'Connectez-vous pour synchroniser votre progression sur tous vos appareils.',
    de: 'Melde dich an, um deinen Fortschritt geräteübergreifend zu speichern.',
    es: 'Inicia sesión para guardar tu progreso en todos tus dispositivos.',
    ru: 'Войдите, чтобы синхронизировать прогресс между устройствами.',
    ar: 'سجّل الدخول لمزامنة تقدمك عبر الأجهزة.',
    pt: 'Entre para salvar seu progresso em todos os dispositivos.',
    it: 'Accedi per salvare i tuoi progressi su tutti i dispositivi.',
    th: 'เข้าสู่ระบบเพื่อบันทึกความคืบหน้าข้ามอุปกรณ์',
    vi: 'Đăng nhập để lưu tiến độ trên nhiều thiết bị.',
    id: 'Masuk untuk menyimpan progres di semua perangkat.',
    ms: 'Log masuk untuk menyimpan kemajuan merentas peranti.',
    tr: 'İlerlemenizi tüm cihazlarda kaydetmek için giriş yapın.',
    nl: 'Log in om je voortgang op al je apparaten op te slaan.'
  },
  profile_progress: {
    en: 'Overall progress', zh: '总进度', ja: '全体の進捗', ko: '전체 진행률',
    fr: 'Progression globale', de: 'Gesamtfortschritt', es: 'Progreso general',
    ru: 'Общий прогресс', ar: 'التقدم الإجمالي', pt: 'Progresso geral', it: 'Progresso totale',
    th: 'ความคืบหน้ารวม', vi: 'Tiến độ tổng thể', id: 'Progres keseluruhan',
    ms: 'Kemajuan keseluruhan', tr: 'Genel ilerleme', nl: 'Totale voortgang'
  },
  profile_checked: {
    en: '{n} checked in', zh: '已打卡 {n} 个', ja: '{n} 件チェックイン', ko: '{n}개 체크인',
    fr: '{n} validés', de: '{n} eingecheckt', es: '{n} registrados',
    ru: 'Отмечено: {n}', ar: 'تم تسجيل {n}', pt: '{n} registrados', it: '{n} registrati',
    th: 'เช็กอินแล้ว {n} แห่ง', vi: 'Đã check-in {n}', id: '{n} check-in',
    ms: '{n} daftar masuk', tr: '{n} işaretlendi', nl: '{n} afgevinkt'
  },
  auth_guest: {
    en: 'Guest', zh: '未登录游客', ja: 'ゲスト', ko: '게스트',
    fr: 'Invité', de: 'Gast', es: 'Invitado', ru: 'Гость',
    ar: 'زائر', pt: 'Visitante', it: 'Ospite', th: 'ผู้เยี่ยมชม',
    vi: 'Khách', id: 'Tamu', ms: 'Tetamu', tr: 'Misafir', nl: 'Gast'
  },
  profile_next_tier: {
    en: 'Next tier: {n}', zh: '下一档需 {n} 个', ja: '次の段階まで {n}', ko: '다음 단계까지 {n}',
    fr: 'Palier suivant : {n}', de: 'Nächste Stufe: {n}', es: 'Siguiente nivel: {n}',
    ru: 'До следующего уровня: {n}', ar: 'المستوى التالي: {n}', pt: 'Próximo nível: {n}',
    it: 'Livello successivo: {n}', th: 'ระดับถัดไป: {n}', vi: 'Cấp tiếp theo: {n}',
    id: 'Tingkat berikutnya: {n}', ms: 'Tahap seterusnya: {n}', tr: 'Sonraki seviye: {n}',
    nl: 'Volgend niveau: {n}'
  }
};

const report = [];
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const obj = JSON.parse(fs.readFileSync(file, 'utf8'));
  let added = 0;
  for (const [key, map] of Object.entries(K)) {
    const val = map[loc];
    if (val === undefined) throw new Error(`缺少 ${key} 的 ${loc} 译文`);
    if (obj[key] === undefined) added++;
    obj[key] = val;
  }
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  report.push({ loc, added, total: Object.keys(obj).length });
}

console.log('语种  新增  总key数');
for (const r of report) {
  console.log(r.loc.padEnd(5) + String(r.added).padStart(5) + String(r.total).padStart(9));
}
console.log('\nprofile_* key 总数:', Object.keys(K).length, '× 17 语种');
