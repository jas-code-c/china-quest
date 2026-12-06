// HTTP 云函数入口：把 HTTP 请求转成 index.main(event)，返回 JSON。
// CloudBase HTTP 函数通过 scf_bootstrap 启动本文件并注入 PORT。
const http = require('http');
const { main } = require('./index.js');

const PORT = Number(process.env.PORT) || 9000;

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  let raw = '';
  try {
    for await (const chunk of req) raw += chunk;
  } catch (_) {
    /* ignore */
  }

  let payload = {};
  try {
    payload = JSON.parse(raw || '{}');
  } catch (_) {
    payload = {};
  }

  // 支持 GET /?action=percentile&score=100
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    for (const [k, v] of url.searchParams) payload[k] = v;
  } catch (_) {
    /* ignore */
  }

  try {
    const out = await main(payload);
    res.statusCode = 200;
    res.end(JSON.stringify(out));
  } catch (err) {
    console.error('[leaderboardAnon http]', err);
    res.statusCode = 500;
    res.end(JSON.stringify({ ok: false, error: 'internal error' }));
  }
});

server.listen(PORT, () => {
  console.log(`leaderboardAnon HTTP listening on ${PORT}`);
});
