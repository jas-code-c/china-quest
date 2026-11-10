// scripts/add-trip-share-comment-keys.mjs
// 行程管理 / 分享 / 留言区：35 个 key × 17 语种。幂等。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  trip_delete: {
    zh: '删除当前行程', en: 'Delete this trip', ja: 'この旅程を削除', ko: '이 여행 삭제', fr: 'Supprimer ce voyage',
    de: 'Diese Reise löschen', es: 'Eliminar este viaje', ru: 'Удалить это путешествие', ar: 'حذف هذه الرحلة',
    pt: 'Excluir esta viagem', it: 'Elimina questo viaggio', th: 'ลบทริปนี้', vi: 'Xoá chuyến này',
    id: 'Hapus perjalanan ini', ms: 'Padam perjalanan ini', tr: 'Bu geziyi sil', nl: 'Deze reis verwijderen'
  },
  trip_delete_confirm: {
    zh: '确定要删除这个行程吗？此操作不可撤销。', en: 'Are you sure you want to delete this trip? This cannot be undone.',
    ja: 'この旅程を削除しますか？元に戻せません。', ko: '이 여행을 삭제하시겠습니까? 되돌릴 수 없습니다.',
    fr: 'Voulez-vous vraiment supprimer ce voyage ? Action irréversible.', de: 'Diese Reise wirklich löschen? Nicht rückgängig zu machen.',
    es: '¿Seguro que quieres eliminar este viaje? No se puede deshacer.', ru: 'Удалить это путешествие? Отменить нельзя.',
    ar: 'هل تريد حذف هذه الرحلة؟ لا يمكن التراجع.', pt: 'Excluir esta viagem? Não é possível desfazer.',
    it: 'Vuoi eliminare questo viaggio? Non è reversibile.', th: 'ต้องการลบทริปนี้หรือไม่? ไม่สามารถกู้คืนได้',
    vi: 'Xoá chuyến này? Không thể hoàn tác.', id: 'Hapus perjalanan ini? Tidak bisa dibatalkan.',
    ms: 'Padam perjalanan ini? Tidak boleh dibuat asal.', tr: 'Bu geziyi silmek istiyor musunuz? Geri alınamaz.',
    nl: 'Deze reis verwijderen? Dit kan niet ongedaan worden gemaakt.'
  },
  trip_delete_action: {
    zh: '删除', en: 'Delete', ja: '削除', ko: '삭제', fr: 'Supprimer', de: 'Löschen', es: 'Eliminar',
    ru: 'Удалить', ar: 'حذف', pt: 'Excluir', it: 'Elimina', th: 'ลบ', vi: 'Xoá', id: 'Hapus',
    ms: 'Padam', tr: 'Sil', nl: 'Verwijderen'
  },
  trip_ai_title: {
    zh: 'AI 规划行程', en: 'AI Planned Trip', ja: 'AI プラン旅程', ko: 'AI 추천 여행', fr: 'Voyage planifié par IA',
    de: 'KI-Reiseplan', es: 'Viaje planificado por IA', ru: 'Маршрут от ИИ', ar: 'رحلة منظمة بالذكاء الاصطناعي',
    pt: 'Viagem planejada por IA', it: 'Viaggio pianificato dall’IA', th: 'ทริปที่ AI วางแผน',
    vi: 'Chuyến do AI lên kế hoạch', id: 'Perjalanan oleh AI', ms: 'Perjalanan oleh AI',
    tr: 'AI Planlı Gezi', nl: 'AI-geplande reis'
  },
  trip_untitled: {
    zh: '未命名行程', en: 'Untitled trip', ja: '無題の旅程', ko: '제목 없는 여행', fr: 'Voyage sans titre',
    de: 'Unbenannte Reise', es: 'Viaje sin título', ru: 'Без названия', ar: 'رحلة بدون عنوان',
    pt: 'Viagem sem título', it: 'Viaggio senza titolo', th: 'ทริปไม่มีชื่อ', vi: 'Chuyến chưa đặt tên',
    id: 'Perjalanan tanpa judul', ms: 'Perjalanan tanpa tajuk', tr: 'Adsız gezi', nl: 'Naamloze reis'
  },
  trip_empty: {
    zh: '暂无行程，请通过 AI 规划或手动添加', en: 'No trips yet. Plan one with AI or add it manually.',
    ja: '旅程がありません。AI で計画するか手動で追加してください。', ko: '여행이 없습니다. AI로 계획하거나 직접 추가하세요.',
    fr: 'Aucun voyage. Planifiez-en un avec l’IA ou ajoutez-le manuellement.', de: 'Keine Reise vorhanden. Mit KI planen oder manuell anlegen.',
    es: 'No hay viajes. Planifica uno con IA o créalo manualmente.', ru: 'Поездок нет. Спланируйте с ИИ или добавьте вручную.',
    ar: 'لا توجد رحلات. خطط واحدة بالذكاء الاصطناعي أو أضفها يدويًا.', pt: 'Nenhuma viagem. Planeje com IA ou crie manualmente.',
    it: 'Nessun viaggio. Pianificalo con l’IA o aggiungilo a mano.', th: 'ยังไม่มีทริป วางแผนด้วย AI หรือเพิ่มเอง',
    vi: 'Chưa có chuyến nào. Hãy để AI lên kế hoạch hoặc tự thêm.', id: 'Belum ada perjalanan. Rencanakan dengan AI atau tambah manual.',
    ms: 'Tiada perjalanan. Rancang dengan AI atau tambah sendiri.', tr: 'Henüz gezi yok. AI ile planlayın veya elle ekleyin.',
    nl: 'Nog geen reizen. Plan er een met AI of voeg handmatig toe.'
  },
  trip_sync_hint: {
    zh: '登录后可跨设备同步', en: 'Sign in to sync across devices', ja: 'ログインすると端末間で同期できます',
    ko: '로그인하면 기기 간 동기화됩니다', fr: 'Connectez-vous pour synchroniser entre appareils',
    de: 'Anmelden, um geräteübergreifend zu synchronisieren', es: 'Inicia sesión para sincronizar entre dispositivos',
    ru: 'Войдите, чтобы синхронизировать между устройствами', ar: 'سجّل الدخول للمزامنة بين الأجهزة',
    pt: 'Entre para sincronizar entre dispositivos', it: 'Accedi per sincronizzare tra dispositivi',
    th: 'เข้าสู่ระบบเพื่อซิงค์ข้ามอุปกรณ์', vi: 'Đăng nhập để đồng bộ giữa các thiết bị',
    id: 'Masuk untuk sinkron antar perangkat', ms: 'Log masuk untuk segerak antara peranti',
    tr: 'Cihazlar arası eşitleme için giriş yapın', nl: 'Log in om te synchroniseren tussen apparaten'
  },
  trip_local_only: {
    zh: '仅保存在本地', en: 'Saved on this device only', ja: 'この端末にのみ保存', ko: '이 기기에만 저장됨',
    fr: 'Enregistré sur cet appareil uniquement', de: 'Nur auf diesem Gerät gespeichert',
    es: 'Guardado solo en este dispositivo', ru: 'Сохранено только на этом устройстве',
    ar: 'محفوظة على هذا الجهاز فقط', pt: 'Salvo apenas neste dispositivo', it: 'Salvato solo su questo dispositivo',
    th: 'บันทึกไว้ในเครื่องนี้เท่านั้น', vi: 'Chỉ lưu trên thiết bị này', id: 'Hanya tersimpan di perangkat ini',
    ms: 'Hanya disimpan pada peranti ini', tr: 'Yalnızca bu cihazda kayıtlı', nl: 'Alleen op dit apparaat opgeslagen'
  },
  trip_synced: {
    zh: '已同步到云端', en: 'Synced to cloud', ja: 'クラウドに同期済み', ko: '클라우드에 동기화됨',
    fr: 'Synchronisé dans le cloud', de: 'In der Cloud synchronisiert', es: 'Sincronizado en la nube',
    ru: 'Синхронизировано с облаком', ar: 'تمت المزامنة مع السحابة', pt: 'Sincronizado na nuvem',
    it: 'Sincronizzato nel cloud', th: 'ซิงค์กับคลาวด์แล้ว', vi: 'Đã đồng bộ lên đám mây',
    id: 'Tersinkron ke cloud', ms: 'Disegerakkan ke awan', tr: 'Buluta eşitlendi', nl: 'Gesynchroniseerd met cloud'
  },
  trip_new_title: {
    zh: '新的行程', en: 'New trip', ja: '新しい旅程', ko: '새 여행', fr: 'Nouveau voyage', de: 'Neue Reise',
    es: 'Nuevo viaje', ru: 'Новое путешествие', ar: 'رحلة جديدة', pt: 'Nova viagem', it: 'Nuovo viaggio',
    th: 'ทริปใหม่', vi: 'Chuyến mới', id: 'Perjalanan baru', ms: 'Perjalanan baharu', tr: 'Yeni gezi', nl: 'Nieuwe reis'
  },
  share_button: {
    zh: '分享', en: 'Share', ja: '共有', ko: '공유', fr: 'Partager', de: 'Teilen', es: 'Compartir',
    ru: 'Поделиться', ar: 'مشاركة', pt: 'Compartilhar', it: 'Condividi', th: 'แชร์', vi: 'Chia sẻ',
    id: 'Bagikan', ms: 'Kongsi', tr: 'Paylaş', nl: 'Delen'
  },
  share_title: {
    zh: '分享这条行程', en: 'Share this trip', ja: 'この旅程を共有', ko: '이 여행 공유', fr: 'Partager ce voyage',
    de: 'Diese Reise teilen', es: 'Compartir este viaje', ru: 'Поделиться маршрутом', ar: 'شارك هذه الرحلة',
    pt: 'Compartilhar esta viagem', it: 'Condividi questo viaggio', th: 'แชร์ทริปนี้', vi: 'Chia sẻ chuyến này',
    id: 'Bagikan perjalanan ini', ms: 'Kongsi perjalanan ini', tr: 'Bu geziyi paylaş', nl: 'Deze reis delen'
  },
  share_hint: {
    zh: '拿到链接的人可以只读查看，并复制到自己的行程。', en: 'Anyone with the link can view it read-only and copy it to their own trips.',
    ja: 'リンクを知っている人は閲覧のみ可能で、自分の旅程にコピーできます。', ko: '링크를 받은 사람은 읽기 전용으로 보고 자신의 여행으로 복사할 수 있습니다.',
    fr: 'Toute personne ayant le lien peut le consulter en lecture seule et le copier.',
    de: 'Wer den Link hat, kann die Reise lesen und in eigene Reisen kopieren.',
    es: 'Quien tenga el enlace puede verlo en solo lectura y copiarlo a sus viajes.',
    ru: 'По ссылке можно посмотреть маршрут и скопировать его себе.',
    ar: 'يمكن لمن لديه الرابط العرض فقط ونسخها إلى رحلاته.',
    pt: 'Quem tiver o link pode visualizar e copiar para as próprias viagens.',
    it: 'Chi ha il link può vederlo in sola lettura e copiarlo.',
    th: 'ผู้ที่มีลิงก์ดูได้แบบอ่านอย่างเดียวและคัดลอกไปยังทริปของตน',
    vi: 'Người có liên kết chỉ xem được và có thể sao chép về chuyến của mình.',
    id: 'Siapa pun dengan tautan dapat melihat (hanya baca) dan menyalinnya.',
    ms: 'Sesiapa yang mempunyai pautan boleh melihat (baca sahaja) dan menyalinnya.',
    tr: 'Bağlantıya sahip olanlar salt okunur görüntüleyip kopyalayabilir.',
    nl: 'Iedereen met de link kan het alleen-lezen bekijken en kopiëren.'
  },
  share_copy: {
    zh: '复制链接', en: 'Copy link', ja: 'リンクをコピー', ko: '링크 복사', fr: 'Copier le lien',
    de: 'Link kopieren', es: 'Copiar enlace', ru: 'Скопировать ссылку', ar: 'نسخ الرابط',
    pt: 'Copiar link', it: 'Copia link', th: 'คัดลอกลิงก์', vi: 'Sao chép liên kết',
    id: 'Salin tautan', ms: 'Salin pautan', tr: 'Bağlantıyı kopyala', nl: 'Link kopiëren'
  },
  share_copied: {
    zh: '已复制', en: 'Copied', ja: 'コピーしました', ko: '복사됨', fr: 'Copié', de: 'Kopiert',
    es: 'Copiado', ru: 'Скопировано', ar: 'تم النسخ', pt: 'Copiado', it: 'Copiato', th: 'คัดลอกแล้ว',
    vi: 'Đã sao chép', id: 'Tersalin', ms: 'Disalin', tr: 'Kopyalandı', nl: 'Gekopieerd'
  },
  share_need_login: {
    zh: '登录后才能生成分享链接', en: 'Sign in to create a share link', ja: '共有リンクの作成にはログインが必要です',
    ko: '공유 링크를 만들려면 로그인하세요', fr: 'Connectez-vous pour créer un lien de partage',
    de: 'Zum Erstellen eines Links bitte anmelden', es: 'Inicia sesión para crear un enlace',
    ru: 'Войдите, чтобы создать ссылку', ar: 'سجّل الدخول لإنشاء رابط مشاركة',
    pt: 'Entre para criar um link', it: 'Accedi per creare un link', th: 'เข้าสู่ระบบเพื่อสร้างลิงก์แชร์',
    vi: 'Đăng nhập để tạo liên kết chia sẻ', id: 'Masuk untuk membuat tautan',
    ms: 'Log masuk untuk membuat pautan', tr: 'Bağlantı oluşturmak için giriş yapın', nl: 'Log in om een link te maken'
  },
  share_not_found: {
    zh: '分享链接不存在或已失效', en: 'This share link is invalid or no longer available',
    ja: '共有リンクが無効か存在しません', ko: '공유 링크가 없거나 만료되었습니다',
    fr: 'Ce lien de partage est invalide ou expiré', de: 'Dieser Link ist ungültig oder abgelaufen',
    es: 'El enlace no existe o ya no es válido', ru: 'Ссылка недействительна или не существует',
    ar: 'رابط المشاركة غير صالح أو غير موجود', pt: 'O link é inválido ou expirou',
    it: 'Il link non è valido o è scaduto', th: 'ลิงก์ไม่ถูกต้องหรือหมดอายุ',
    vi: 'Liên kết không hợp lệ hoặc đã hết hạn', id: 'Tautan tidak valid atau tidak tersedia',
    ms: 'Pautan tidak sah atau tiada', tr: 'Bağlantı geçersiz veya kullanılamıyor', nl: 'Deze link is ongeldig of verlopen'
  },
  share_readonly: {
    zh: '只读行程', en: 'Read-only trip', ja: '閲覧のみ', ko: '읽기 전용', fr: 'Lecture seule',
    de: 'Nur-Lese-Reise', es: 'Solo lectura', ru: 'Только чтение', ar: 'عرض للقراءة فقط',
    pt: 'Somente leitura', it: 'Sola lettura', th: 'อ่านอย่างเดียว', vi: 'Chỉ xem',
    id: 'Hanya baca', ms: 'Baca sahaja', tr: 'Salt okunur', nl: 'Alleen-lezen'
  },
  share_by: {
    zh: '由 {name} 创建', en: 'Created by {name}', ja: '{name} が作成', ko: '{name} 님이 작성', fr: 'Créé par {name}',
    de: 'Erstellt von {name}', es: 'Creado por {name}', ru: 'Создал(а) {name}', ar: 'أنشأها {name}',
    pt: 'Criado por {name}', it: 'Creato da {name}', th: 'สร้างโดย {name}', vi: 'Tạo bởi {name}',
    id: 'Dibuat oleh {name}', ms: 'Dicipta oleh {name}', tr: '{name} tarafından', nl: 'Gemaakt door {name}'
  },
  share_copy_to_my: {
    zh: '复制到我的行程', en: 'Copy to My Trips', ja: '自分の旅程にコピー', ko: '내 여행으로 복사',
    fr: 'Copier dans mes voyages', de: 'In meine Reisen kopieren', es: 'Copiar a mis viajes',
    ru: 'Скопировать себе', ar: 'نسخ إلى رحلاتي', pt: 'Copiar para minhas viagens',
    it: 'Copia nei miei viaggi', th: 'คัดลอกไปยังทริปของฉัน', vi: 'Sao chép vào chuyến của tôi',
    id: 'Salin ke perjalanan saya', ms: 'Salin ke perjalanan saya', tr: 'Gezilerime kopyala',
    nl: 'Naar mijn reizen kopiëren'
  },
  share_copied_to_my: {
    zh: '已复制到我的行程', en: 'Copied to your trips', ja: '旅程にコピーしました', ko: '내 여행에 복사됨',
    fr: 'Copié dans vos voyages', de: 'In deine Reisen kopiert', es: 'Copiado a tus viajes',
    ru: 'Скопировано вам', ar: 'تم النسخ إلى رحلاتك', pt: 'Copiado para suas viagens',
    it: 'Copiato nei tuoi viaggi', th: 'คัดลอกไปยังทริปของคุณแล้ว', vi: 'Đã sao chép vào chuyến của bạn',
    id: 'Disalin ke perjalanan Anda', ms: 'Disalin ke perjalanan anda', tr: 'Gezilerinize kopyalandı',
    nl: 'Gekopieerd naar je reizen'
  },
  share_copy_need_login: {
    zh: '请先登录再复制', en: 'Please sign in to copy', ja: 'コピーするにはログインしてください',
    ko: '복사하려면 로그인하세요', fr: 'Connectez-vous pour copier', de: 'Zum Kopieren bitte anmelden',
    es: 'Inicia sesión para copiar', ru: 'Войдите, чтобы скопировать', ar: 'سجّل الدخول للنسخ',
    pt: 'Entre para copiar', it: 'Accedi per copiare', th: 'เข้าสู่ระบบเพื่อคัดลอก',
    vi: 'Đăng nhập để sao chép', id: 'Masuk untuk menyalin', ms: 'Log masuk untuk menyalin',
    tr: 'Kopyalamak için giriş yapın', nl: 'Log in om te kopiëren'
  },
  share_loading: {
    zh: '加载中…', en: 'Loading…', ja: '読み込み中…', ko: '불러오는 중…', fr: 'Chargement…',
    de: 'Lädt…', es: 'Cargando…', ru: 'Загрузка…', ar: 'جارٍ التحميل…', pt: 'Carregando…',
    it: 'Caricamento…', th: 'กำลังโหลด…', vi: 'Đang tải…', id: 'Memuat…', ms: 'Memuatkan…',
    tr: 'Yükleniyor…', nl: 'Laden…'
  },
  comments_title: {
    zh: '旅行者留言', en: 'Traveler Tips', ja: '旅人のコメント', ko: '여행자 한마디', fr: 'Conseils de voyageurs',
    de: 'Tipps von Reisenden', es: 'Consejos de viajeros', ru: 'Советы путешественников', ar: 'نصائح المسافرين',
    pt: 'Dicas de viajantes', it: 'Consigli dei viaggiatori', th: 'ทิปจากนักเดินทาง', vi: 'Chia sẻ từ du khách',
    id: 'Tips Pelancong', ms: 'Tip Pengembara', tr: 'Gezgin İpuçları', nl: 'Tips van reizigers'
  },
  comments_sub: {
    zh: '分享你的经验与建议', en: 'Share your experience and advice', ja: '経験やアドバイスを共有しましょう',
    ko: '경험과 조언을 나눠 주세요', fr: 'Partagez votre expérience et vos conseils', de: 'Teile deine Erfahrung und Tipps',
    es: 'Comparte tu experiencia y consejos', ru: 'Поделитесь опытом и советами', ar: 'شارك تجربتك ونصائحك',
    pt: 'Compartilhe sua experiência e dicas', it: 'Condividi esperienze e consigli', th: 'แบ่งปันประสบการณ์และคำแนะนำ',
    vi: 'Chia sẻ trải nghiệm và gợi ý của bạn', id: 'Bagikan pengalaman dan saran Anda', ms: 'Kongsi pengalaman dan nasihat anda',
    tr: 'Deneyiminizi ve önerilerinizi paylaşın', nl: 'Deel je ervaring en tips'
  },
  comments_placeholder: {
    zh: '写下你的经验（最多 500 字）', en: 'Write your tips (max 500 characters)', ja: '経験を書く（500 文字まで）',
    ko: '경험을 적어 주세요 (최대 500자)', fr: 'Écrivez vos conseils (500 caractères max)', de: 'Schreib deine Tipps (max. 500 Zeichen)',
    es: 'Escribe tus consejos (máx. 500 caracteres)', ru: 'Напишите совет (до 500 символов)', ar: 'اكتب نصائحك (حتى 500 حرف)',
    pt: 'Escreva suas dicas (máx. 500 caracteres)', it: 'Scrivi i tuoi consigli (max 500 caratteri)', th: 'เขียนทิปของคุณ (ไม่เกิน 500 ตัวอักษร)',
    vi: 'Viết gợi ý của bạn (tối đa 500 ký tự)', id: 'Tulis tips Anda (maks 500 karakter)', ms: 'Tulis tip anda (maks 500 aksara)',
    tr: 'İpucunuzu yazın (en fazla 500 karakter)', nl: 'Schrijf je tips (max. 500 tekens)'
  },
  comments_submit: {
    zh: '发布', en: 'Post', ja: '投稿', ko: '게시', fr: 'Publier', de: 'Posten', es: 'Publicar',
    ru: 'Опубликовать', ar: 'نشر', pt: 'Publicar', it: 'Pubblica', th: 'โพสต์', vi: 'Đăng',
    id: 'Kirim', ms: 'Hantar', tr: 'Paylaş', nl: 'Plaatsen'
  },
  comments_login: {
    zh: '登录后可以留言', en: 'Sign in to leave a tip', ja: 'ログインするとコメントできます', ko: '로그인 후 댓글을 남길 수 있습니다',
    fr: 'Connectez-vous pour commenter', de: 'Anmelden, um zu kommentieren', es: 'Inicia sesión para comentar',
    ru: 'Войдите, чтобы оставить комментарий', ar: 'سجّل الدخول للتعليق', pt: 'Entre para comentar',
    it: 'Accedi per commentare', th: 'เข้าสู่ระบบเพื่อแสดงความคิดเห็น', vi: 'Đăng nhập để bình luận',
    id: 'Masuk untuk berkomentar', ms: 'Log masuk untuk mengulas', tr: 'Yorum yapmak için giriş yapın',
    nl: 'Log in om te reageren'
  },
  comments_empty: {
    zh: '还没有留言，来写第一条', en: 'No tips yet — be the first', ja: 'まだコメントはありません。最初の一人に',
    ko: '아직 댓글이 없습니다. 첫 번째가 되어 보세요', fr: 'Aucun conseil pour l’instant — soyez le premier',
    de: 'Noch keine Tipps — sei der Erste', es: 'Aún no hay consejos: sé el primero',
    ru: 'Советов пока нет — будьте первым', ar: 'لا توجد نصائح بعد — كن الأول',
    pt: 'Nenhuma dica ainda — seja o primeiro', it: 'Nessun consiglio — sii il primo',
    th: 'ยังไม่มีทิป มาเป็นคนแรกกัน', vi: 'Chưa có chia sẻ nào — hãy là người đầu tiên',
    id: 'Belum ada tips — jadilah yang pertama', ms: 'Belum ada tip — jadilah yang pertama',
    tr: 'Henüz ipucu yok — ilk sen ol', nl: 'Nog geen tips — wees de eerste'
  },
  comments_rate: {
    zh: '1 分钟内只能发一条', en: 'You can post once per minute', ja: '1 分に 1 回まで投稿できます',
    ko: '1분에 한 번만 게시할 수 있습니다', fr: 'Un message par minute', de: 'Nur ein Beitrag pro Minute',
    es: 'Solo puedes publicar una vez por minuto', ru: 'Можно отправлять раз в минуту', ar: 'يمكنك النشر مرة كل دقيقة',
    pt: 'Você pode publicar uma vez por minuto', it: 'Puoi pubblicare una volta al minuto',
    th: 'โพสต์ได้นาทีละหนึ่งครั้ง', vi: 'Bạn chỉ có thể đăng mỗi phút một lần',
    id: 'Anda hanya bisa mengirim sekali per menit', ms: 'Anda hanya boleh hantar sekali seminit',
    tr: 'Dakikada yalnızca bir kez paylaşabilirsiniz', nl: 'Je kunt één keer per minuut plaatsen'
  },
  comments_too_long: {
    zh: '留言不能超过 500 字', en: 'Tips can be up to 500 characters', ja: '500 文字以内で入力してください',
    ko: '500자 이내로 작성해 주세요', fr: '500 caractères maximum', de: 'Maximal 500 Zeichen',
    es: 'Máximo 500 caracteres', ru: 'Не более 500 символов', ar: 'الحد الأقصى 500 حرف',
    pt: 'Máximo de 500 caracteres', it: 'Massimo 500 caratteri', th: 'ไม่เกิน 500 ตัวอักษร',
    vi: 'Tối đa 500 ký tự', id: 'Maksimal 500 karakter', ms: 'Maksimum 500 aksara',
    tr: 'En fazla 500 karakter', nl: 'Maximaal 500 tekens'
  },
  comments_failed: {
    zh: '发送失败，请重试', en: 'Failed to post, please retry', ja: '投稿に失敗しました。再試行してください',
    ko: '게시에 실패했습니다. 다시 시도하세요', fr: 'Échec de la publication, réessayez',
    de: 'Senden fehlgeschlagen, bitte erneut versuchen', es: 'No se pudo publicar, inténtalo de nuevo',
    ru: 'Не удалось отправить, попробуйте ещё раз', ar: 'فشل النشر، أعد المحاولة', pt: 'Falha ao publicar, tente novamente',
    it: 'Pubblicazione non riuscita, riprova', th: 'โพสต์ไม่สำเร็จ โปรดลองอีกครั้ง', vi: 'Đăng thất bại, hãy thử lại',
    id: 'Gagal mengirim, coba lagi', ms: 'Gagal dihantar, cuba lagi', tr: 'Paylaşılamadı, tekrar deneyin',
    nl: 'Plaatsen mislukt, probeer opnieuw'
  },
  comments_guest: {
    zh: '旅行者', en: 'Traveler', ja: '旅人', ko: '여행자', fr: 'Voyageur', de: 'Reisende(r)',
    es: 'Viajero', ru: 'Путешественник', ar: 'مسافر', pt: 'Viajante', it: 'Viaggiatore',
    th: 'นักเดินทาง', vi: 'Du khách', id: 'Pelancong', ms: 'Pengembara', tr: 'Gezgin', nl: 'Reiziger'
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
console.log(`[trips/share/comments] ${KEYS.length} 个 key × ${LOCALES.length} 语种完成`);
