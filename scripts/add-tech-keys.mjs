// scripts/add-tech-keys.mjs
// 为「科技体验 tech」类目补齐 17 语种文案：
//   type_tech            详情页分组标题「科技体验」
//   pref_tech            首页主偏好筛选「科技」
//   sub_robot / sub_drone / sub_autodrive / sub_highspeed   细分标签
//   深圳 3 条 + 上海 1 条 tech 条目名
// 幂等：已存在则覆盖为最新译文，不重复新增。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];

const K = {
  type_tech: {
    en: 'Tech Experiences', zh: '科技体验', ja: 'テック体験', ko: '테크 체험',
    fr: 'Expériences tech', de: 'Tech-Erlebnisse', es: 'Experiencias tech',
    ru: 'Технологии', ar: 'تجارب تقنية', pt: 'Experiências tech', it: 'Esperienze tech',
    th: 'ประสบการณ์เทคโนโลยี', vi: 'Trải nghiệm công nghệ', id: 'Pengalaman teknologi',
    ms: 'Pengalaman teknologi', tr: 'Teknoloji deneyimleri', nl: 'Technologie-ervaringen'
  },
  pref_tech: {
    en: 'Tech', zh: '科技', ja: 'テック', ko: '테크',
    fr: 'Tech', de: 'Tech', es: 'Tech',
    ru: 'Технологии', ar: 'تقنية', pt: 'Tech', it: 'Tech',
    th: 'เทคโนโลยี', vi: 'Công nghệ', id: 'Teknologi',
    ms: 'Teknologi', tr: 'Teknoloji', nl: 'Technologie'
  },
  sub_robot: {
    en: 'Robots', zh: '机器人服务', ja: 'ロボット', ko: '로봇',
    fr: 'Robots', de: 'Roboter', es: 'Robots',
    ru: 'Роботы', ar: 'الروبوتات', pt: 'Robôs', it: 'Robot',
    th: 'หุ่นยนต์', vi: 'Robot', id: 'Robot',
    ms: 'Robot', tr: 'Robotlar', nl: 'Robots'
  },
  sub_drone: {
    en: 'Drone delivery', zh: '无人机配送', ja: 'ドローン配送', ko: '드론 배송',
    fr: 'Livraison par drone', de: 'Drohnenlieferung', es: 'Entrega con drones',
    ru: 'Доставка дронами', ar: 'التوصيل بالطائرات المسيّرة', pt: 'Entrega por drone',
    it: 'Consegna con droni', th: 'ส่งของด้วยโดรน', vi: 'Giao hàng bằng drone',
    id: 'Pengiriman drone', ms: 'Penghantaran dron', tr: 'Drone teslimatı', nl: 'Dronedelivery'
  },
  sub_autodrive: {
    en: 'Robotaxi', zh: '无人驾驶', ja: '自動運転', ko: '자율주행',
    fr: 'Voiture autonome', de: 'Autonomes Fahren', es: 'Conducción autónoma',
    ru: 'Беспилотное такси', ar: 'سيارات ذاتية القيادة', pt: 'Carro autônomo',
    it: 'Auto a guida autonoma', th: 'รถไร้คนขับ', vi: 'Xe tự lái',
    id: 'Mobil tanpa pengemudi', ms: 'Kereta tanpa pemandu', tr: 'Sürücüsüz araç', nl: 'Zelfrijdende auto'
  },
  sub_highspeed: {
    en: 'High-speed rail', zh: '高铁磁悬浮', ja: '高速鉄道', ko: '고속철도',
    fr: 'Grande vitesse', de: 'Hochgeschwindigkeitszug', es: 'Alta velocidad',
    ru: 'Высокоскоростные поезда', ar: 'القطارات فائقة السرعة', pt: 'Trem de alta velocidade',
    it: 'Alta velocità', th: 'รถไฟความเร็วสูง', vi: 'Tàu cao tốc',
    id: 'Kereta cepat', ms: 'Keretapi laju', tr: 'Yüksek hızlı tren', nl: 'Hogesnelheidstrein'
  },
  // 深圳 3 条科技体验
  route_shenzhen_tech_1: {
    en: 'Robotaxi Ride', zh: '无人驾驶出租车', ja: 'ロボタクシー', ko: '로보택시',
    fr: 'Trajet en robotaxi', de: 'Robotaxi-Fahrt', es: 'Paseo en robotaxi',
    ru: 'Поездка на роботакси', ar: 'جولة بروبوتاكسي', pt: 'Passeio de robotáxi',
    it: 'Giro in robotaxi', th: 'นั่งรถแท็กซี่ไร้คนขับ', vi: 'Đi taxi tự lái',
    id: 'Naik robotaxi', ms: 'Naik robotaksi', tr: 'Robotaksi yolculuğu', nl: 'Ritje in een robotaxi'
  },
  route_shenzhen_tech_2: {
    en: 'Drone Food Delivery', zh: '无人机外卖配送', ja: 'ドローン宅配', ko: '드론 배달',
    fr: 'Livraison de repas par drone', de: 'Essenslieferung per Drohne', es: 'Entrega de comida con dron',
    ru: 'Доставка еды дроном', ar: 'توصيل الطعام بالطائرة المسيّرة', pt: 'Entrega de comida por drone',
    it: 'Consegna di cibo con drone', th: 'ส่งอาหารด้วยโดรน', vi: 'Giao đồ ăn bằng drone',
    id: 'Antar makanan dengan drone', ms: 'Hantar makanan dengan dron', tr: 'Drone ile yemek teslimatı', nl: 'Maaltijdbezorging per drone'
  },
  route_shenzhen_tech_3: {
    en: 'Robot Service Hotel', zh: '机器人服务酒店', ja: 'ロボットホテル', ko: '로봇 호텔',
    fr: 'Hôtel avec robots', de: 'Roboter-Hotel', es: 'Hotel con robots',
    ru: 'Отель с роботами', ar: 'فندق خدمة الروبوتات', pt: 'Hotel com robôs',
    it: 'Hotel con robot', th: 'โรงแรมบริการหุ่นยนต์', vi: 'Khách sạn phục vụ bằng robot',
    id: 'Hotel layanan robot', ms: 'Hotel perkhidmatan robot', tr: 'Robot hizmetli otel', nl: 'Hotel met robots'
  },
  // 上海磁悬浮
  route_shanghai_tech_1: {
    en: 'Maglev Train Ride', zh: '磁悬浮列车', ja: 'リニアモーターカー', ko: '자기부상열차',
    fr: 'Trajet en maglev', de: 'Magnetschwebebahn-Fahrt', es: 'Paseo en tren maglev',
    ru: 'Поездка на маглеве', ar: 'جولة بالقطار المغناطيسي', pt: 'Passeio de maglev',
    it: 'Giro in maglev', th: 'นั่งรถไฟแม็กเลฟ', vi: 'Đi tàu đệm từ',
    id: 'Naik kereta maglev', ms: 'Naik keretapi maglev', tr: 'Maglev treni yolculuğu', nl: 'Ritje in de maglev'
  }
};

let report = [];
for (const loc of LOCALES) {
  const file = path.join(ROOT, 'messages', `${loc}.json`);
  const obj = JSON.parse(fs.readFileSync(file, 'utf8'));
  let added = 0;
  let updated = 0;
  for (const [key, map] of Object.entries(K)) {
    const val = map[loc];
    if (val === undefined) throw new Error(`缺少 ${key} 的 ${loc} 译文`);
    if (obj[key] === undefined) added++;
    else if (obj[key] !== val) updated++;
    obj[key] = val;
  }
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  report.push({ loc, added, updated, total: Object.keys(obj).length });
}

console.log('语种  新增  覆盖  总key数');
for (const r of report) {
  console.log(r.loc.padEnd(5) + String(r.added).padStart(5) + String(r.updated).padStart(6) + String(r.total).padStart(9));
}
console.log('\n新增 key 总数:', Object.keys(K).length);
