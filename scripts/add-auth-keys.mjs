// scripts/add-auth-keys.mjs
// 为邮箱免密登录 UI 补齐 17 语种文案（auth_*），幂等：已存在则覆盖为最新译文。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const SAME = (v) => Object.fromEntries(LOCALES.map((l) => [l, v]));

const K = {
  auth_sign_in: {
    en: 'Sign In', zh: '登录', ja: 'サインイン', ko: '로그인', fr: 'Se connecter', de: 'Anmelden',
    es: 'Iniciar sesión', ru: 'Войти', ar: 'تسجيل الدخول', pt: 'Entrar', it: 'Accedi',
    th: 'เข้าสู่ระบบ', vi: 'Đăng nhập', id: 'Masuk', ms: 'Log masuk', tr: 'Giriş yap', nl: 'Inloggen'
  },
  auth_sign_out: {
    en: 'Sign Out', zh: '退出', ja: 'サインアウト', ko: '로그아웃', fr: 'Se déconnecter', de: 'Abmelden',
    es: 'Cerrar sesión', ru: 'Выйти', ar: 'تسجيل الخروج', pt: 'Sair', it: 'Esci',
    th: 'ออกจากระบบ', vi: 'Đăng xuất', id: 'Keluar', ms: 'Log keluar', tr: 'Çıkış yap', nl: 'Uitloggen'
  },
  auth_hint: {
    en: 'Password-free sign-in with a one-time email code.',
    zh: '使用邮箱验证码免密登录，无需设置密码。',
    ja: 'メールの認証コードでパスワード不要のログイン。',
    ko: '이메일 인증 코드로 비밀번호 없이 로그인합니다.',
    fr: 'Connexion sans mot de passe via un code envoyé par e-mail.',
    de: 'Passwortlose Anmeldung mit einem Code per E-Mail.',
    es: 'Inicio de sesión sin contraseña con un código por correo.',
    ru: 'Вход без пароля по коду из письма.',
    ar: 'تسجيل دخول بدون كلمة مرور عبر رمز يُرسل إلى بريدك.',
    pt: 'Login sem senha com um código enviado por e-mail.',
    it: 'Accesso senza password con un codice via email.',
    th: 'เข้าสู่ระบบด้วยรหัสทางอีเมล ไม่ต้องใช้รหัสผ่าน',
    vi: 'Đăng nhập không cần mật khẩu bằng mã gửi qua email.',
    id: 'Masuk tanpa kata sandi dengan kode yang dikirim ke email.',
    ms: 'Log masuk tanpa kata laluan dengan kod yang dihantar ke e-mel.',
    tr: 'E-postanıza gelen kodla şifresiz giriş.',
    nl: 'Inloggen zonder wachtwoord met een code per e-mail.'
  },
  auth_email: {
    en: 'Email', zh: '邮箱', ja: 'メールアドレス', ko: '이메일', fr: 'E-mail', de: 'E-Mail',
    es: 'Correo electrónico', ru: 'Эл. почта', ar: 'البريد الإلكتروني', pt: 'E-mail', it: 'Email',
    th: 'อีเมล', vi: 'Email', id: 'Email', ms: 'E-mel', tr: 'E-posta', nl: 'E-mail'
  },
  auth_email_ph: SAME('you@example.com'),
  auth_send_code: {
    en: 'Send code', zh: '发送验证码', ja: 'コードを送信', ko: '인증 코드 보내기',
    fr: 'Envoyer le code', de: 'Code senden', es: 'Enviar código', ru: 'Отправить код',
    ar: 'إرسال الرمز', pt: 'Enviar código', it: 'Invia codice', th: 'ส่งรหัส',
    vi: 'Gửi mã', id: 'Kirim kode', ms: 'Hantar kod', tr: 'Kod gönder', nl: 'Code versturen'
  },
  auth_sending: {
    en: 'Sending…', zh: '发送中…', ja: '送信中…', ko: '전송 중…', fr: 'Envoi…', de: 'Senden…',
    es: 'Enviando…', ru: 'Отправка…', ar: 'جارٍ الإرسال…', pt: 'Enviando…', it: 'Invio…',
    th: 'กำลังส่ง…', vi: 'Đang gửi…', id: 'Mengirim…', ms: 'Menghantar…', tr: 'Gönderiliyor…', nl: 'Versturen…'
  },
  auth_code: {
    en: 'Verification code', zh: '验证码', ja: '認証コード', ko: '인증 코드',
    fr: 'Code de vérification', de: 'Bestätigungscode', es: 'Código de verificación',
    ru: 'Код подтверждения', ar: 'رمز التحقق', pt: 'Código de verificação', it: 'Codice di verifica',
    th: 'รหัสยืนยัน', vi: 'Mã xác minh', id: 'Kode verifikasi', ms: 'Kod pengesahan',
    tr: 'Doğrulama kodu', nl: 'Verificatiecode'
  },
  auth_code_ph: SAME('123456'),
  auth_verify: {
    en: 'Sign In', zh: '登录', ja: 'サインイン', ko: '로그인', fr: 'Se connecter', de: 'Anmelden',
    es: 'Iniciar sesión', ru: 'Войти', ar: 'تسجيل الدخول', pt: 'Entrar', it: 'Accedi',
    th: 'เข้าสู่ระบบ', vi: 'Đăng nhập', id: 'Masuk', ms: 'Log masuk', tr: 'Giriş yap', nl: 'Inloggen'
  },
  auth_verifying: {
    en: 'Verifying…', zh: '验证中…', ja: '確認中…', ko: '확인 중…', fr: 'Vérification…',
    de: 'Prüfen…', es: 'Verificando…', ru: 'Проверка…', ar: 'جارٍ التحقق…', pt: 'Verificando…',
    it: 'Verifica…', th: 'กำลังตรวจสอบ…', vi: 'Đang xác minh…', id: 'Memverifikasi…',
    ms: 'Mengesahkan…', tr: 'Doğrulanıyor…', nl: 'Verifiëren…'
  },
  auth_change_email: {
    en: 'Use another email', zh: '换个邮箱', ja: '別のメールを使う', ko: '다른 이메일 사용',
    fr: "Changer d'e-mail", de: 'Andere E-Mail verwenden', es: 'Usar otro correo', ru: 'Другой адрес',
    ar: 'استخدام بريد آخر', pt: 'Usar outro e-mail', it: "Usa un'altra email", th: 'ใช้อีเมลอื่น',
    vi: 'Dùng email khác', id: 'Pakai email lain', ms: 'Guna e-mel lain',
    tr: 'Başka e-posta kullan', nl: 'Ander e-mailadres'
  },
  auth_cancel: {
    en: 'Cancel', zh: '取消', ja: 'キャンセル', ko: '취소', fr: 'Annuler', de: 'Abbrechen',
    es: 'Cancelar', ru: 'Отмена', ar: 'إلغاء', pt: 'Cancelar', it: 'Annulla',
    th: 'ยกเลิก', vi: 'Hủy', id: 'Batal', ms: 'Batal', tr: 'İptal', nl: 'Annuleren'
  },
  auth_not_configured: {
    en: 'CloudBase not configured. Saving locally.',
    zh: '未配置云端（CloudBase），当前数据保存在本地。',
    ja: 'CloudBase 未設定のため、ローカルに保存します。',
    ko: 'CloudBase가 설정되지 않아 로컬에 저장합니다.',
    fr: 'CloudBase non configuré. Enregistrement local.',
    de: 'CloudBase nicht konfiguriert. Speichern lokal.',
    es: 'CloudBase no configurado. Guardando localmente.',
    ru: 'CloudBase не настроен. Сохранение локально.',
    ar: 'لم يتم إعداد CloudBase. يتم الحفظ محليًا.',
    pt: 'CloudBase não configurado. Salvando localmente.',
    it: 'CloudBase non configurato. Salvataggio locale.',
    th: 'ยังไม่ได้ตั้งค่า CloudBase จะบันทึกในเครื่อง',
    vi: 'Chưa cấu hình CloudBase. Lưu cục bộ.',
    id: 'CloudBase belum dikonfigurasi. Disimpan lokal.',
    ms: 'CloudBase belum dikonfigurasi. Disimpan setempat.',
    tr: 'CloudBase yapılandırılmadı. Yerel olarak kaydediliyor.',
    nl: 'CloudBase niet geconfigureerd. Lokaal opslaan.'
  },
  auth_err_email: {
    en: 'Enter a valid email address.', zh: '请输入有效的邮箱地址。',
    ja: '有効なメールアドレスを入力してください。', ko: '올바른 이메일을 입력하세요.',
    fr: 'Saisissez une adresse e-mail valide.', de: 'Bitte eine gültige E-Mail-Adresse eingeben.',
    es: 'Introduce un correo válido.', ru: 'Введите корректный адрес эл. почты.',
    ar: 'أدخل بريدًا إلكترونيًا صالحًا.', pt: 'Informe um e-mail válido.',
    it: "Inserisci un'email valida.", th: 'กรุณากรอกอีเมลที่ถูกต้อง',
    vi: 'Nhập địa chỉ email hợp lệ.', id: 'Masukkan email yang valid.',
    ms: 'Masukkan e-mel yang sah.', tr: 'Geçerli bir e-posta girin.',
    nl: 'Voer een geldig e-mailadres in.'
  },
  auth_err_code: {
    en: 'Enter the verification code.', zh: '请输入验证码。',
    ja: '認証コードを入力してください。', ko: '인증 코드를 입력하세요.',
    fr: 'Saisissez le code de vérification.', de: 'Bitte den Bestätigungscode eingeben.',
    es: 'Introduce el código de verificación.', ru: 'Введите код подтверждения.',
    ar: 'أدخل رمز التحقق.', pt: 'Informe o código de verificação.',
    it: 'Inserisci il codice di verifica.', th: 'กรุณากรอกรหัสยืนยัน',
    vi: 'Nhập mã xác minh.', id: 'Masukkan kode verifikasi.',
    ms: 'Masukkan kod pengesahan.', tr: 'Doğrulama kodunu girin.',
    nl: 'Voer de verificatiecode in.'
  },
  auth_err_send: {
    en: 'Failed to send the code. Please try again.',
    zh: '验证码发送失败，请重试。',
    ja: 'コードの送信に失敗しました。再度お試しください。',
    ko: '코드 전송에 실패했습니다. 다시 시도하세요.',
    fr: "Échec de l'envoi du code. Réessayez.",
    de: 'Code konnte nicht gesendet werden. Bitte erneut versuchen.',
    es: 'No se pudo enviar el código. Inténtalo de nuevo.',
    ru: 'Не удалось отправить код. Попробуйте снова.',
    ar: 'تعذّر إرسال الرمز. حاول مرة أخرى.',
    pt: 'Falha ao enviar o código. Tente novamente.',
    it: 'Invio del codice non riuscito. Riprova.',
    th: 'ส่งรหัสไม่สำเร็จ กรุณาลองใหม่',
    vi: 'Gửi mã thất bại. Vui lòng thử lại.',
    id: 'Gagal mengirim kode. Coba lagi.',
    ms: 'Gagal menghantar kod. Sila cuba lagi.',
    tr: 'Kod gönderilemedi. Tekrar deneyin.',
    nl: 'Code versturen mislukt. Probeer opnieuw.'
  },
  auth_err_verify: {
    en: 'Verification failed. Check the code and try again.',
    zh: '验证失败，请检查验证码后重试。',
    ja: '認証に失敗しました。コードを確認してください。',
    ko: '인증에 실패했습니다. 코드를 확인하세요.',
    fr: 'Échec de la vérification. Vérifiez le code.',
    de: 'Bestätigung fehlgeschlagen. Code prüfen.',
    es: 'Verificación fallida. Revisa el código.',
    ru: 'Проверка не удалась. Проверьте код.',
    ar: 'فشل التحقق. تحقق من الرمز.',
    pt: 'Falha na verificação. Verifique o código.',
    it: 'Verifica non riuscita. Controlla il codice.',
    th: 'ยืนยันไม่สำเร็จ ตรวจสอบรหัสแล้วลองใหม่',
    vi: 'Xác minh thất bại. Kiểm tra mã và thử lại.',
    id: 'Verifikasi gagal. Periksa kode Anda.',
    ms: 'Pengesahan gagal. Semak kod anda.',
    tr: 'Doğrulama başarısız. Kodu kontrol edin.',
    nl: 'Verificatie mislukt. Controleer de code.'
  },
  auth_err_unavailable: {
    en: 'Cloud service unavailable. Your check-ins are saved locally.',
    zh: '云端服务不可用，打卡已保存在本地。',
    ja: 'クラウドが利用できません。チェックインはローカルに保存されます。',
    ko: '클라우드를 사용할 수 없습니다. 체크인은 로컬에 저장됩니다.',
    fr: 'Service cloud indisponible. Vos visites sont enregistrées localement.',
    de: 'Cloud nicht verfügbar. Check-ins werden lokal gespeichert.',
    es: 'Servicio en la nube no disponible. Tus visitas se guardan localmente.',
    ru: 'Облако недоступно. Отметки сохраняются локально.',
    ar: 'الخدمة السحابية غير متاحة. يتم حفظ زياراتك محليًا.',
    pt: 'Serviço na nuvem indisponível. Suas visitas são salvas localmente.',
    it: 'Servizio cloud non disponibile. Le visite sono salvate localmente.',
    th: 'บริการคลาวด์ไม่พร้อมใช้งาน บันทึกการเช็กอินไว้ในเครื่อง',
    vi: 'Dịch vụ đám mây không khả dụng. Lượt check-in được lưu cục bộ.',
    id: 'Layanan cloud tidak tersedia. Check-in disimpan lokal.',
    ms: 'Perkhidmatan awan tidak tersedia. Check-in disimpan setempat.',
    tr: "Bulut hizmeti kullanılamıyor. Check-in'ler yerel kaydedildi.",
    nl: 'Clouddienst niet beschikbaar. Je check-ins worden lokaal opgeslagen.'
  },
  auth_code_sent: {
    en: 'Code sent. Please check your inbox.',
    zh: '验证码已发送，请查收邮箱。',
    ja: 'コードを送信しました。メールをご確認ください。',
    ko: '코드를 보냈습니다. 메일함을 확인하세요.',
    fr: 'Code envoyé. Consultez votre boîte de réception.',
    de: 'Code gesendet. Bitte Posteingang prüfen.',
    es: 'Código enviado. Revisa tu bandeja de entrada.',
    ru: 'Код отправлен. Проверьте почту.',
    ar: 'تم إرسال الرمز. تحقق من بريدك.',
    pt: 'Código enviado. Verifique sua caixa de entrada.',
    it: 'Codice inviato. Controlla la posta.',
    th: 'ส่งรหัสแล้ว กรุณาตรวจสอบอีเมล',
    vi: 'Đã gửi mã. Vui lòng kiểm tra hộp thư.',
    id: 'Kode terkirim. Periksa kotak masuk.',
    ms: 'Kod dihantar. Sila semak peti masuk.',
    tr: 'Kod gönderildi. Gelen kutunuzu kontrol edin.',
    nl: 'Code verzonden. Controleer je inbox.'
  },
  auth_sent_to: {
    en: 'Sent to', zh: '已发送至', ja: '送信先', ko: '수신', fr: 'Envoyé à', de: 'Gesendet an',
    es: 'Enviado a', ru: 'Отправлено на', ar: 'أُرسل إلى', pt: 'Enviado para', it: 'Inviato a',
    th: 'ส่งไปที่', vi: 'Đã gửi tới', id: 'Dikirim ke', ms: 'Dihantar ke',
    tr: 'Gönderildi:', nl: 'Verzonden naar'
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
console.log('\nauth_* key 总数:', Object.keys(K).length, '× 17 语种');
