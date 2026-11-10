// scripts/add-leaderboard-keys.mjs
// 排行榜 + 资料编辑文案，17 语种。幂等：已存在则覆盖。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const K = {
  leaderboard: {
    en: 'Leaderboard', zh: '排行榜', ja: 'ランキング', ko: '리더보드', fr: 'Classement', de: 'Rangliste',
    es: 'Clasificación', ru: 'Рейтинг', ar: 'لوحة الصدارة', pt: 'Classificação', it: 'Classifica',
    th: 'อันดับ', vi: 'Bảng xếp hạng', id: 'Peringkat', ms: 'Papan pendahulu', tr: 'Liderlik tablosu', nl: 'Ranglijst'
  },
  leaderboard_sub: {
    en: 'Live rankings from check-ins across the site · Top 50',
    zh: '基于全站打卡数据实时统计 · 展示前 50 名',
    ja: 'サイト全体のチェックインから集計 · 上位 50 名',
    ko: '전체 체크인 데이터 집계 · 상위 50명',
    fr: 'Classement en direct des visites du site · Top 50',
    de: 'Live-Rangliste aus allen Check-ins · Top 50',
    es: 'Clasificación en vivo de todos los registros · Top 50',
    ru: 'Живой рейтинг по отметкам сайта · Топ-50',
    ar: 'ترتيب مباشر من زيارات الموقع · أفضل 50',
    pt: 'Ranking ao vivo dos check-ins do site · Top 50',
    it: 'Classifica live dalle visite del sito · Top 50',
    th: 'อันดับสดจากเช็กอินทั่วทั้งเว็บ · 50 อันดับแรก',
    vi: 'Bảng xếp hạng trực tiếp từ check-in toàn trang · Top 50',
    id: 'Peringkat langsung dari check-in seluruh situs · 50 teratas',
    ms: 'Kedudukan langsung daripada daftar masuk seluruh laman · 50 teratas',
    tr: 'Sitedeki check-in’lerden canlı sıralama · İlk 50',
    nl: 'Live ranglijst van alle check-ins op de site · Top 50'
  },
  rank_overall: {
    en: 'Overall', zh: '综合榜', ja: '総合', ko: '종합', fr: 'Général', de: 'Gesamt', es: 'General',
    ru: 'Общий', ar: 'الإجمالي', pt: 'Geral', it: 'Generale', th: 'รวม', vi: 'Tổng hợp',
    id: 'Keseluruhan', ms: 'Keseluruhan', tr: 'Genel', nl: 'Totaal'
  },
  rank_cities: {
    en: 'Cities', zh: '城市榜', ja: '都市', ko: '도시', fr: 'Villes', de: 'Städte', es: 'Ciudades',
    ru: 'Города', ar: 'المدن', pt: 'Cidades', it: 'Città', th: 'เมือง', vi: 'Thành phố',
    id: 'Kota', ms: 'Bandar', tr: 'Şehirler', nl: 'Steden'
  },
  rank_food: {
    en: 'Food', zh: '美食榜', ja: 'グルメ', ko: '미식', fr: 'Gastronomie', de: 'Essen', es: 'Gastronomía',
    ru: 'Еда', ar: 'الطعام', pt: 'Gastronomia', it: 'Cibo', th: 'อาหาร', vi: 'Ẩm thực',
    id: 'Kuliner', ms: 'Makanan', tr: 'Yemek', nl: 'Eten'
  },
  rank_culture: {
    en: 'Culture', zh: '文化榜', ja: '文化', ko: '문화', fr: 'Culture', de: 'Kultur', es: 'Cultura',
    ru: 'Культура', ar: 'الثقافة', pt: 'Cultura', it: 'Cultura', th: 'วัฒนธรรม', vi: 'Văn hóa',
    id: 'Budaya', ms: 'Budaya', tr: 'Kültür', nl: 'Cultuur'
  },
  rank_you: {
    en: 'You', zh: '我', ja: 'あなた', ko: '나', fr: 'Vous', de: 'Du', es: 'Tú',
    ru: 'Вы', ar: 'أنت', pt: 'Você', it: 'Tu', th: 'คุณ', vi: 'Bạn',
    id: 'Kamu', ms: 'Anda', tr: 'Sen', nl: 'Jij'
  },
  leaderboard_empty: {
    en: 'No one on the leaderboard yet. Be the first!',
    zh: '还没有人上榜，快来成为第一个！',
    ja: 'まだ誰もいません。最初の一人になりましょう！',
    ko: '아직 아무도 없습니다. 첫 번째가 되어보세요!',
    fr: 'Personne au classement pour l’instant. Soyez le premier !',
    de: 'Noch niemand in der Rangliste. Sei der Erste!',
    es: 'Aún no hay nadie en el ranking. ¡Sé el primero!',
    ru: 'Пока никого нет. Станьте первым!',
    ar: 'لا أحد في لوحة الصدارة بعد. كن الأول!',
    pt: 'Ninguém no ranking ainda. Seja o primeiro!',
    it: 'Nessuno in classifica. Sii il primo!',
    th: 'ยังไม่มีใครบนอันดับ มาเป็นคนแรกกัน!',
    vi: 'Chưa có ai trên bảng xếp hạng. Hãy là người đầu tiên!',
    id: 'Belum ada di peringkat. Jadilah yang pertama!',
    ms: 'Belum ada sesiapa di papan pendahulu. Jadilah yang pertama!',
    tr: 'Henüz kimse yok. İlk sen ol!',
    nl: 'Nog niemand op de ranglijst. Wees de eerste!'
  },
  leaderboard_need_login: {
    en: 'Sign in to appear on the leaderboard.',
    zh: '登录后即可出现在排行榜上。',
    ja: 'ログインするとランキングに表示されます。',
    ko: '로그인하면 순위에 표시됩니다.',
    fr: 'Connectez-vous pour apparaître au classement.',
    de: 'Melde dich an, um in der Rangliste zu erscheinen.',
    es: 'Inicia sesión para aparecer en el ranking.',
    ru: 'Войдите, чтобы попасть в рейтинг.',
    ar: 'سجّل الدخول لتظهر في لوحة الصدارة.',
    pt: 'Entre para aparecer no ranking.',
    it: 'Accedi per comparire in classifica.',
    th: 'เข้าสู่ระบบเพื่อปรากฏบนอันดับ',
    vi: 'Đăng nhập để xuất hiện trên bảng xếp hạng.',
    id: 'Masuk untuk muncul di peringkat.',
    ms: 'Log masuk untuk muncul di papan pendahulu.',
    tr: 'Tabloda görünmek için giriş yapın.',
    nl: 'Log in om op de ranglijst te verschijnen.'
  },
  leaderboard_footnote: {
    en: 'Rankings are computed from public check-in data.',
    zh: '排名基于公开打卡数据计算。',
    ja: 'ランキングは公開チェックインデータから算出されます。',
    ko: '순위는 공개 체크인 데이터로 계산됩니다.',
    fr: 'Le classement est calculé à partir des données publiques de visites.',
    de: 'Die Rangliste basiert auf öffentlichen Check-in-Daten.',
    es: 'El ranking se calcula con datos públicos de visitas.',
    ru: 'Рейтинг рассчитывается по публичным данным отметок.',
    ar: 'تُحسب لوحة الصدارة من بيانات الزيارات العامة.',
    pt: 'O ranking é calculado a partir dos dados públicos de check-in.',
    it: 'La classifica è calcolata dai dati pubblici delle visite.',
    th: 'อันดับคำนวณจากข้อมูลเช็กอินสาธารณะ',
    vi: 'Bảng xếp hạng tính từ dữ liệu check-in công khai.',
    id: 'Peringkat dihitung dari data check-in publik.',
    ms: 'Kedudukan dikira daripada data daftar masuk awam.',
    tr: 'Sıralama herkese açık check-in verilerinden hesaplanır.',
    nl: 'De ranglijst wordt berekend uit openbare check-in-gegevens.'
  },
  edit_profile: {
    en: 'Edit Profile', zh: '编辑资料', ja: 'プロフィール編集', ko: '프로필 편집',
    fr: 'Modifier le profil', de: 'Profil bearbeiten', es: 'Editar perfil', ru: 'Изменить профиль',
    ar: 'تعديل الملف الشخصي', pt: 'Editar perfil', it: 'Modifica profilo', th: 'แก้ไขโปรไฟล์',
    vi: 'Sửa hồ sơ', id: 'Edit profil', ms: 'Edit profil', tr: 'Profili düzenle', nl: 'Profiel bewerken'
  },
  nickname: {
    en: 'Nickname', zh: '昵称', ja: 'ニックネーム', ko: '닉네임', fr: 'Pseudo', de: 'Spitzname',
    es: 'Apodo', ru: 'Никнейм', ar: 'الاسم المستعار', pt: 'Apelido', it: 'Soprannome',
    th: 'ชื่อเล่น', vi: 'Biệt danh', id: 'Nama panggilan', ms: 'Nama samaran', tr: 'Takma ad', nl: 'Bijnaam'
  },
  nickname_ph: {
    en: 'Enter your nickname', zh: '输入你的昵称', ja: 'ニックネームを入力', ko: '닉네임 입력',
    fr: 'Saisissez votre pseudo', de: 'Spitznamen eingeben', es: 'Escribe tu apodo', ru: 'Введите никнейм',
    ar: 'أدخل اسمك المستعار', pt: 'Digite seu apelido', it: 'Inserisci il soprannome', th: 'ใส่ชื่อเล่นของคุณ',
    vi: 'Nhập biệt danh', id: 'Masukkan nama panggilan', ms: 'Masukkan nama samaran',
    tr: 'Takma adınızı girin', nl: 'Voer je bijnaam in'
  },
  nickname_hint: {
    en: 'Your nickname appears on the leaderboard.', zh: '昵称会显示在排行榜上。',
    ja: 'ニックネームはランキングに表示されます。', ko: '닉네임은 순위에 표시됩니다.',
    fr: 'Votre pseudo apparaît au classement.', de: 'Dein Spitzname erscheint in der Rangliste.',
    es: 'Tu apodo aparece en el ranking.', ru: 'Никнейм отображается в рейтинге.',
    ar: 'يظهر اسمك المستعار في لوحة الصدارة.', pt: 'Seu apelido aparece no ranking.',
    it: 'Il tuo soprannome appare in classifica.', th: 'ชื่อเล่นจะแสดงบนอันดับ',
    vi: 'Biệt danh hiển thị trên bảng xếp hạng.', id: 'Nama panggilan tampil di peringkat.',
    ms: 'Nama samaran dipaparkan di papan pendahulu.', tr: 'Takma adınız sıralamada görünür.',
    nl: 'Je bijnaam verschijnt op de ranglijst.'
  },
  save: {
    en: 'Save', zh: '保存', ja: '保存', ko: '저장', fr: 'Enregistrer', de: 'Speichern', es: 'Guardar',
    ru: 'Сохранить', ar: 'حفظ', pt: 'Salvar', it: 'Salva', th: 'บันทึก', vi: 'Lưu',
    id: 'Simpan', ms: 'Simpan', tr: 'Kaydet', nl: 'Opslaan'
  },
  profile_saving: {
    en: 'Saving…', zh: '保存中…', ja: '保存中…', ko: '저장 중…', fr: 'Enregistrement…',
    de: 'Speichern…', es: 'Guardando…', ru: 'Сохранение…', ar: 'جارٍ الحفظ…', pt: 'Salvando…',
    it: 'Salvataggio…', th: 'กำลังบันทึก…', vi: 'Đang lưu…', id: 'Menyimpan…',
    ms: 'Menyimpan…', tr: 'Kaydediliyor…', nl: 'Opslaan…'
  },
  profile_saved: {
    en: 'Saved', zh: '已保存', ja: '保存しました', ko: '저장됨', fr: 'Enregistré', de: 'Gespeichert',
    es: 'Guardado', ru: 'Сохранено', ar: 'تم الحفظ', pt: 'Salvo', it: 'Salvato', th: 'บันทึกแล้ว',
    vi: 'Đã lưu', id: 'Tersimpan', ms: 'Disimpan', tr: 'Kaydedildi', nl: 'Opgeslagen'
  },
  profile_save_failed: {
    en: 'Could not save. Please try again.', zh: '保存失败，请稍后重试。',
    ja: '保存できませんでした。もう一度お試しください。', ko: '저장하지 못했습니다. 다시 시도하세요.',
    fr: 'Échec de l’enregistrement. Réessayez.', de: 'Speichern fehlgeschlagen. Bitte erneut versuchen.',
    es: 'No se pudo guardar. Inténtalo de nuevo.', ru: 'Не удалось сохранить. Попробуйте снова.',
    ar: 'تعذّر الحفظ. حاول مرة أخرى.', pt: 'Não foi possível salvar. Tente novamente.',
    it: 'Salvataggio non riuscito. Riprova.', th: 'บันทึกไม่สำเร็จ กรุณาลองใหม่',
    vi: 'Không lưu được. Vui lòng thử lại.', id: 'Gagal menyimpan. Coba lagi.',
    ms: 'Gagal menyimpan. Sila cuba lagi.', tr: 'Kaydedilemedi. Tekrar deneyin.',
    nl: 'Opslaan mislukt. Probeer opnieuw.'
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
console.log('\n新增 key 数:', Object.keys(K).length, '× 17 语种');
