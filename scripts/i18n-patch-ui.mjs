// 补齐 8 个「后加语种」一直缺失的 UI 文案（route_days / route_tag 与 7 条列表页文案）
import fs from 'node:fs';

const T = {
  pt: {
    days: '{n} dias',
    list: 'Lista de roteiros',
    count: '{n} roteiros',
    sec: 'Roteiros sugeridos',
    sub: 'Escolhidos pelas suas preferências, prontos para check-in',
    empty: 'Selecione uma ou mais preferências para ver os roteiros correspondentes',
    city: 'Cidade',
    day: 'Dia {n}',
  },
  it: {
    days: '{n} giorni',
    list: 'Elenco itinerari',
    count: '{n} itinerari',
    sec: 'Itinerari suggeriti',
    sub: 'Abbinati ai tuoi interessi, pronti per il check-in',
    empty: 'Seleziona uno o più interessi per vedere gli itinerari corrispondenti',
    city: 'Città',
    day: 'Giorno {n}',
  },
  th: {
    days: '{n} วัน',
    list: 'รายการเส้นทาง',
    count: '{n} เส้นทาง',
    sec: 'เส้นทางแนะนำ',
    sub: 'จับคู่ตามความสนใจของคุณ พร้อมให้เช็กอิน',
    empty: 'เลือกความสนใจอย่างน้อยหนึ่งอย่างเพื่อดูเส้นทางที่ตรงกัน',
    city: 'เมือง',
    day: 'วันที่ {n}',
  },
  vi: {
    days: '{n} ngày',
    list: 'Danh sách lộ trình',
    count: '{n} lộ trình',
    sec: 'Lộ trình gợi ý',
    sub: 'Được ghép theo sở thích của bạn, sẵn sàng check-in',
    empty: 'Chọn một hoặc nhiều sở thích để xem lộ trình phù hợp',
    city: 'Thành phố',
    day: 'Ngày {n}',
  },
  id: {
    days: '{n} hari',
    list: 'Daftar rute',
    count: '{n} rute',
    sec: 'Rute yang disarankan',
    sub: 'Dicocokkan dengan minat Anda, siap check-in',
    empty: 'Pilih satu atau beberapa minat untuk melihat rute yang cocok',
    city: 'Kota',
    day: 'Hari {n}',
  },
  ms: {
    days: '{n} hari',
    list: 'Senarai laluan',
    count: '{n} laluan',
    sec: 'Laluan dicadangkan',
    sub: 'Dipadankan dengan minat anda, sedia untuk daftar masuk',
    empty: 'Pilih satu atau lebih minat untuk melihat laluan yang sepadan',
    city: 'Bandar',
    day: 'Hari {n}',
  },
  tr: {
    days: '{n} gün',
    list: 'Rota listesi',
    count: '{n} rota',
    sec: 'Önerilen rotalar',
    sub: 'İlgi alanlarınıza göre eşleştirildi, check-in için hazır',
    empty: 'Eşleşen rotaları görmek için bir veya daha fazla ilgi alanı seçin',
    city: 'Şehir',
    day: 'Gün {n}',
  },
  nl: {
    days: '{n} dagen',
    list: 'Routelijst',
    count: '{n} routes',
    sec: 'Voorgestelde routes',
    sub: 'Afgestemd op je voorkeuren, klaar om in te checken',
    empty: 'Selecteer een of meer voorkeuren om passende routes te zien',
    city: 'Stad',
    day: 'Dag {n}',
  },
};

for (const [loc, t] of Object.entries(T)) {
  const p = `messages/${loc}.json`;
  const m = JSON.parse(fs.readFileSync(p, 'utf8'));
  m.route_days = t.days;
  m.route_tag = t.days + ' · {level}';
  m.route_list_title = t.list;
  m.route_list_count = t.count;
  m.route_section_title = t.sec;
  m.route_section_subtitle = t.sub;
  m.route_empty = t.empty;
  m.route_city = t.city;
  m.route_day = t.day;
  fs.writeFileSync(p, JSON.stringify(m, null, 2) + '\n');
  console.log(loc.padEnd(3), '✓', t.list, '|', t.day);
}
