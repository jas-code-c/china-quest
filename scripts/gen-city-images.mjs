// scripts/gen-city-images.mjs
// 用 Wikimedia Commons API 为 95 个城市检索「具体地标」照片，输出 cityId → 图片直链。
// 要点：
//   1) 限速 + 非 JSON（限流）指数退避重试；
//   2) 过滤掉地图/旗帜/徽章/车站/酒店/机场等非风景；
//   3) 用「查询关键词命中数 + 构图比例」打分选最优，而不是盲取第一条。
// 产物：/tmp/city-images.json

const QUERIES = {
  tianjin: 'Tianjin Eye ferris wheel',
  chengde: 'Chengde Mountain Resort',
  shijiazhuang: 'Zhengding ancient city',
  huhehaote: 'Dazhao Temple Hohhot',
  qinhuangdao: 'Shanhaiguan Great Wall',
  shenyang: 'Shenyang Imperial Palace',
  changchun: 'Jingyuetan Changchun',
  yanji: 'Yanji city',
  haerbin: 'Saint Sophia Cathedral Harbin',
  dalian: 'Dalian Xinghai Square',
  nanjing: 'Sun Yat-sen Mausoleum Nanjing',
  suzhou: 'Humble Administrator Garden Suzhou',
  hangzhou: 'West Lake Hangzhou',
  yangzhou: 'Slender West Lake Yangzhou',
  shaoxing: 'Shaoxing ancient town',
  wuxi: 'Yuantouzhu Taihu Wuxi',
  ningbo: 'Tianyi Pavilion Ningbo',
  huangshan: 'Huangshan Yellow Mountain',
  jinan: 'Baotu Spring Jinan',
  quanzhou: 'Kaiyuan Temple Quanzhou',
  jingdezhen: 'Jingdezhen porcelain',
  xiamen: 'Gulangyu Xiamen',
  qingdao: 'Zhanqiao Pier Qingdao',
  luoyang: 'Longmen Grottoes',
  kaifeng: 'Iron Pagoda Kaifeng',
  wuhan: 'Yellow Crane Tower Wuhan',
  zhengzhou: 'Zhengzhou city skyline',
  hefei: 'Hefei city',
  shangrao: 'Sanqingshan Shangrao',
  changsha: 'Changsha Orange Isle',
  fenghuang: 'Fenghuang Ancient Town',
  zhangjiajie: 'Zhangjiajie National Forest Park',
  jiujiang: 'Lushan Mountain Jiangxi',
  guangzhou: 'Canton Tower Guangzhou',
  shenzhen: 'Shenzhen skyline',
  chaozhou: 'Guangji Bridge Chaozhou',
  hongkong: 'Victoria Harbour Hong Kong skyline',
  haikou: 'Haikou city Hainan',
  sanya: 'Yalong Bay Sanya',
  chongqing: 'Hongya Cave Chongqing',
  guiyang: 'Jiaxiu Tower Guiyang',
  kunming: 'Stone Forest Yunnan',
  dali: 'Erhai Lake Dali',
  lijiang: 'Lijiang Old Town',
  xianggelila: 'Songzanlin Monastery Shangri-La',
  jiuzhaigou: 'Jiuzhaigou valley',
  xishuangbanna: 'Xishuangbanna Dai temple',
  lasa: 'Potala Palace Lhasa',
  linzhi: 'Nyingchi Basum Lake',
  dunhuang: 'Mogao Caves Dunhuang',
  lanzhou: 'Zhongshan Bridge Lanzhou',
  xining: 'Kumbum Monastery Xining',
  yinchuan: 'Western Xia tombs Yinchuan',
  kashi: 'Id Kah Mosque Kashgar',
  yili: 'Narati grassland Ili',
  leshan: 'Leshan Giant Buddha',
  taiyuan: 'Jinci Temple',
  taian: 'Mount Tai',
  qufu: 'Temple of Confucius Qufu',
  datong: 'Yungang Grottoes',
  pingyao: 'Pingyao ancient city',
  wutaishan: 'Mount Wutai',
  yantai: 'Penglai Pavilion',
  weihai: 'Liugong Island Weihai',
  zhoushan: 'Mount Putuo',
  jiaxing: 'Wuzhen water town',
  huzhou: 'Nanxun Huzhou',
  wenzhou: 'Yandang Mountain',
  wuyishan: 'Wuyi Mountains',
  fuzhou: 'Three Lanes Seven Alleys Fuzhou',
  yichang: 'Three Gorges Dam',
  shiyan: 'Wudang Mountains',
  enshi: 'Enshi Grand Canyon',
  shennongjia: 'Shennongjia',
  beihai: 'Weizhou Island Beihai',
  yangshuo: 'Yangshuo Li River',
  zhuhai: 'Zhuhai Fisher Girl',
  foshan: 'Foshan Ancestral Temple',
  shantou: 'Shantou city',
  zhaoqing: 'Seven Star Crags Zhaoqing',
  shaoguan: 'Danxia Mountain Guangdong',
  chenzhou: 'Dongjiang Lake Chenzhou',
  hengyang: 'Mount Heng Hunan',
  yueyang: 'Yueyang Tower',
  zhangye: 'Zhangye Danxia',
  jiayuguan: 'Jiayuguan Pass',
  tianshui: 'Maijishan Grottoes',
  turpan: 'Flaming Mountains Turpan',
  altay: 'Kanas Lake Xinjiang',
  yanan: "Baota Hill Yan'an",
  shigatse: 'Tashilhunpo Monastery',
  tengchong: 'Heshun Tengchong',
  anshun: 'Huangguoshu Falls',
  kaili: 'Xijiang Miao Village',
  tongren: 'Fanjingshan'
};

const BAD = /\b(map|maps|flag|coat|seal|logo|icon|diagram|locator|montage|collage|stamp|banknote|coin|signature|crest|emblem|banner|poster|screenshot|chart|graph|plan|station|railway|metro|subway|airport|terminal|hotel|hostel|villa|resort|hospital|university|college|school|mall|supermarket|parking|construction|interior|room|lobby|menu|food|dish)\b/i;
const STOP = new Set(['the', 'and', 'of', 'city', 'china', 'national', 'park', 'mountain', 'mount', 'lake', 'old', 'town', 'ancient']);

const UA = 'travel-trace-web/1.0 (local build; contact: dev@example.com)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    const text = await res.text();
    const t = text.trim();
    if (t.startsWith('{')) return JSON.parse(t);
    // 限流/HTML 错误页 → 退避
    await sleep(6000 * (i + 1));
  }
  throw new Error('rate-limited');
}

function tokens(q) {
  return q
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
}

function pick(pages, q) {
  const words = tokens(q);
  const list = Object.values(pages || {});
  let best = null;
  let bestScore = -1e9;
  for (const p of list) {
    const ii = (p.imageinfo && p.imageinfo[0]) || {};
    const mime = String(ii.mime || '');
    const w = Number(ii.width || 0);
    const h = Number(ii.height || 0);
    const title = String(p.title || '');
    if (!/^image\/(jpeg|png)$/.test(mime)) continue;
    if (w < 1000 || h < 600) continue;
    const ratio = w / h;
    if (ratio < 1.1 || ratio > 2.6) continue;
    if (BAD.test(title)) continue;
    const low = title.toLowerCase();
    const hits = words.filter((wd) => low.includes(wd)).length;
    let score = hits * 5 - Math.abs(ratio - 1.55) * 2 - (p.index || 0) * 0.35;
    if (hits === 0) score -= 3; // 与查询完全无关的降权
    const raw = String(ii.thumburl || ii.url || '');
    if (!raw) continue;
    if (score > bestScore) {
      bestScore = score;
      best = { url: raw.split('?')[0], title, w, h, hits, score: Number(score.toFixed(2)) };
    }
  }
  return best;
}

const out = {};
const missing = [];
const entries = Object.entries(QUERIES);

for (let i = 0; i < entries.length; i++) {
  const [city, q] = entries[i];
  const api =
    'https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
    encodeURIComponent(q) +
    '&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1600&format=json';
  try {
    const j = await getJson(api);
    const hit = pick(j.query && j.query.pages, q);
    if (hit) {
      out[city] = hit;
      console.log(`[${i + 1}/${entries.length}] OK   ${city}  hits=${hit.hits}  ${hit.title}`);
    } else {
      missing.push(city);
      console.log(`[${i + 1}/${entries.length}] MISS ${city}`);
    }
  } catch (e) {
    missing.push(city);
    console.log(`[${i + 1}/${entries.length}] ERR  ${city}  ${e.message}`);
  }
  await sleep(1100);
}

const fs = await import('node:fs');
fs.writeFileSync('/tmp/city-images.json', JSON.stringify(out, null, 2), 'utf8');
console.log('\nfound=' + Object.keys(out).length + '  missing=' + missing.length);
if (missing.length) console.log('missing: ' + missing.join(', '));
