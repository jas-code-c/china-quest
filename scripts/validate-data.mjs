#!/usr/bin/env node
// scripts/validate-data.mjs —— 上线前数据 / 链接全量校验
//
// 校验：
//   1. 100 条路线的全部 POI 字段完整性（id / enName / zhName / type / 城市坐标）
//   2. Wikipedia + 百度百科搜索链接并发探活（10s 超时，并发 10）
//   3. lib/affiliates.ts 的真实拼链逻辑（Klook / Trip.com / hotel / Welcome）
//   4. 城市坐标是否落在中国合理范围
//
// 用法：
//   node scripts/validate-data.mjs                  # 全量在线校验
//   node scripts/validate-data.mjs --offline        # 跳过网络请求
//   node scripts/validate-data.mjs --limit=50       # 只抽查前 50 个 POI（调试）
//
// 报告：validation-report.json

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

const routes = require(join(ROOT, 'data/routes.js'));
const cities = require(join(ROOT, 'data/cities.js'));
const i18n = require(join(ROOT, 'utils/i18n.js'));

const argv = process.argv.slice(2);
const OFFLINE = argv.includes('--offline');
const LIMIT = Number((argv.find((a) => a.startsWith('--limit=')) || '').split('=')[1] || 0) || 0;
const CONCURRENCY = 10;
const TIMEOUT_MS = 10_000;
const LAT_RANGE = [18, 54];
const LNG_RANGE = [73, 135];
const ALLOWED_TYPES = new Set(['attractions', 'food', 'culture', 'shopping', 'tech', 'coffee']);

const fieldErrors = [];
const coordinateErrors = [];
const deadLinks = [];
const linkErrors = [];
const affiliateChecks = [];
const statusCounts = {};

function addFieldError(item, field, message) {
  fieldErrors.push({
    id: item.id || null,
    key: item.key || null,
    routeId: item.routeId || null,
    field,
    message
  });
}

function inRange(value, [min, max]) {
  return Number.isFinite(value) && value >= min && value <= max;
}

function buildPoiList() {
  const allRoutes = routes.getAllRoutes('en');
  const byId = new Map(allRoutes.map((r) => [r.id, r]));
  const index = routes.getItemIndex();
  const list = [];

  for (const [key, meta] of Object.entries(index)) {
    const route = byId.get(meta.routeId);
    // getItemIndex 还包含已下线的 route_2~route_6 老数据；只校验线上 100 城
    if (!route) continue;
    const cityId = route.cityId || '';
    const coord = cityId ? cities.coordOfCity(cityId) : null;
    const enName = i18n.t('en', key);
    const zhName = i18n.t('zh', key);
    list.push({
      id: meta.key || key,
      key,
      routeId: meta.routeId || null,
      cityId,
      city: route?.city || '',
      type: meta.type || null,
      enName: enName && enName !== key ? enName : '',
      zhName: zhName && zhName !== key ? zhName : '',
      lat: coord ? coord[0] : null,
      lng: coord ? coord[1] : null
    });
  }
  return { list, routeCount: allRoutes.length, cityCount: cities.CITIES.length };
}

async function fetchStatus(url, method = 'HEAD') {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method,
      redirect: 'follow',
      signal: controller.signal,
      headers: {
        'user-agent':
          'Mozilla/5.0 (compatible; ChinaQuestDataValidator/1.0; +https://joinchinaquest.com)'
      }
    });
    return { status: res.status, finalUrl: res.url };
  } catch (error) {
    return { status: 0, error: error?.name === 'AbortError' ? 'TIMEOUT' : String(error?.message || error) };
  } finally {
    clearTimeout(timer);
  }
}

/** HEAD 有时会被反爬/重定向链误判成 404；遇到 404 再 GET 复核一次 */
async function checkLink(url) {
  const head = await fetchStatus(url, 'HEAD');
  if (head.status === 404 || head.status === 410) {
    const get = await fetchStatus(url, 'GET');
    if (get.status) return { ...get, method: 'GET' };
  }
  return { ...head, method: 'HEAD' };
}

async function runPool(tasks, worker, concurrency = CONCURRENCY) {
  let cursor = 0;
  const runners = Array.from({ length: Math.min(concurrency, tasks.length) }, async () => {
    while (cursor < tasks.length) {
      const index = cursor++;
      await worker(tasks[index], index);
    }
  });
  await Promise.all(runners);
}

function wikiUrl(name) {
  return 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(name);
}

function baikeUrl(name) {
  return 'https://baike.baidu.com/search/word?word=' + encodeURIComponent(name);
}

async function loadAffiliates() {
  const file = join(ROOT, 'lib/affiliates.ts');
  const source = readFileSync(file, 'utf8');
  const js = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true
    }
  }).outputText;
  const mod = { exports: {} };
  const localRequire = createRequire(file);
  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', js);
  fn(mod.exports, localRequire, mod, file, join(ROOT, 'lib'));
  return mod.exports;
}

function decodeKlookTarget(url) {
  try {
    const outer = new URL(url);
    const target = outer.searchParams.get('u');
    return target ? new URL(target) : null;
  } catch {
    return null;
  }
}

async function validateAffiliates() {
  const aff = await loadAffiliates();
  const cases = [
    { name: 'Klook generic Hotpot', kind: 'klook', url: aff.getKlookUrl('Hotpot') },
    { name: 'Klook POI Tiananmen Square', kind: 'klook', url: aff.getKlookUrl('Tiananmen Square') },
    { name: 'Trip.com flight Beijing', kind: 'flight', url: aff.getFlightUrl('Beijing') },
    { name: 'Trip.com flight Chengdu', kind: 'flight', url: aff.getFlightUrl('Chengdu') },
    { name: 'Trip.com flight Xi\'an', kind: 'flight', url: aff.getFlightUrl("Xi'an") },
    { name: 'Trip.com train Beijing', kind: 'train', url: aff.getTrainUrl('Beijing') },
    { name: 'Trip.com hotel Beijing', kind: 'hotel', url: aff.getHotelUrl('Beijing') },
    { name: 'Welcome Pickups Beijing', kind: 'welcome', url: aff.getWelcomePickupsUrl('Beijing') }
  ];

  for (const test of cases) {
    const record = { ...test, validShape: false, status: null, ok: false, note: '' };
    try {
      const u = new URL(test.url);
      if (test.kind === 'klook') {
        const target = decodeKlookTarget(test.url);
        record.validShape =
          u.hostname === 'tp.media' &&
          Boolean(target) &&
          target.hostname === 'www.klook.com' &&
          target.pathname.includes('/search/result');
        record.note = target ? `decoded target: ${target.pathname}${target.search}` : 'missing u= target';
      } else if (test.kind === 'flight') {
        record.validShape =
          u.hostname === 'www.trip.com' &&
          (u.pathname.startsWith('/flights/to-') || u.pathname === '/flights/showfarefirst');
        record.note = `path=${u.pathname}`;
      } else if (test.kind === 'train') {
        record.validShape =
          u.hostname === 'www.trip.com' &&
          u.pathname === '/trains/china/list' &&
          u.searchParams.get('arrivalStation') === 'Beijing';
        record.note = `arrival=${u.searchParams.get('arrivalStation') || ''}`;
      } else if (test.kind === 'hotel') {
        record.validShape =
          u.hostname === 'www.trip.com' && u.pathname === '/hotels/list' && u.searchParams.get('city') === '1';
        record.note = `cityId=${u.searchParams.get('city') || ''} | allianceid=${u.searchParams.get('allianceid') ? 'set' : 'missing'}`;
      } else if (test.kind === 'welcome') {
        const target = decodeKlookTarget(test.url);
        record.validShape = u.hostname === 'tp.media' && target?.hostname === 'www.welcomepickups.com';
        record.note = target ? `decoded target: ${target.pathname}${target.search}` : 'missing u= target';
      }

      if (!OFFLINE) {
        const result = await fetchStatus(test.url);
        record.status = result.status;
        record.ok = result.status > 0 && result.status < 400;
        if (!record.ok) {
          record.note += ` | HTTP ${result.status}${result.error ? ` (${result.error})` : ''}`;
        }
      } else {
        record.ok = record.validShape;
      }
    } catch (error) {
      record.note = String(error?.message || error);
    }
    affiliateChecks.push(record);
  }
}

async function main() {
  console.log('China Quest data validation');
  console.log(`Mode: ${OFFLINE ? 'offline' : 'online'} | concurrency ${CONCURRENCY} | timeout ${TIMEOUT_MS}ms`);

  const { list: pois, routeCount, cityCount } = buildPoiList();
  const sample = LIMIT ? pois.slice(0, LIMIT) : pois;

  // A + D：字段与坐标
  for (const poi of pois) {
    for (const field of ['id', 'enName', 'zhName', 'type']) {
      const value = poi[field];
      if (value === undefined || value === null || String(value).trim() === '') {
        addFieldError(poi, field, `Missing ${field}`);
      }
    }
    if (!ALLOWED_TYPES.has(poi.type)) {
      addFieldError(poi, 'type', `Unknown type: ${poi.type}`);
    }
    if (poi.lat === null || poi.lng === null) {
      addFieldError(poi, 'lat/lng', `No city coordinate for cityId=${poi.cityId || '(empty)'}`);
    } else if (!inRange(poi.lat, LAT_RANGE) || !inRange(poi.lng, LNG_RANGE)) {
      coordinateErrors.push({
        id: poi.id,
        cityId: poi.cityId,
        city: poi.city,
        lat: poi.lat,
        lng: poi.lng,
        message: `Out of China range: lat ${LAT_RANGE.join('~')}, lng ${LNG_RANGE.join('~')}`
      });
    }
  }

  // 城市坐标单独再扫一遍（防止没有 POI 引用到的城市漏检）
  for (const city of cities.CITIES) {
    if (!inRange(city.lat, LAT_RANGE) || !inRange(city.lng, LNG_RANGE)) {
      coordinateErrors.push({
        id: city.cityId,
        cityId: city.cityId,
        city: '',
        lat: city.lat,
        lng: city.lng,
        message: 'City coordinate out of China range'
      });
    }
  }

  console.log(`Routes: ${routeCount} | Cities: ${cityCount} | Unique POIs: ${pois.length}`);
  console.log(`Field issues: ${fieldErrors.length} | Coordinate issues: ${coordinateErrors.length}`);

  // B：百科链接
  if (!OFFLINE) {
    const links = [];
    for (const poi of sample) {
      if (poi.enName) links.push({ poi, kind: 'wikipedia', url: wikiUrl(poi.enName) });
      if (poi.zhName) links.push({ poi, kind: 'baidu', url: baikeUrl(poi.zhName) });
    }
    console.log(`Checking ${links.length} encyclopedia links...`);

    let done = 0;
    await runPool(links, async (link) => {
      const result = await checkLink(link.url);
      statusCounts[result.status] = (statusCounts[result.status] || 0) + 1;
      if (result.status === 404 || result.status === 410) {
        deadLinks.push({
          id: link.poi.id,
          name: link.kind === 'wikipedia' ? link.poi.enName : link.poi.zhName,
          kind: link.kind,
          url: link.url,
          status: result.status
        });
        console.log(`404 ${link.kind}: ${link.poi.id} — ${link.url}`);
      } else if (result.status === 0) {
        linkErrors.push({
          id: link.poi.id,
          kind: link.kind,
          url: link.url,
          error: result.error
        });
      }
      done += 1;
      if (done % 100 === 0 || done === links.length) {
        console.log(`  ${done}/${links.length} links checked`);
      }
    });
  } else {
    console.log('Skipping encyclopedia link checks (--offline).');
  }

  // C：联盟链接
  await validateAffiliates();
  const affiliateFailures = affiliateChecks.filter((x) => !x.validShape || (x.status !== null && x.status >= 400 && x.status !== 403));
  console.log(`Affiliate checks: ${affiliateChecks.length} | failures: ${affiliateFailures.length}`);

  const report = {
    generatedAt: new Date().toISOString(),
    mode: OFFLINE ? 'offline' : 'online',
    summary: {
      routes: routeCount,
      cities: cityCount,
      uniquePois: pois.length,
      checkedPois: sample.length,
      fieldIssues: fieldErrors.length,
      coordinateIssues: coordinateErrors.length,
      deadLinks: deadLinks.length,
      linkErrors: linkErrors.length,
      affiliateChecks: affiliateChecks.length,
      affiliateFailures: affiliateFailures.length,
      statusCounts
    },
    fieldErrors,
    coordinateErrors,
    deadLinks,
    linkErrors,
    affiliateChecks
  };

  writeFileSync(join(ROOT, 'validation-report.json'), JSON.stringify(report, null, 2) + '\n');

  console.log('\n── Summary ─────────────────────────');
  console.log(`POIs checked:        ${sample.length}/${pois.length}`);
  console.log(`Field issues:        ${fieldErrors.length}`);
  console.log(`Coordinate issues:   ${coordinateErrors.length}`);
  console.log(`Dead links (404):    ${deadLinks.length}`);
  console.log(`Link errors:         ${linkErrors.length}`);
  console.log(`Affiliate failures:  ${affiliateFailures.length}`);
  console.log('Report:              validation-report.json');

  if (fieldErrors.length || coordinateErrors.length || deadLinks.length || affiliateFailures.length) {
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('Validation crashed:', error);
  process.exitCode = 2;
});
