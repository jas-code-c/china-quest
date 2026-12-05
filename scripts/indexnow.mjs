#!/usr/bin/env node
// scripts/indexnow.mjs —— 向 Bing IndexNow 提交 URL
//
// 用法：
//   node scripts/indexnow.mjs
//   node scripts/indexnow.mjs https://www.joinchinaquest.com/en/route/bj
//   node scripts/indexnow.mjs <url1> <url2> ...
//   node scripts/indexnow.mjs --dry-run <url...>   # 只打印，不发请求
//
// 不传 URL 时默认提交 /en 和 /zh。
// IndexNow 单次最多 10,000 条；超过会自动分批。

const HOST = 'www.joinchinaquest.com';
const ORIGIN = `https://${HOST}`;
const KEY = '8488958858594fb29252fb674499f768';
const KEY_LOCATION = `${ORIGIN}/${KEY}.txt`;
const ENDPOINT = 'https://api.indexnow.org/indexnow';
const MAX_URLS_PER_REQUEST = 10_000;
const DEFAULT_URLS = [`${ORIGIN}/en`, `${ORIGIN}/zh`];

const STATUS_HINT = {
  200: 'OK',
  202: 'Accepted',
  400: 'Bad request',
  403: 'Key verification failed',
  422: 'Invalid URL(s)',
  429: 'Too many requests'
};

function usage() {
  console.log(`Usage:
  node scripts/indexnow.mjs [--dry-run] [url...]

  No URL  -> submit ${DEFAULT_URLS.join(' and ')}
  URLs    -> submit exactly those URLs

Options:
  --dry-run   Print the request body without calling IndexNow
  -h, --help  Show this help

Examples:
  node scripts/indexnow.mjs
  node scripts/indexnow.mjs https://${HOST}/en/route/bj`);
}

function parseArgs(argv) {
  const options = { dryRun: false, help: false, urls: [] };
  for (const arg of argv) {
    if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '-h' || arg === '--help') options.help = true;
    else if (arg.startsWith('-')) throw new Error(`Unknown option: ${arg}`);
    else options.urls.push(arg);
  }
  return options;
}

function normalizeUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`Invalid URL: ${raw}`);
  }
  if (url.protocol !== 'https:') {
    throw new Error(`Only https URLs are allowed: ${raw}`);
  }
  if (url.hostname !== HOST) {
    throw new Error(`Refusing to submit non-${HOST} URL: ${raw}`);
  }
  url.hash = '';
  return url.toString();
}

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

async function submit(urlList) {
  const body = {
    host: HOST,
    key: KEY,
    keyLocation: KEY_LOCATION,
    urlList
  };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body)
  });
  const text = await res.text().catch(() => '');
  return { status: res.status, ok: res.ok, text };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    usage();
    return;
  }

  const rawUrls = options.urls.length ? options.urls : DEFAULT_URLS;
  const urlList = [...new Set(rawUrls.map(normalizeUrl))];
  const batches = chunk(urlList, MAX_URLS_PER_REQUEST);

  console.log(`IndexNow host: ${HOST}`);
  console.log(`IndexNow keyLocation: ${KEY_LOCATION}`);
  console.log(`URL list (${urlList.length}):`);
  for (const url of urlList) console.log(`  - ${url}`);

  if (options.dryRun) {
    console.log('\nDry run body:');
    console.log(
      JSON.stringify(
        { host: HOST, key: KEY, keyLocation: KEY_LOCATION, urlList },
        null,
        2
      )
    );
    return;
  }

  for (const [index, batch] of batches.entries()) {
    const result = await submit(batch);
    const hint = STATUS_HINT[result.status] || (result.ok ? 'Success' : 'Failed');
    console.log(
      `\nHTTP Status: ${result.status} (${hint}) — batch ${index + 1}/${batches.length}, ${batch.length} URL(s)`
    );
    if (result.text) console.log(`Response: ${result.text.slice(0, 500)}`);

    if (!result.ok) {
      if (result.status === 403) {
        console.error('✗ Key 验证失败：请确认 keyLocation 可公开访问且内容完全一致。');
      } else if (result.status === 429) {
        console.error('✗ 请求过于频繁：请稍后再试。');
      }
      process.exitCode = 1;
      return;
    }
  }

  console.log(`\n✓ IndexNow accepted ${urlList.length} URL(s).`);
}

main().catch((error) => {
  console.error(`✗ IndexNow failed: ${error.message}`);
  process.exitCode = 1;
});
