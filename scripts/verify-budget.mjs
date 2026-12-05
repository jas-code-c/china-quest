// scripts/verify-budget.mjs —— 手工验证费用预估的计算过程（打印每一档的明细）
// 直接用 data/budget-config.js 的静态参数按 lib/budget.ts 的公式复算。
import { BUDGET_CONFIG, isRemoteCity } from '../data/budget-config.js';
const T = BUDGET_CONFIG.tiers;

function calc({ label, D, F, A, cities }) {
  const unique = [...new Set(cities)];
  const C = Math.max(0, unique.length - 1);
  const remoteHits = unique.filter(isRemoteCity);
  const remote = remoteHits.length > 0;
  console.log('\n=== ' + label + ' ===');
  console.log('输入: D=' + D + '天, F=' + F + '美食条目, A=' + A + '其他条目, cities=[' + cities.join(', ') + ']');
  console.log('跨城次数 C = max(0, ' + unique.length + '城 - 1) = ' + C);
  console.log('远郊城市命中: ' + (remote ? remoteHits.join(',') + ' → 是(+$20/天)' : '否'));
  for (const key of ['economy', 'comfort', 'luxury']) {
    const r = T[key];
    const lodging = D * r.lodging;
    const paidMain = Math.max(0, D * BUDGET_CONFIG.mainMealsPerDay - F);
    const food = D * r.breakfast + paidMain * r.mainMeal;
    const tickets = A * BUDGET_CONFIG.ticketPerItem;
    const cityT = D * r.cityTransport;
    const remoteFee = remote ? D * BUDGET_CONFIG.remoteDailyExtra : 0;
    const intercity = C * r.intercity;
    const total = lodging + food + tickets + cityT + remoteFee + intercity;
    const name = { economy: 'Budget', comfort: 'Comfort', luxury: 'Luxury' }[key];
    console.log(
      '  ' + name.padEnd(8) + ': 住宿' + lodging +
      ' + 餐饮' + food + '(早餐' + (D * r.breakfast) + '+正餐' + paidMain + '×' + r.mainMeal + ')' +
      ' + 门票' + tickets + ' + 市内' + cityT +
      ' + 远郊' + remoteFee + ' + 城际' + intercity + '(' + C + '×' + r.intercity + ')' +
      ' = $' + total
    );
  }
}

// 跨城路线：北京 + 上海，5 天，8 条美食，12 条其他
calc({ label: '跨城路线 北京 + 上海 (5天)', D: 5, F: 8, A: 12, cities: ['bj', 'shanghai'] });
// 偏远城市：呼伦贝尔 4 天
calc({ label: '偏远城市 呼伦贝尔 (4天)', D: 4, F: 6, A: 9, cities: ['hulunbuir'] });
// 对照：普通单城 北京
calc({ label: '单城对照 北京 (3天)', D: 3, F: 4, A: 6, cities: ['bj'] });
