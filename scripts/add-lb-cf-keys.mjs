// scripts/add-lb-cf-keys.mjs
// 排行榜改用云函数后新增的状态文案，17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const K = {
  leaderboard_error: {
    en: 'Could not load the leaderboard', zh: '排行榜加载失败',
    ja: 'ランキングを読み込めませんでした', ko: '리더보드를 불러오지 못했습니다',
    fr: 'Impossible de charger le classement', de: 'Rangliste konnte nicht geladen werden',
    es: 'No se pudo cargar la clasificación', ru: 'Не удалось загрузить рейтинг',
    ar: 'تعذّر تحميل لوحة الصدارة', pt: 'Não foi possível carregar o ranking',
    it: 'Impossibile caricare la classifica', th: 'โหลดอันดับไม่สำเร็จ',
    vi: 'Không tải được bảng xếp hạng', id: 'Gagal memuat peringkat',
    ms: 'Gagal memuatkan papan pendahulu', tr: 'Sıralama yüklenemedi',
    nl: 'Ranglijst kon niet worden geladen'
  },
  leaderboard_retry: {
    en: 'Retry', zh: '重试', ja: '再試行', ko: '다시 시도', fr: 'Réessayer', de: 'Erneut versuchen',
    es: 'Reintentar', ru: 'Повторить', ar: 'إعادة المحاولة', pt: 'Tentar novamente', it: 'Riprova',
    th: 'ลองใหม่', vi: 'Thử lại', id: 'Coba lagi', ms: 'Cuba lagi', tr: 'Tekrar dene', nl: 'Opnieuw proberen'
  },
  leaderboard_err_config: {
    en: 'Cloud is not configured, so the leaderboard is unavailable.',
    zh: '云端未配置，暂时无法加载排行榜。',
    ja: 'クラウドが未設定のため、ランキングを表示できません。',
    ko: '클라우드가 설정되지 않아 순위를 표시할 수 없습니다.',
    fr: "Le cloud n'est pas configuré, le classement est indisponible.",
    de: 'Cloud ist nicht konfiguriert, die Rangliste ist nicht verfügbar.',
    es: 'La nube no está configurada; el ranking no está disponible.',
    ru: 'Облако не настроено, рейтинг недоступен.',
    ar: 'لم يتم إعداد السحابة، لذا لوحة الصدارة غير متاحة.',
    pt: 'A nuvem não está configurada; o ranking está indisponível.',
    it: 'Il cloud non è configurato, la classifica non è disponibile.',
    th: 'ยังไม่ได้ตั้งค่าคลาวด์ จึงไม่สามารถแสดงอันดับได้',
    vi: 'Chưa cấu hình đám mây nên không thể hiển thị bảng xếp hạng.',
    id: 'Cloud belum dikonfigurasi, peringkat tidak tersedia.',
    ms: 'Awan belum dikonfigurasi, papan pendahulu tidak tersedia.',
    tr: 'Bulut yapılandırılmadı, sıralama kullanılamıyor.',
    nl: 'Cloud is niet geconfigureerd, de ranglijst is niet beschikbaar.'
  },
  leaderboard_err_timeout: {
    en: 'The request timed out. Please try again later.',
    zh: '请求超时，请稍后重试。',
    ja: 'リクエストがタイムアウトしました。後でもう一度お試しください。',
    ko: '요청 시간이 초과되었습니다. 잠시 후 다시 시도하세요.',
    fr: 'La requête a expiré. Réessayez plus tard.',
    de: 'Zeitüberschreitung. Bitte später erneut versuchen.',
    es: 'La solicitud ha caducado. Inténtalo más tarde.',
    ru: 'Время ожидания истекло. Попробуйте позже.',
    ar: 'انتهت مهلة الطلب. حاول لاحقًا.',
    pt: 'A solicitação expirou. Tente novamente mais tarde.',
    it: 'Richiesta scaduta. Riprova più tardi.',
    th: 'คำขอหมดเวลา กรุณาลองใหม่ภายหลัง',
    vi: 'Yêu cầu quá thời gian. Vui lòng thử lại sau.',
    id: 'Permintaan habis waktu. Coba lagi nanti.',
    ms: 'Permintaan tamat masa. Sila cuba lagi nanti.',
    tr: 'İstek zaman aşımına uğradı. Sonra tekrar deneyin.',
    nl: 'De aanvraag is verlopen. Probeer het later opnieuw.'
  },
  leaderboard_err_function: {
    en: 'Cloud function call failed. Make sure getLeaderboard is deployed.',
    zh: '云函数调用失败，请确认 getLeaderboard 已部署。',
    ja: 'クラウド関数の呼び出しに失敗しました。getLeaderboard がデプロイ済みか確認してください。',
    ko: '클라우드 함수 호출에 실패했습니다. getLeaderboard 배포 여부를 확인하세요.',
    fr: "Échec de l'appel de la fonction cloud. Vérifiez que getLeaderboard est déployée.",
    de: 'Cloud-Funktionsaufruf fehlgeschlagen. Prüfe, ob getLeaderboard bereitgestellt ist.',
    es: 'Error al llamar a la función en la nube. Comprueba que getLeaderboard esté desplegada.',
    ru: 'Не удалось вызвать облачную функцию. Проверьте, развёрнута ли getLeaderboard.',
    ar: 'فشل استدعاء الدالة السحابية. تأكد من نشر getLeaderboard.',
    pt: 'Falha ao chamar a função na nuvem. Verifique se getLeaderboard está implantada.',
    it: 'Chiamata alla funzione cloud non riuscita. Verifica che getLeaderboard sia distribuita.',
    th: 'เรียกใช้ฟังก์ชันคลาวด์ไม่สำเร็จ ตรวจสอบว่า getLeaderboard ถูก deploy แล้ว',
    vi: 'Gọi hàm đám mây thất bại. Kiểm tra getLeaderboard đã được triển khai chưa.',
    id: 'Gagal memanggil fungsi cloud. Pastikan getLeaderboard sudah di-deploy.',
    ms: 'Gagal memanggil fungsi awan. Pastikan getLeaderboard telah di-deploy.',
    tr: "Bulut işlevi çağrısı başarısız. getLeaderboard'un dağıtıldığından emin olun.",
    nl: 'Aanroep van cloudfunctie mislukt. Controleer of getLeaderboard is gedeployed.'
  },
  leaderboard_total_users: {
    en: '{n} travelers on the board', zh: '共 {n} 位旅行者上榜',
    ja: '{n} 人の旅行者が参加中', ko: '{n}명의 여행자 참여',
    fr: '{n} voyageurs au classement', de: '{n} Reisende in der Rangliste',
    es: '{n} viajeros en el ranking', ru: 'Участников: {n}',
    ar: '{n} مسافرًا في اللوحة', pt: '{n} viajantes no ranking',
    it: '{n} viaggiatori in classifica', th: 'มีนักเดินทาง {n} คน',
    vi: '{n} lữ khách trên bảng', id: '{n} pelancong di peringkat',
    ms: '{n} pengembara di papan', tr: 'Tabloda {n} gezgin',
    nl: '{n} reizigers op de ranglijst'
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
console.log('\n新增 key:', Object.keys(K).length, '× 17 语种');
