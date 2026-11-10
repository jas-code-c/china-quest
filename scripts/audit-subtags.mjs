// scripts/audit-subtags.mjs
// 二级标签（tags.sub）地理常识校验 —— 可重复执行，违规时退出码 1
//
// 用途：新增/修改城市数据后跑一次，防止「阿勒泰有雨林」这类张冠李戴再次出现。
//   node scripts/audit-subtags.mjs        打印报告
//   npm run audit:tags                    同上（CI / 提交前检查）
//
// 规则来源：真实气候带、地貌类型、是否临海。白名单是"城市级"的，
// 比省份级更精确（同一省内陆城市也不该有海岸）。

import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const routes = require(path.join(ROOT, 'data/routes.js'));
const zh = require(path.join(ROOT, 'messages/zh.json'));

// ── 城市级白名单 ──
// 雨林：热带/热带边缘湿润区，且确有雨林景观
const RAINFOREST_OK = ['sanya', 'haikou', 'xishuangbanna', 'linzhi'];

// 海滨：必须真正临海（含海岛）
const COAST_OK = [
  'qinhuangdao', 'dalian', 'yantai', 'weihai', 'qingdao', 'lianyungang',
  'shanghai', 'ningbo', 'zhoushan', 'wenzhou', 'xiamen', 'quanzhou', 'fuzhou',
  'shantou', 'shenzhen', 'zhuhai', 'guangzhou', 'hongkong', 'macao',
  'beihai', 'haikou', 'sanya', 'tianjin'
];

// 喀斯特：西南喀斯特区 + 华中/华南喀斯特带
const KARST_PROV = ['guangxi', 'guizhou', 'yunnan', 'sichuan', 'chongqing', 'hubei', 'hunan', 'guangdong'];
// 但以下城市的地貌主体不是喀斯特（如丹霞、砂岩峰林）
const KARST_DENY_CITY = ['zhangjiajie', 'wuyishan', 'shaoguan', 'zhangye'];

// 沙漠：仅西北干旱区 + 内蒙古西部
const DESERT_PROV = ['xinjiang', 'gansu', 'ningxia', 'qinghai', 'neimenggu'];

// 雪山：青藏高原 + 云贵川高山 + 西北天山/昆仑/祁连
const SNOW_PROV = ['xizang', 'yunnan', 'sichuan', 'qinghai', 'xinjiang', 'gansu'];

// ── 执行 ──
const all = routes.getAllRoutes('zh', []);
const issues = [];

for (const r of all) {
  const name = zh[r.cityKey] || r.id;
  const subs = r.subTags || [];
  const where = `${name}(${r.province}/${r.region})`;

  if (subs.includes('rainforest') && !RAINFOREST_OK.includes(r.id))
    issues.push(`${where} → rainforest：非热带雨林气候区`);
  if (subs.includes('coast') && !COAST_OK.includes(r.id))
    issues.push(`${where} → coast：不临海`);
  if (subs.includes('karst') && (!KARST_PROV.includes(r.province) || KARST_DENY_CITY.includes(r.id)))
    issues.push(`${where} → karst：非喀斯特地貌区`);
  if (subs.includes('desert') && !DESERT_PROV.includes(r.province))
    issues.push(`${where} → desert：非干旱沙漠区`);
  if (subs.includes('snow') && !SNOW_PROV.includes(r.province))
    issues.push(`${where} → snow：无雪山分布`);
}

console.log(`二级标签校验：${all.length} 个城市`);
if (issues.length) {
  console.log(`\n✗ 发现 ${issues.length} 处违背地理常识的标签：`);
  issues.forEach((s) => console.log('  ' + s));
  console.log('\n请用 node scripts/fix-subtags.mjs 修正，或直接改数据源。');
  process.exit(1);
} else {
  console.log('✓ 全部通过：rainforest / coast / karst / desert / snow 分布均符合真实地理。');
}
