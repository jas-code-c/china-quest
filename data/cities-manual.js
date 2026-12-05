// data/cities-manual.js —— 手工维护的单城路线（不参与 gen-extra-cities 的 3 天模板）
//
// 为什么单独一个文件：scripts/gen-extra-cities.mjs 会把每城强制压成「3 天 9 条目」，
// 而太原是「4 天 14 条目」（6 景点 + 5 美食 + 3 文化），不符合模板；放在这里可避免
// 重跑生成脚本时被覆盖。结构完全遵循 RAW_ROUTES 的新 schema（items[]）。
//
// 文案 key：route_taiyuan_{city,name,desc} + 条目 key，17 语种见 messages/*.json。
// 综合分由 lib/level.ts 动态统计（景点×1、美食×1.5、文化×2），无需在此写死。

module.exports = [
  {
    id: 'taiyuan',
    cityId: 'taiyuan',
    cityKey: 'route_taiyuan_city',
    region: 'huabei',
    nameKey: 'route_taiyuan_name',
    descKey: 'route_taiyuan_desc',
    days: 4,
    difficulty: 'level_easy',
    tags: {
      main: ['history', 'culture', 'food'],
      sub: ['relic', 'museum', 'noodle', 'folk']
    },
    items: [
      // Day 1 · 历史与市井
      { key: 'route_taiyuan_attr_2', type: 'attractions', group: '市区', day: 1, slot: 'morning' },
      { key: 'route_taiyuan_food_1', type: 'food', group: '市区', day: 1, slot: 'noon' },
      { key: 'route_taiyuan_attr_3', type: 'attractions', group: '市区', day: 1, slot: 'afternoon' },
      { key: 'route_taiyuan_food_3', type: 'food', group: '柳巷', day: 1, slot: 'evening' },
      // Day 2 · 晋祠与古城
      { key: 'route_taiyuan_attr_1', type: 'attractions', group: '晋源', day: 2, slot: 'morning' },
      { key: 'route_taiyuan_food_4', type: 'food', group: '晋源', day: 2, slot: 'noon' },
      { key: 'route_taiyuan_attr_5', type: 'attractions', group: '晋源', day: 2, slot: 'afternoon' },
      // Day 3 · 宗教与非遗
      { key: 'route_taiyuan_attr_4', type: 'attractions', group: '晋源', day: 3, slot: 'morning' },
      { key: 'route_taiyuan_food_2', type: 'food', group: '市区', day: 3, slot: 'noon' },
      { key: 'route_taiyuan_cul_1', type: 'culture', group: '市区', day: 3, slot: 'afternoon' },
      { key: 'route_taiyuan_cul_2', type: 'culture', group: '市区', day: 3, slot: 'evening' },
      // Day 4 · 休闲与伴手礼
      { key: 'route_taiyuan_attr_6', type: 'attractions', group: '汾河', day: 4, slot: 'morning' },
      { key: 'route_taiyuan_cul_3', type: 'culture', group: '市区', day: 4, slot: 'afternoon' },
      { key: 'route_taiyuan_food_5', type: 'food', group: '市区', day: 4, slot: 'evening' }
    ]
  },
  // 合并自神农架（2026-11 归一化）：武当山 + 神农架双片区，4 天 16 条
  {
    id: 'shiyan',
    cityId: 'shiyan',
    cityKey: 'route_shiyan_city',
    region: 'huazhong',
    nameKey: 'route_shiyan_name',
    descKey: 'route_shiyan_desc',
    days: 4,
    difficulty: 'level_medium',
    tags: { main: ['nature', 'culture'], sub: ['mountain', 'folk', 'tea', 'snack'] },
    items: [
      // Day 1 · 武当山
      { key: 'route_shiyan_attr_1', type: 'attractions', group: '武当山', day: 1, slot: 'morning' },
      { key: 'route_shiyan_food_1', type: 'food', group: '武当山', day: 1, slot: 'noon' },
      { key: 'route_shiyan_attr_2', type: 'attractions', group: '武当山', day: 1, slot: 'afternoon' },
      { key: 'route_shiyan_cul_1', type: 'culture', group: '武当山', day: 1, slot: 'evening' },
      // Day 2 · 武当山
      { key: 'route_shiyan_attr_3', type: 'attractions', group: '武当山', day: 2, slot: 'morning' },
      { key: 'route_shiyan_food_3', type: 'food', group: '武当山', day: 2, slot: 'noon' },
      { key: 'route_shiyan_attr_4', type: 'attractions', group: '武当山', day: 2, slot: 'afternoon' },
      { key: 'route_shiyan_shop_1', type: 'shopping', group: '武当山', day: 2, slot: 'evening' },
      // Day 3 · 神农架（并入）
      { key: 'route_shiyan_attr_5', type: 'attractions', group: '神农架', day: 3, slot: 'morning' },
      { key: 'route_shiyan_food_4', type: 'food', group: '神农架', day: 3, slot: 'noon' },
      { key: 'route_shiyan_attr_6', type: 'attractions', group: '神农架', day: 3, slot: 'afternoon' },
      { key: 'route_shiyan_cul_2', type: 'culture', group: '神农架', day: 3, slot: 'evening' },
      // Day 4 · 神农架（并入）
      { key: 'route_shiyan_attr_7', type: 'attractions', group: '神农架', day: 4, slot: 'morning' },
      { key: 'route_shiyan_food_5', type: 'food', group: '神农架', day: 4, slot: 'noon' },
      { key: 'route_shiyan_attr_8', type: 'attractions', group: '神农架', day: 4, slot: 'afternoon' },
      { key: 'route_shiyan_shop_2', type: 'shopping', group: '神农架', day: 4, slot: 'evening' }
    ]
  }

];
