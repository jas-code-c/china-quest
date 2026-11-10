// scripts/gen-city-images-wiki.mjs
// 用 api.wikimedia.org 的 Wikipedia 搜索接口，取每个城市词条的**首图**（通常是该城最具代表性的全景/地标）。
// 缩略图只允许 1280px / 1920px 两种宽度，故依次尝试。
// 产物：/tmp/city-images-wiki.json

const UA = 'travel-trace-web/1.0 (local build)';

// cityId → Wikipedia 词条标题（英文站；尽量用城市词条而非景点）
const TITLES = {
  tianjin: 'Tianjin',
  chengde: 'Chengde',
  shijiazhuang: 'Shijiazhuang',
  huhehaote: 'Hohhot',
  qinhuangdao: 'Qinhuangdao',
  shenyang: 'Shenyang',
  changchun: 'Changchun',
  yanji: 'Yanji',
  haerbin: 'Harbin',
  dalian: 'Dalian',
  nanjing: 'Nanjing',
  suzhou: 'Suzhou',
  hangzhou: 'Hangzhou',
  yangzhou: 'Yangzhou',
  shaoxing: 'Shaoxing',
  wuxi: 'Wuxi',
  ningbo: 'Ningbo',
  huangshan: 'Huangshan',
  jinan: 'Jinan',
  quanzhou: 'Quanzhou',
  jingdezhen: 'Jingdezhen',
  xiamen: 'Xiamen',
  qingdao: 'Qingdao',
  luoyang: 'Luoyang',
  kaifeng: 'Kaifeng',
  wuhan: 'Wuhan',
  zhengzhou: 'Zhengzhou',
  hefei: 'Hefei',
  shangrao: 'Shangrao',
  changsha: 'Changsha',
  fenghuang: 'Fenghuang County',
  zhangjiajie: 'Zhangjiajie',
  jiujiang: 'Jiujiang',
  guangzhou: 'Guangzhou',
  shenzhen: 'Shenzhen',
  chaozhou: 'Chaozhou',
  hongkong: 'Hong Kong',
  haikou: 'Haikou',
  sanya: 'Sanya',
  chongqing: 'Chongqing',
  guiyang: 'Guiyang',
  kunming: 'Kunming',
  dali: 'Dali City',
  lijiang: 'Lijiang',
  xianggelila: 'Shangri-La City',
  jiuzhaigou: 'Jiuzhaigou',
  xishuangbanna: 'Xishuangbanna Dai Autonomous Prefecture',
  lasa: 'Lhasa',
  linzhi: 'Nyingchi',
  dunhuang: 'Dunhuang',
  lanzhou: 'Lanzhou',
  xining: 'Xining',
  yinchuan: 'Yinchuan',
  kashi: 'Kashgar',
  yili: 'Ili Kazakh Autonomous Prefecture',
  leshan: 'Leshan',
  emeishan: 'Mount Emei',
  taian: "Tai'an",
  qufu: 'Qufu',
  datong: 'Datong',
  pingyao: 'Pingyao',
  wutaishan: 'Mount Wutai',
  yantai: 'Yantai',
  weihai: 'Weihai',
  zhoushan: 'Zhoushan',
  jiaxing: 'Jiaxing',
  huzhou: 'Huzhou',
  wenzhou: 'Wenzhou',
  wuyishan: 'Wuyishan, Fujian',
  fuzhou: 'Fuzhou',
  yichang: 'Yichang',
  shiyan: 'Shiyan',
  enshi: 'Enshi',
  shennongjia: 'Shennongjia',
  beihai: 'Beihai',
  yangshuo: 'Yangshuo County',
  zhuhai: 'Zhuhai',
  foshan: 'Foshan',
  shantou: 'Shantou',
  zhaoqing: 'Zhaoqing',
  shaoguan: 'Shaoguan',
  chenzhou: 'Chenzhou',
  hengyang: 'Hengyang',
  yueyang: 'Yueyang',
  zhangye: 'Zhangye',
  jiayuguan: 'Jiayuguan City',
  tianshui: 'Tianshui',
  turpan: 'Turpan',
  altay: 'Altay City',
  yanan: "Yan'an",
  shigatse: 'Shigatse',
  tengchong: 'Tengchong',
  anshun: 'Anshun',
  kaili: 'Kaili, Guizhou',
  tongren: 'Tongren'
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function norm(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function pick(pages, q) {
  const nq = norm(q);
  let best = null;
  let bestScore = -1e9;
  pages.forEach((p, i) => {
    if (!p.thumbnail || !p.thumbnail.url) return;
    const t = norm(p.title);
    const desc = String(p.description || '').toLowerCase();
    let s = 0;
    if (t === nq) s += 6;
    else if (t.startsWith(nq) || nq.startsWith(t)) s += 3;
    if (/china|chinese|prc/.test(desc)) s += 3;
    if (/city|province|prefecture|county|town|municipality/.test(desc)) s += 1;
    if (/airport|university|railway|station|district|company|football|film/.test(desc)) s -= 5;
    s -= i * 0.5;
    if (s > bestScore) {
      bestScore = s;
      best = p;
    }
  });
  return best;
}

async function headOk(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', headers: { 'User-Agent': UA } });
    return res.status === 200;
  } catch {
    return false;
  }
}

async function bigUrl(thumb) {
  const src = String(thumb.url || '');
  if (!src) return null;
  const abs = src.startsWith('//') ? 'https:' + src : src;
  const noQuery = abs.split('?')[0];
  // 只允许 1280 / 1920 两种缩略宽度
  for (const w of [1280, 1920]) {
    const u = noQuery.replace(/\/\d+px-/, `/${w}px-`);
    if (u === noQuery) continue;
    if (await headOk(u)) return u;
  }
  // 兜底：原图（去掉 /thumb 与 NNpx- 段）
  const parts = noQuery.split('/');
  if (parts.length > 1) {
    parts[parts.length - 1] = parts[parts.length - 1].replace(/^\d+px-/, '');
    const orig = parts
      .join('/')
      .replace('thumb.wikimedia.org/wikipedia/commons/thumb/', 'upload.wikimedia.org/wikipedia/commons/');
    if (orig !== noQuery && (await headOk(orig))) return orig;
  }
  return null;
}

const fs = await import('node:fs');
const OUT = '/tmp/city-images-wiki.json';
const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
const entries = Object.entries(TITLES).filter(([c]) => !out[c]);

console.log('targets=' + entries.length + '  already=' + Object.keys(out).length);

for (let i = 0; i < entries.length; i++) {
  const [city, title] = entries[i];
  const api =
    'https://api.wikimedia.org/core/v1/wikipedia/en/search/page?q=' +
    encodeURIComponent(title) +
    '&limit=5';

  let ok = false;
  for (let attempt = 1; attempt <= 3 && !ok; attempt++) {
    try {
      const res = await fetch(api, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const j = await res.json();
      const best = pick(j.pages || [], title);
      if (!best) throw new Error('no-thumb');
      const u = await bigUrl(best.thumbnail);
      if (!u) throw new Error('no-size');
      out[city] = { url: u, title: best.title, desc: best.description || '' };
      console.log(`[${i + 1}/${entries.length}] OK   ${city}  -> ${best.title}  | ${best.description || ''}`);
      ok = true;
    } catch (e) {
      if (attempt === 3) {
        console.log(`[${i + 1}/${entries.length}] FAIL ${city}  ${e.message}`);
      } else {
        await sleep(2500 * attempt);
      }
    }
  }
  fs.writeFileSync(OUT, JSON.stringify(out, null, 2), 'utf8');
  await sleep(900);
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 2), 'utf8');
console.log('\ntotal=' + Object.keys(out).length);
const still = Object.keys(TITLES).filter((c) => !out[c]);
if (still.length) console.log('still missing: ' + still.join(', '));

