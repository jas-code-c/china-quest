// scripts/add-mytrip-keys.mjs
// 「我的行程」22 个 key × 17 语种。幂等：重复运行只覆盖值。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const T = {
  mytrip_title: {
    zh: '我的行程', en: 'My Itinerary', ja: 'マイ旅程', ko: '내 일정', fr: 'Mon itinéraire',
    de: 'Meine Reise', es: 'Mi itinerario', ru: 'Мой маршрут', ar: 'رحلتي', pt: 'Meu roteiro',
    it: 'Il mio itinerario', th: 'แผนเที่ยวของฉัน', vi: 'Lịch trình của tôi', id: 'Itinerary Saya',
    ms: 'Itinerari Saya', tr: 'Seyahat Planım', nl: 'Mijn reisplan'
  },
  mytrip_sub: {
    zh: '点选地点，安排到每一天', en: 'Tap a place, then pick a day', ja: '場所をタップして日を選ぶ',
    ko: '장소를 눌러 날짜 선택', fr: 'Touchez un lieu puis choisissez un jour', de: 'Ort antippen, dann Tag wählen',
    es: 'Toca un lugar y elige un día', ru: 'Нажмите место и выберите день', ar: 'اضغط مكانًا ثم اختر يومًا',
    pt: 'Toque num lugar e escolha um dia', it: 'Tocca un luogo e scegli un giorno', th: 'แตะสถานที่แล้วเลือกวัน',
    vi: 'Chạm một địa điểm rồi chọn ngày', id: 'Ketuk tempat lalu pilih hari', ms: 'Ketik tempat lalu pilih hari',
    tr: 'Bir yere dokun, sonra gün seç', nl: 'Tik op een plek en kies een dag'
  },
  mytrip_city: {
    zh: '城市', en: 'City', ja: '都市', ko: '도시', fr: 'Ville', de: 'Stadt', es: 'Ciudad', ru: 'Город',
    ar: 'المدينة', pt: 'Cidade', it: 'Città', th: 'เมือง', vi: 'Thành phố', id: 'Kota', ms: 'Bandar',
    tr: 'Şehir', nl: 'Stad'
  },
  mytrip_pocket: {
    zh: '待选地点', en: 'Places', ja: '候補', ko: '후보', fr: 'Lieux', de: 'Orte', es: 'Lugares',
    ru: 'Места', ar: 'الأماكن', pt: 'Lugares', it: 'Luoghi', th: 'สถานที่', vi: 'Địa điểm',
    id: 'Tempat', ms: 'Tempat', tr: 'Yerler', nl: 'Plekken'
  },
  mytrip_pocket_hint: {
    zh: '点击地点，选择加入哪一天', en: 'Tap a place to choose a day', ja: '場所をタップして日を選択',
    ko: '장소를 눌러 날짜를 고르세요', fr: 'Touchez un lieu pour choisir un jour',
    de: 'Ort antippen, um einen Tag zu wählen', es: 'Toca un lugar para elegir un día',
    ru: 'Нажмите место, чтобы выбрать день', ar: 'اضغط مكانًا لاختيار اليوم',
    pt: 'Toque num lugar para escolher um dia', it: 'Tocca un luogo per scegliere un giorno',
    th: 'แตะสถานที่เพื่อเลือกวัน', vi: 'Chạm địa điểm để chọn ngày', id: 'Ketuk tempat untuk memilih hari',
    ms: 'Ketik tempat untuk pilih hari', tr: 'Bir yere dokunup gün seçin', nl: 'Tik op een plek om een dag te kiezen'
  },
  mytrip_pocket_empty: {
    zh: '这个城市的地点都排进去了', en: 'All places are scheduled', ja: 'すべて予定済み', ko: '모두 배치됨',
    fr: 'Tout est planifié', de: 'Alle Orte verplant', es: 'Todo planificado', ru: 'Всё запланировано',
    ar: 'كل الأماكن مجدولة', pt: 'Tudo planejado', it: 'Tutto pianificato', th: 'จัดครบแล้ว',
    vi: 'Đã xếp hết', id: 'Semua sudah dijadwalkan', ms: 'Semua telah dijadualkan',
    tr: 'Tüm yerler planlandı', nl: 'Alles is ingepland'
  },
  mytrip_add_day: {
    zh: '新建一天', en: 'Add a day', ja: '日を追加', ko: '하루 추가', fr: 'Ajouter un jour',
    de: 'Tag hinzufügen', es: 'Añadir un día', ru: 'Добавить день', ar: 'إضافة يوم',
    pt: 'Adicionar um dia', it: 'Aggiungi un giorno', th: 'เพิ่มวัน', vi: 'Thêm một ngày',
    id: 'Tambah hari', ms: 'Tambah hari', tr: 'Gün ekle', nl: 'Dag toevoegen'
  },
  mytrip_new_day: {
    zh: '新的一天', en: 'New day', ja: '新しい日', ko: '새 날짜', fr: 'Nouveau jour', de: 'Neuer Tag',
    es: 'Nuevo día', ru: 'Новый день', ar: 'يوم جديد', pt: 'Novo dia', it: 'Nuovo giorno',
    th: 'วันใหม่', vi: 'Ngày mới', id: 'Hari baru', ms: 'Hari baharu', tr: 'Yeni gün', nl: 'Nieuwe dag'
  },
  mytrip_move_up: {
    zh: '上移', en: 'Move up', ja: '上へ', ko: '위로', fr: 'Monter', de: 'Nach oben', es: 'Subir',
    ru: 'Вверх', ar: 'أعلى', pt: 'Subir', it: 'Su', th: 'ขึ้น', vi: 'Lên', id: 'Naik', ms: 'Naik',
    tr: 'Yukarı', nl: 'Omhoog'
  },
  mytrip_move_down: {
    zh: '下移', en: 'Move down', ja: '下へ', ko: '아래로', fr: 'Descendre', de: 'Nach unten', es: 'Bajar',
    ru: 'Вниз', ar: 'أسفل', pt: 'Descer', it: 'Giù', th: 'ลง', vi: 'Xuống', id: 'Turun', ms: 'Turun',
    tr: 'Aşağı', nl: 'Omlaag'
  },
  mytrip_remove: {
    zh: '移除', en: 'Remove', ja: '削除', ko: '삭제', fr: 'Retirer', de: 'Entfernen', es: 'Quitar',
    ru: 'Удалить', ar: 'إزالة', pt: 'Remover', it: 'Rimuovi', th: 'ลบ', vi: 'Xoá', id: 'Hapus',
    ms: 'Buang', tr: 'Kaldır', nl: 'Verwijderen'
  },
  mytrip_remove_day: {
    zh: '删除这一天', en: 'Remove this day', ja: 'この日を削除', ko: '이 날짜 삭제', fr: 'Supprimer ce jour',
    de: 'Diesen Tag löschen', es: 'Eliminar este día', ru: 'Удалить этот день', ar: 'حذف هذا اليوم',
    pt: 'Remover este dia', it: 'Rimuovi questo giorno', th: 'ลบวันนี้', vi: 'Xoá ngày này',
    id: 'Hapus hari ini', ms: 'Buang hari ini', tr: 'Bu günü sil', nl: 'Deze dag verwijderen'
  },
  mytrip_pick_day: {
    zh: '加入', en: 'Add to', ja: '追加', ko: '추가', fr: 'Ajouter à', de: 'Hinzufügen zu', es: 'Añadir a',
    ru: 'Добавить в', ar: 'أضف إلى', pt: 'Adicionar a', it: 'Aggiungi a', th: 'เพิ่มใน', vi: 'Thêm vào',
    id: 'Tambahkan ke', ms: 'Tambah ke', tr: 'Ekle', nl: 'Toevoegen aan'
  },
  mytrip_empty_day: {
    zh: '还没有安排地点', en: 'Nothing planned yet', ja: 'まだ予定なし', ko: '아직 일정 없음',
    fr: 'Rien de prévu', de: 'Noch nichts geplant', es: 'Nada planeado', ru: 'Пока ничего не запланировано',
    ar: 'لا شيء مجدول بعد', pt: 'Nada planejado', it: 'Nulla in programma', th: 'ยังไม่มีแผน',
    vi: 'Chưa có gì', id: 'Belum ada rencana', ms: 'Belum ada rancangan', tr: 'Henüz plan yok',
    nl: 'Nog niets gepland'
  },
  mytrip_new_trip: {
    zh: '新建行程', en: 'New trip', ja: '新しい旅程', ko: '새 여행', fr: 'Nouveau voyage',
    de: 'Neue Reise', es: 'Nuevo viaje', ru: 'Новое путешествие', ar: 'رحلة جديدة', pt: 'Nova viagem',
    it: 'Nuovo viaggio', th: 'ทริปใหม่', vi: 'Chuyến mới', id: 'Perjalanan baru', ms: 'Perjalanan baharu',
    tr: 'Yeni gezi', nl: 'Nieuwe reis'
  },
  mytrip_trip: {
    zh: '行程', en: 'Trip', ja: '旅程', ko: '여행', fr: 'Voyage', de: 'Reise', es: 'Viaje', ru: 'Путешествие',
    ar: 'رحلة', pt: 'Viagem', it: 'Viaggio', th: 'ทริป', vi: 'Chuyến đi', id: 'Perjalanan', ms: 'Perjalanan',
    tr: 'Gezi', nl: 'Reis'
  },
  mytrip_save_ai: {
    zh: '存入我的行程', en: 'Save to My Itinerary', ja: 'マイ旅程に保存', ko: '내 일정에 저장',
    fr: 'Enregistrer dans mon itinéraire', de: 'In meine Reise speichern', es: 'Guardar en mi itinerario',
    ru: 'Сохранить в маршрут', ar: 'حفظ في رحلتي', pt: 'Salvar no meu roteiro', it: 'Salva nel mio itinerario',
    th: 'บันทึกในแผนของฉัน', vi: 'Lưu vào lịch trình', id: 'Simpan ke itinerary saya',
    ms: 'Simpan ke itinerari saya', tr: 'Planıma kaydet', nl: 'Opslaan in mijn reisplan'
  },
  mytrip_saved: {
    zh: '已保存！', en: 'Saved!', ja: '保存しました', ko: '저장됨', fr: 'Enregistré !', de: 'Gespeichert!',
    es: '¡Guardado!', ru: 'Сохранено!', ar: 'تم الحفظ!', pt: 'Salvo!', it: 'Salvato!', th: 'บันทึกแล้ว!',
    vi: 'Đã lưu!', id: 'Tersimpan!', ms: 'Disimpan!', tr: 'Kaydedildi!', nl: 'Opgeslagen!'
  },
  mytrip_goto: {
    zh: '去编辑', en: 'Open editor', ja: '編集へ', ko: '편집하기', fr: "Ouvrir l'éditeur", de: 'Editor öffnen',
    es: 'Abrir editor', ru: 'Открыть редактор', ar: 'فتح المحرر', pt: 'Abrir editor', it: 'Apri editor',
    th: 'เปิดแก้ไข', vi: 'Mở trình sửa', id: 'Buka editor', ms: 'Buka editor', tr: 'Düzenleyiciyi aç',
    nl: 'Editor openen'
  },
  mytrip_saving: {
    zh: '保存中…', en: 'Saving…', ja: '保存中…', ko: '저장 중…', fr: 'Enregistrement…', de: 'Speichern…',
    es: 'Guardando…', ru: 'Сохранение…', ar: 'جارٍ الحفظ…', pt: 'Salvando…', it: 'Salvataggio…',
    th: 'กำลังบันทึก…', vi: 'Đang lưu…', id: 'Menyimpan…', ms: 'Menyimpan…', tr: 'Kaydediliyor…',
    nl: 'Opslaan…'
  },
  mytrip_no_match: {
    zh: '没能从回复里识别到该城市的地点', en: "Couldn't find any places from this city in the reply",
    ja: 'この都市の場所が見つかりませんでした', ko: '이 도시의 장소를 찾지 못했습니다',
    fr: 'Aucun lieu de cette ville trouvé', de: 'Keine Orte dieser Stadt gefunden',
    es: 'No se encontraron lugares de esta ciudad', ru: 'Места этого города не найдены',
    ar: 'لم يتم العثور على أماكن لهذه المدينة', pt: 'Nenhum lugar desta cidade encontrado',
    it: 'Nessun luogo di questa città trovato', th: 'ไม่พบสถานที่ของเมืองนี้',
    vi: 'Không tìm thấy địa điểm của thành phố này', id: 'Tidak ada tempat kota ini ditemukan',
    ms: 'Tiada tempat bandar ini ditemui', tr: 'Bu şehre ait yer bulunamadı', nl: 'Geen plekken van deze stad gevonden'
  },
  mytrip_unsaved: {
    zh: '未保存', en: 'Not saved', ja: '未保存', ko: '저장 안 됨', fr: 'Non enregistré', de: 'Nicht gespeichert',
    es: 'Sin guardar', ru: 'Не сохранено', ar: 'غير محفوظ', pt: 'Não salvo', it: 'Non salvato',
    th: 'ยังไม่บันทึก', vi: 'Chưa lưu', id: 'Belum disimpan', ms: 'Belum disimpan', tr: 'Kaydedilmedi',
    nl: 'Niet opgeslagen'
  }
};

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];
const KEYS = Object.keys(T);

let report = [];
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  let n = 0;
  for (const k of KEYS) {
    const v = T[k][loc] ?? T[k].en;
    if (json[k] !== v) {
      json[k] = v;
      n++;
    }
  }
  fs.writeFileSync(file, JSON.stringify(json, null, 2) + '\n');
  report.push(`${loc}: +${n}`);
}

console.log(`[mytrip] ${KEYS.length} 个 key × ${LOCALES.length} 语种`);
console.log('  ' + report.join('  '));
