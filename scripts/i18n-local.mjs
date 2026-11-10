// scripts/i18n-local.mjs —— 纯本地翻译流水线（不联网、不读 AI_API_KEY）
//
// 分工：翻译由 Chat 里的大模型人工完成，脚本只负责「抽原文 / 展开成 key / 写 JSON / 校验」。
//
//   node scripts/i18n-local.mjs src    --locale ja --kind short [--from 1 --to 120]
//       打印待译清单（idx|中文|英文），并写 .i18n-work/ja.short.src.json
//   node scripts/i18n-local.mjs apply  --locale ja --kind short
//       读 .i18n-work/ja.short.tr.txt（每行 `idx|译文`），校验后展开成 key → .patch.json
//   node scripts/i18n-local.mjs merge  --locale ja|all
//       把 .patch.json 合并进 messages/<locale>.json（按 en.json 的 key 顺序）
//   node scripts/i18n-local.mjs verify
//       17 语种体检：缺失 key / 空值 / 仍是英文 / 文件大小
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const mode = argv[0];
const arg = (n, d) => {
  const i = argv.indexOf('--' + n);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : d;
};

const ROOT = process.cwd();
const MSG = path.join(ROOT, 'messages');
const WORK = path.join(ROOT, '.i18n-work');
fs.mkdirSync(WORK, { recursive: true });

const LOCALES = ['en', 'zh', 'ja', 'ko', 'fr', 'de', 'es', 'ru', 'ar', 'pt', 'it', 'th', 'vi', 'id', 'ms', 'tr', 'nl'];
const read = (loc) => JSON.parse(fs.readFileSync(path.join(MSG, `${loc}.json`), 'utf8'));
const write = (loc, obj) => {
  const tmp = path.join(MSG, `${loc}.json.tmp`);
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2) + '\n');
  JSON.parse(fs.readFileSync(tmp, 'utf8'));
  fs.renameSync(tmp, path.join(MSG, `${loc}.json`));
};

const RE_SHORT = /^route_[a-z0-9]+_(city|name|desc|(attr|food|cul|shop)_\d+)$/;
const RE_DESC = /^route_[a-z0-9]+_(attr|food|cul|shop)_\d+_desc$/;

// 目标语言文字系统（仅用于自动校验，防止漏译/串语种）
const SCRIPT = {
  ja: /[\u3040-\u30ff\u4e00-\u9fff]/g,
  ko: /[\uac00-\ud7af]/g,
  ru: /[\u0400-\u04ff]/g,
  ar: /[\u0600-\u06ff]/g,
  th: /[\u0e00-\u0e7f]/g
};

const en = read('en');
const zh = read('zh');

/** 收集某语种某类别的待译 key（含「value 仍等于英文」的长释义） */
function tasks(loc, kind) {
  const cur = read(loc);
  const out = [];
  for (const k of Object.keys(en)) {
    if (kind === 'short') {
      if (!RE_SHORT.test(k)) continue;
      if (k in cur && String(cur[k]).trim() !== '') continue;
      out.push(k);
    } else {
      if (!RE_DESC.test(k)) continue;
      const v = cur[k];
      if (v && String(v).trim() !== '' && v !== en[k]) continue;
      out.push(k);
    }
  }
  return out;
}

// ── src：按「唯一英文原文」聚合，打印清单 ──────────────────────────────
if (mode === 'src') {
  const loc = arg('locale');
  const kind = arg('kind', 'short');
  const from = Number(arg('from', 1));
  const lean = argv.includes('--lean'); // 只打印英文原文（长释义批量翻译时省一半体积）
  const all = argv.includes('--all'); // 连「已译」的条目也打印（用于修复/校对）
  const to = Number(arg('to', 9999));
  // 编号基于【全部】同类型 key（不是仅未译的），这样中途合并过也不会导致编号错位。
  // need=true 表示这条「当前需要翻译」（缺失 或 仍是英文），打印时只打印 need 的条目。
  const RE = kind === 'short' ? RE_SHORT : RE_DESC;
  const cur = read(loc);
  const keys = Object.keys(en).filter((k) => RE.test(k));
  const needOf = (k) => {
    const v = cur[k];
    if (!(k in cur) || String(v).trim() === '') return true;
    if (kind === 'desc') return v === en[k];
    // 短条目：值等于英文也要算待译（否则「键存在但整条英文」会被漏掉，
    // 这正是 id/ms 有 600+ 条 POI 名一直是英文的原因）。
    // 单个词的专名（Kashgar、Wuyi）同形是正常的，跳过；多词短语必须译。
    if (v !== en[k]) return false;
    const words = String(en[k]).trim().split(/\s+/);
    return words.length > 1;
  };
  const map = new Map(); // en -> {en, zh, keys[], need}
  for (const k of keys) {
    const src = en[k];
    if (!map.has(src)) map.set(src, { en: src, zh: zh[k] || '', keys: [], need: false });
    const e = map.get(src);
    e.keys.push(k);
    if (needOf(k)) e.need = true;
  }
  const list = [...map.values()].map((v, i) => ({ i: i + 1, ...v }));
  fs.writeFileSync(
    path.join(WORK, `${loc}.${kind}.src.json`),
    JSON.stringify(list, null, 1)
  );
  const needList = all ? list : list.filter((x) => x.need);
  console.log(
    `# ${loc}/${kind}: ${keys.length} 个 key → ${list.length} 条唯一原文，其中待译 ${needList.length} 条（本段 ${from}..${to}）`
  );
  for (const it of needList.filter((x) => x.i >= from && x.i <= to)) {
    console.log(lean ? `${it.i}|${it.en}` : `${it.i}|${it.zh}|${it.en}`);
  }
  process.exit(0);
}

// ── apply：读人工译文，校验并展开 ──────────────────────────────────────
if (mode === 'apply') {
  const loc = arg('locale');
  const kind = arg('kind', 'short');
  const src = JSON.parse(fs.readFileSync(path.join(WORK, `${loc}.${kind}.src.json`), 'utf8'));
  // src 里是【全部】同类型 key 的编号快照，编号稳定；tr 文件只需给出要写的子集。
  const trFile = path.join(WORK, `${loc}.${kind}.tr.txt`);
  if (!fs.existsSync(trFile)) {
    console.error('缺译文文件', trFile);
    process.exit(1);
  }
  const lines = fs.readFileSync(trFile, 'utf8').split('\n').filter((l) => l.trim());
  const byIdx = new Map();
  for (const line of lines) {
    const i = line.indexOf('|');
    if (i < 0) continue;
    const idx = Number(line.slice(0, i).trim());
    const text = line.slice(i + 1).trim();
    if (!Number.isFinite(idx) || !text) continue;
    byIdx.set(idx, text);
  }

  const script = SCRIPT[loc];
  const bad = [];
  const patch = {};
  let sameAsEn = 0;
  let keysTouched = 0;
  for (const it of src) {
    const t = byIdx.get(it.i);
    if (!t) {
      if (it.need) bad.push([it.i, 'no-translation', it.en.slice(0, 40)]);
      continue;
    }
    const errs = [];
    if (t.includes('\n')) errs.push('multiline');
    // 专有名词（Leshan / Qufu / Wuzhen）在拉丁语系里本来就与英文同形，短条目不作失败处理，
    // 只统计条数供人工过目；长释义整句与英文相同才是真的漏译。
    if (t === it.en) {
      if (kind === 'desc') errs.push('same-as-en');
      else sameAsEn += 1;
    }
    if (kind === 'desc') {
      const r = t.length / it.en.length;
      if (r < 0.4 || r > 2.0) errs.push('length ' + r.toFixed(2));
    }
    if (script) {
      const hit = (t.match(script) || []).length;
      const dens = hit / t.replace(/\s/g, '').length;
      if (dens < 0.35) errs.push('script ' + dens.toFixed(2));
    }
    if (/^[{[]/.test(t)) errs.push('json');
    if (errs.length) {
      bad.push([it.i, errs.join(','), t.slice(0, 40)]);
      continue;
    }
    for (const k of it.keys) {
      patch[k] = t;
      keysTouched++;
    }
  }
  fs.writeFileSync(path.join(WORK, `${loc}.${kind}.patch.json`), JSON.stringify(patch, null, 1));
  console.log(`# ${loc}/${kind}: 写入 patch ${Object.keys(patch).length} key（覆盖 ${keysTouched}）` + (sameAsEn ? `，其中 ${sameAsEn} 条为专有名词同形` : ''));
  if (bad.length) {
    console.log(`! 未通过 ${bad.length} 条：`);
    for (const b of bad.slice(0, 40)) console.log('  ', b.join(' | '));
  }
  process.exit(0);
}

// ── merge：patch → messages ────────────────────────────────────────────
if (mode === 'merge') {
  const only = arg('locale', 'all');
  const patchFiles = fs
    .readdirSync(WORK)
    .filter((f) => f.endsWith('.patch.json'))
    .filter((f) => only === 'all' || f.startsWith(only + '.'));
  const order = Object.keys(en);
  let total = 0;
  for (const f of patchFiles) {
    const loc = f.split('.')[0];
    const patch = JSON.parse(fs.readFileSync(path.join(WORK, f), 'utf8'));
    const cur = read(loc);
    const out = {};
    let n = 0;
    for (const k of order) {
      const v = k in patch ? patch[k] : cur[k];
      if (v === undefined) continue;
      out[k] = v;
      if (k in patch) n++;
    }
    write(loc, out);
    total += n;
    console.log(`${loc.padEnd(3)} 合并 ${String(n).padStart(4)} 条 → ${f}`);
  }
  console.log('合计', total);
  process.exit(0);
}

// ── verify：17 语种体检 ────────────────────────────────────────────────
if (mode === 'verify') {
  const order = Object.keys(en);
  const rows = [];
  for (const loc of LOCALES) {
    const m = read(loc);
    const missing = order.filter((k) => !(k in m));
    const empty = order.filter((k) => k in m && String(m[k]).trim() === '');
    const sameEn = order.filter((k) => k in m && m[k] === en[k] && en[k] !== zh[k] && String(en[k]).trim());
    const bytes = fs.statSync(path.join(MSG, `${loc}.json`)).size;
    rows.push({
      loc,
      keys: Object.keys(m).length,
      缺失: missing.length,
      空值: empty.length,
      与英文相同: sameEn.length,
      KB: +(bytes / 1024).toFixed(1)
    });
    if (missing.length) console.log(`! ${loc} 缺: ${missing.slice(0, 6).join(',')}`);
  }
  console.table(rows);
  const bad = rows.filter((r) => r.缺失 || (r.空值 > (r.loc === 'en' ? 1 : 1)));
  console.log(bad.length ? '仍有缺口' : '✓ 17 语种 key 完全对齐，无空值（app_name_local 的空值是设计如此）');
  process.exit(0);
}

console.log('用法: node scripts/i18n-local.mjs src|apply|merge|verify --locale xx --kind short|desc');
