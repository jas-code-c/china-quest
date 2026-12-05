// data/cities-extra.js —— 扩充的 48 个热门旅游城市（3 天 9 条目）
// ⚠️ 由 scripts/gen-extra-cities.mjs 自动生成，请勿手改；要改内容请改脚本后重跑。
// 结构：与 data/routes.js 的 RAW_ROUTES 完全一致（新 schema：tags {main,sub} + items[]）
// 文案：route_<id>_city / _name / _desc 与条目 key，中文/英文见 messages/zh.json、messages/en.json，
//       其余语种由 utils/i18n.js 兜底回退英文。
module.exports = [
  {
    "id": "leshan",
    "cityId": "leshan",
    "cityKey": "route_leshan_city",
    "region": "xinan",
    "nameKey": "route_leshan_name",
    "descKey": "route_leshan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "history"
      ],
      "sub": [
        "mountain",
        "relic",
        "snack",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_leshan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_leshan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_leshan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_leshan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_leshan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_leshan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_leshan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_leshan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_leshan_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "taian",
    "cityId": "taian",
    "cityKey": "route_taian_city",
    "region": "huadong",
    "nameKey": "route_taian_name",
    "descKey": "route_taian_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "history"
      ],
      "sub": [
        "mountain",
        "relic",
        "snack",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_taian_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_taian_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_taian_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_taian_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_taian_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_taian_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_taian_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_taian_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_taian_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "jining",
    "cityId": "jining",
    "cityKey": "route_jining_city",
    "region": "huadong",
    "nameKey": "route_jining_name",
    "descKey": "route_jining_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "history",
        "culture"
      ],
      "sub": [
        "gudu",
        "relic",
        "calligraphy",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_jining_attr_1",
        "type": "attractions",
        "group": "曲阜",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_jining_food_1",
        "type": "food",
        "group": "曲阜",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_jining_attr_2",
        "type": "attractions",
        "group": "微山湖",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_jining_food_2",
        "type": "food",
        "group": "济宁市区",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_jining_attr_3",
        "type": "attractions",
        "group": "梁山",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_jining_attr_4",
        "type": "attractions",
        "group": "曲阜",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_jining_cul_1",
        "type": "culture",
        "group": "曲阜",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_jining_food_3",
        "type": "food",
        "group": "曲阜",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_jining_shop_1",
        "type": "shopping",
        "group": "曲阜",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_jining_attr_5",
        "type": "attractions",
        "group": "微山湖",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "datong",
    "cityId": "datong",
    "cityKey": "route_datong_city",
    "region": "huabei",
    "nameKey": "route_datong_name",
    "descKey": "route_datong_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "history",
        "culture"
      ],
      "sub": [
        "relic",
        "gudu",
        "noodle",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_datong_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_datong_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_datong_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_datong_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_datong_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_datong_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_datong_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_datong_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_datong_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      },
      {
        "key": "route_datong_attr_5",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "jinzhong",
    "cityId": "jinzhong",
    "cityKey": "route_jinzhong_city",
    "region": "huabei",
    "nameKey": "route_jinzhong_name",
    "descKey": "route_jinzhong_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "history",
        "culture"
      ],
      "sub": [
        "gudu",
        "relic",
        "snack",
        "market"
      ]
    },
    "items": [
      {
        "key": "route_jinzhong_attr_1",
        "type": "attractions",
        "group": "平遥古城",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_jinzhong_food_1",
        "type": "food",
        "group": "平遥古城",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_jinzhong_attr_2",
        "type": "attractions",
        "group": "祁县",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_jinzhong_food_2",
        "type": "food",
        "group": "祁县",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_jinzhong_attr_3",
        "type": "attractions",
        "group": "介休绵山",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_jinzhong_attr_4",
        "type": "attractions",
        "group": "平遥古城",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_jinzhong_cul_1",
        "type": "culture",
        "group": "平遥古城",
        "day": 1,
        "slot": "evening"
      },
      {
        "key": "route_jinzhong_food_3",
        "type": "food",
        "group": "平遥古城",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_jinzhong_shop_1",
        "type": "shopping",
        "group": "平遥古城",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_jinzhong_food_4",
        "type": "food",
        "group": "介休绵山",
        "day": 3,
        "slot": "noon"
      }
    ]
  },
  {
    "id": "xinzhou",
    "cityId": "xinzhou",
    "cityKey": "route_xinzhou_city",
    "region": "huabei",
    "nameKey": "route_xinzhou_name",
    "descKey": "route_xinzhou_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "mountain",
        "folk",
        "tea",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_xinzhou_attr_1",
        "type": "attractions",
        "group": "五台山核心",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_xinzhou_food_1",
        "type": "food",
        "group": "五台山核心",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_xinzhou_attr_2",
        "type": "attractions",
        "group": "代县",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_xinzhou_food_2",
        "type": "food",
        "group": "忻州市区",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_xinzhou_attr_3",
        "type": "attractions",
        "group": "宁武芦芽山",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_xinzhou_attr_4",
        "type": "attractions",
        "group": "五台山核心",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_xinzhou_cul_1",
        "type": "culture",
        "group": "五台山核心",
        "day": 1,
        "slot": "evening"
      },
      {
        "key": "route_xinzhou_food_3",
        "type": "food",
        "group": "代县",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_xinzhou_shop_1",
        "type": "shopping",
        "group": "五台山核心",
        "day": 1,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "yantai",
    "cityId": "yantai",
    "cityKey": "route_yantai_city",
    "region": "huadong",
    "nameKey": "route_yantai_name",
    "descKey": "route_yantai_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "food"
      ],
      "sub": [
        "coast",
        "snack",
        "market",
        "cultural"
      ]
    },
    "items": [
      {
        "key": "route_yantai_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_yantai_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_yantai_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_yantai_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_yantai_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_yantai_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_yantai_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_yantai_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_yantai_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "weihai",
    "cityId": "weihai",
    "cityKey": "route_weihai_city",
    "region": "huadong",
    "nameKey": "route_weihai_name",
    "descKey": "route_weihai_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "food"
      ],
      "sub": [
        "coast",
        "snack",
        "market",
        "cultural"
      ]
    },
    "items": [
      {
        "key": "route_weihai_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_weihai_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_weihai_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_weihai_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_weihai_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_weihai_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_weihai_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_weihai_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_weihai_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "zhoushan",
    "cityId": "zhoushan",
    "cityKey": "route_zhoushan_city",
    "region": "huadong",
    "nameKey": "route_zhoushan_name",
    "descKey": "route_zhoushan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "coast",
        "folk",
        "snack",
        "market"
      ]
    },
    "items": [
      {
        "key": "route_zhoushan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_zhoushan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_zhoushan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_zhoushan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_zhoushan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_zhoushan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_zhoushan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_zhoushan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_zhoushan_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "jiaxing",
    "cityId": "jiaxing",
    "cityKey": "route_jiaxing_city",
    "region": "huadong",
    "nameKey": "route_jiaxing_name",
    "descKey": "route_jiaxing_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "culture",
        "food"
      ],
      "sub": [
        "gudu",
        "snack",
        "folk",
        "market"
      ]
    },
    "items": [
      {
        "key": "route_jiaxing_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_jiaxing_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_jiaxing_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_jiaxing_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_jiaxing_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_jiaxing_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_jiaxing_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_jiaxing_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_jiaxing_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "huzhou",
    "cityId": "huzhou",
    "cityKey": "route_huzhou_city",
    "region": "huadong",
    "nameKey": "route_huzhou_name",
    "descKey": "route_huzhou_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "mountain",
        "tea",
        "gudu",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_huzhou_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_huzhou_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_huzhou_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_huzhou_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_huzhou_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_huzhou_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_huzhou_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_huzhou_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_huzhou_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "wenzhou",
    "cityId": "wenzhou",
    "cityKey": "route_wenzhou_city",
    "region": "huadong",
    "nameKey": "route_wenzhou_name",
    "descKey": "route_wenzhou_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "mountain",
        "coast",
        "snack",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_wenzhou_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_wenzhou_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_wenzhou_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_wenzhou_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_wenzhou_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_wenzhou_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_wenzhou_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_wenzhou_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_wenzhou_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "nanping",
    "cityId": "nanping",
    "cityKey": "route_nanping_city",
    "region": "huadong",
    "nameKey": "route_nanping_name",
    "descKey": "route_nanping_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "mountain",
        "tea",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_nanping_attr_1",
        "type": "attractions",
        "group": "武夷山",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_nanping_food_1",
        "type": "food",
        "group": "武夷山",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_nanping_attr_2",
        "type": "attractions",
        "group": "武夷山",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_nanping_food_2",
        "type": "food",
        "group": "南平市区",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_nanping_attr_3",
        "type": "attractions",
        "group": "武夷山",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_nanping_attr_4",
        "type": "attractions",
        "group": "武夷山",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_nanping_cul_1",
        "type": "culture",
        "group": "武夷山",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_nanping_food_3",
        "type": "food",
        "group": "武夷山",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_nanping_shop_1",
        "type": "shopping",
        "group": "武夷山",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "fuzhou",
    "cityId": "fuzhou",
    "cityKey": "route_fuzhou_city",
    "region": "huadong",
    "nameKey": "route_fuzhou_name",
    "descKey": "route_fuzhou_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "culture",
        "food"
      ],
      "sub": [
        "gudu",
        "snack",
        "folk",
        "tea"
      ]
    },
    "items": [
      {
        "key": "route_fuzhou_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_fuzhou_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_fuzhou_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_fuzhou_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_fuzhou_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_fuzhou_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_fuzhou_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_fuzhou_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_fuzhou_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "yichang",
    "cityId": "yichang",
    "cityKey": "route_yichang_city",
    "region": "huazhong",
    "nameKey": "route_yichang_name",
    "descKey": "route_yichang_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "mountain",
        "karst",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_yichang_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_yichang_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_yichang_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_yichang_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_yichang_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_yichang_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_yichang_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_yichang_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_yichang_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "enshi",
    "cityId": "enshi",
    "cityKey": "route_enshi_city",
    "region": "huazhong",
    "nameKey": "route_enshi_name",
    "descKey": "route_enshi_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "karst",
        "mountain",
        "folk",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_enshi_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_enshi_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_enshi_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_enshi_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_enshi_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_enshi_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_enshi_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_enshi_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_enshi_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "beihai",
    "cityId": "beihai",
    "cityKey": "route_beihai_city",
    "region": "huanan",
    "nameKey": "route_beihai_name",
    "descKey": "route_beihai_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "food"
      ],
      "sub": [
        "coast",
        "snack",
        "market",
        "cultural"
      ]
    },
    "items": [
      {
        "key": "route_beihai_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_beihai_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_beihai_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_beihai_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_beihai_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_beihai_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_beihai_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_beihai_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_beihai_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "zhuhai",
    "cityId": "zhuhai",
    "cityKey": "route_zhuhai_city",
    "region": "huanan",
    "nameKey": "route_zhuhai_name",
    "descKey": "route_zhuhai_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "food"
      ],
      "sub": [
        "coast",
        "snack",
        "market",
        "cultural"
      ]
    },
    "items": [
      {
        "key": "route_zhuhai_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_zhuhai_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_zhuhai_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_zhuhai_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_zhuhai_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_zhuhai_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_zhuhai_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_zhuhai_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_zhuhai_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "foshan",
    "cityId": "foshan",
    "cityKey": "route_foshan_city",
    "region": "huanan",
    "nameKey": "route_foshan_name",
    "descKey": "route_foshan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "culture",
        "food"
      ],
      "sub": [
        "folk",
        "ich",
        "cantonese",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_foshan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_foshan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_foshan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_foshan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_foshan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_foshan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_foshan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_foshan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_foshan_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "shantou",
    "cityId": "shantou",
    "cityKey": "route_shantou_city",
    "region": "huanan",
    "nameKey": "route_shantou_name",
    "descKey": "route_shantou_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "food",
        "culture"
      ],
      "sub": [
        "cantonese",
        "snack",
        "nightmarket",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_shantou_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_shantou_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_shantou_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_shantou_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_shantou_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_shantou_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_shantou_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_shantou_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_shantou_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "zhaoqing",
    "cityId": "zhaoqing",
    "cityKey": "route_zhaoqing_city",
    "region": "huanan",
    "nameKey": "route_zhaoqing_name",
    "descKey": "route_zhaoqing_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "karst",
        "mountain",
        "folk",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_zhaoqing_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_zhaoqing_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_zhaoqing_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_zhaoqing_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_zhaoqing_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_zhaoqing_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_zhaoqing_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_zhaoqing_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_zhaoqing_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "shaoguan",
    "cityId": "shaoguan",
    "cityKey": "route_shaoguan_city",
    "region": "huanan",
    "nameKey": "route_shaoguan_name",
    "descKey": "route_shaoguan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "mountain",
        "folk",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_shaoguan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_shaoguan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_shaoguan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_shaoguan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_shaoguan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_shaoguan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_shaoguan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_shaoguan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_shaoguan_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "chenzhou",
    "cityId": "chenzhou",
    "cityKey": "route_chenzhou_city",
    "region": "huazhong",
    "nameKey": "route_chenzhou_name",
    "descKey": "route_chenzhou_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "mountain",
        "folk",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_chenzhou_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_chenzhou_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_chenzhou_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_chenzhou_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_chenzhou_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_chenzhou_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_chenzhou_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_chenzhou_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_chenzhou_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "hengyang",
    "cityId": "hengyang",
    "cityKey": "route_hengyang_city",
    "region": "huazhong",
    "nameKey": "route_hengyang_name",
    "descKey": "route_hengyang_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "mountain",
        "folk",
        "snack",
        "tea"
      ]
    },
    "items": [
      {
        "key": "route_hengyang_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_hengyang_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_hengyang_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_hengyang_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_hengyang_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_hengyang_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_hengyang_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_hengyang_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_hengyang_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "yueyang",
    "cityId": "yueyang",
    "cityKey": "route_yueyang_city",
    "region": "huazhong",
    "nameKey": "route_yueyang_name",
    "descKey": "route_yueyang_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "culture",
        "nature"
      ],
      "sub": [
        "gudu",
        "snack",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_yueyang_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_yueyang_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_yueyang_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_yueyang_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_yueyang_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_yueyang_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_yueyang_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_yueyang_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_yueyang_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "zhangye",
    "cityId": "zhangye",
    "cityKey": "route_zhangye_city",
    "region": "xibei",
    "nameKey": "route_zhangye_name",
    "descKey": "route_zhangye_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "desert",
        "mountain",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_zhangye_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_zhangye_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_zhangye_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_zhangye_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_zhangye_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_zhangye_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_zhangye_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_zhangye_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_zhangye_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "jiayuguan",
    "cityId": "jiayuguan",
    "cityKey": "route_jiayuguan_city",
    "region": "xibei",
    "nameKey": "route_jiayuguan_name",
    "descKey": "route_jiayuguan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "history"
      ],
      "sub": [
        "relic",
        "desert",
        "gudu",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_jiayuguan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_jiayuguan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_jiayuguan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_jiayuguan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_jiayuguan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_jiayuguan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_jiayuguan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_jiayuguan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_jiayuguan_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "tianshui",
    "cityId": "tianshui",
    "cityKey": "route_tianshui_city",
    "region": "xibei",
    "nameKey": "route_tianshui_name",
    "descKey": "route_tianshui_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "history",
        "culture"
      ],
      "sub": [
        "relic",
        "museum",
        "noodle",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_tianshui_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_tianshui_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_tianshui_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_tianshui_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_tianshui_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_tianshui_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_tianshui_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_tianshui_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_tianshui_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "turpan",
    "cityId": "turpan",
    "cityKey": "route_turpan_city",
    "region": "xibei",
    "nameKey": "route_turpan_name",
    "descKey": "route_turpan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "history"
      ],
      "sub": [
        "desert",
        "relic",
        "gudu",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_turpan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_turpan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_turpan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_turpan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_turpan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_turpan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_turpan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_turpan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_turpan_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "altay",
    "cityId": "altay",
    "cityKey": "route_altay_city",
    "region": "xibei",
    "nameKey": "route_altay_name",
    "descKey": "route_altay_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "mountain",
        "snow",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_altay_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_altay_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_altay_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_altay_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_altay_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_altay_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_altay_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_altay_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_altay_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "yanan",
    "cityId": "yanan",
    "cityKey": "route_yanan_city",
    "region": "xibei",
    "nameKey": "route_yanan_name",
    "descKey": "route_yanan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "history"
      ],
      "sub": [
        "relic",
        "museum",
        "folk",
        "noodle"
      ]
    },
    "items": [
      {
        "key": "route_yanan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_yanan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_yanan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_yanan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_yanan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_yanan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_yanan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_yanan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_yanan_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "shigatse",
    "cityId": "shigatse",
    "cityKey": "route_shigatse_city",
    "region": "xinan",
    "nameKey": "route_shigatse_name",
    "descKey": "route_shigatse_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "culture",
        "nature"
      ],
      "sub": [
        "folk",
        "mountain",
        "museum",
        "tea",
        "snow"
      ]
    },
    "items": [
      {
        "key": "route_shigatse_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_shigatse_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_shigatse_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_shigatse_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_shigatse_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_shigatse_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_shigatse_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_shigatse_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_shigatse_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "baoshan",
    "cityId": "baoshan",
    "cityKey": "route_baoshan_city",
    "region": "xinan",
    "nameKey": "route_baoshan_name",
    "descKey": "route_baoshan_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "mountain",
        "folk",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_baoshan_attr_1",
        "type": "attractions",
        "group": "腾冲",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_baoshan_food_1",
        "type": "food",
        "group": "腾冲",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_baoshan_attr_2",
        "type": "attractions",
        "group": "腾冲",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_baoshan_food_2",
        "type": "food",
        "group": "腾冲",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_baoshan_attr_3",
        "type": "attractions",
        "group": "腾冲",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_baoshan_attr_4",
        "type": "attractions",
        "group": "腾冲",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_baoshan_cul_1",
        "type": "culture",
        "group": "腾冲",
        "day": 1,
        "slot": "evening"
      },
      {
        "key": "route_baoshan_food_3",
        "type": "food",
        "group": "腾冲",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_baoshan_shop_1",
        "type": "shopping",
        "group": "腾冲",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "anshun",
    "cityId": "anshun",
    "cityKey": "route_anshun_city",
    "region": "xinan",
    "nameKey": "route_anshun_name",
    "descKey": "route_anshun_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "karst",
        "mountain",
        "folk",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_anshun_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_anshun_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_anshun_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_anshun_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_anshun_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_anshun_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_anshun_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_anshun_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_anshun_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "qiandongnan",
    "cityId": "qiandongnan",
    "cityKey": "route_qiandongnan_city",
    "region": "xinan",
    "nameKey": "route_qiandongnan_name",
    "descKey": "route_qiandongnan_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "culture",
        "nature"
      ],
      "sub": [
        "folk",
        "ich",
        "mountain",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_qiandongnan_attr_1",
        "type": "attractions",
        "group": "西江苗寨",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_qiandongnan_food_1",
        "type": "food",
        "group": "西江苗寨",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_qiandongnan_attr_2",
        "type": "attractions",
        "group": "镇远",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_qiandongnan_food_2",
        "type": "food",
        "group": "西江苗寨",
        "day": 1,
        "slot": "evening"
      },
      {
        "key": "route_qiandongnan_attr_3",
        "type": "attractions",
        "group": "肇兴侗寨",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_qiandongnan_attr_4",
        "type": "attractions",
        "group": "镇远",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_qiandongnan_cul_1",
        "type": "culture",
        "group": "西江苗寨",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_qiandongnan_food_3",
        "type": "food",
        "group": "肇兴侗寨",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_qiandongnan_shop_1",
        "type": "shopping",
        "group": "西江苗寨",
        "day": 1,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "tongren",
    "cityId": "tongren",
    "cityKey": "route_tongren_city",
    "region": "xinan",
    "nameKey": "route_tongren_name",
    "descKey": "route_tongren_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "mountain",
        "folk",
        "tea",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_tongren_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_tongren_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_tongren_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_tongren_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_tongren_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_tongren_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_tongren_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_tongren_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_tongren_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "weifang",
    "cityId": "weifang",
    "cityKey": "route_weifang_city",
    "region": "huadong",
    "nameKey": "route_weifang_name",
    "descKey": "route_weifang_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "culture",
        "folk"
      ],
      "sub": [
        "kite",
        "folk",
        "gudu",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_weifang_attr_1",
        "type": "attractions",
        "group": "杨家埠",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_weifang_food_1",
        "type": "food",
        "group": "潍坊市区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_weifang_attr_2",
        "type": "attractions",
        "group": "青州",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_weifang_food_2",
        "type": "food",
        "group": "青州",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_weifang_attr_3",
        "type": "attractions",
        "group": "潍坊市区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_weifang_attr_4",
        "type": "attractions",
        "group": "临朐沂山",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_weifang_cul_1",
        "type": "culture",
        "group": "杨家埠",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_weifang_food_3",
        "type": "food",
        "group": "临朐沂山",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_weifang_shop_1",
        "type": "shopping",
        "group": "杨家埠",
        "day": 1,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "yibin",
    "cityId": "yibin",
    "cityKey": "route_yibin_city",
    "region": "xinan",
    "nameKey": "route_yibin_name",
    "descKey": "route_yibin_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "food"
      ],
      "sub": [
        "bamboo",
        "wine",
        "snack",
        "river"
      ]
    },
    "items": [
      {
        "key": "route_yibin_attr_1",
        "type": "attractions",
        "group": "蜀南竹海",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_yibin_food_1",
        "type": "food",
        "group": "宜宾市区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_yibin_attr_2",
        "type": "attractions",
        "group": "宜宾市区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_yibin_food_2",
        "type": "food",
        "group": "宜宾市区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_yibin_attr_3",
        "type": "attractions",
        "group": "兴文石海",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_yibin_attr_4",
        "type": "attractions",
        "group": "蜀南竹海",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_yibin_cul_1",
        "type": "culture",
        "group": "宜宾市区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_yibin_food_3",
        "type": "food",
        "group": "蜀南竹海",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_yibin_shop_1",
        "type": "shopping",
        "group": "蜀南竹海",
        "day": 2,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "hulunbuir",
    "cityId": "hulunbuir",
    "cityKey": "route_hulunbuir_city",
    "region": "dongbei",
    "nameKey": "route_hulunbuir_name",
    "descKey": "route_hulunbuir_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "grassland",
        "frontier",
        "folk",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_hulunbuir_attr_1",
        "type": "attractions",
        "group": "海拉尔",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_hulunbuir_food_1",
        "type": "food",
        "group": "海拉尔",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_hulunbuir_attr_2",
        "type": "attractions",
        "group": "满洲里方向",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_hulunbuir_food_2",
        "type": "food",
        "group": "满洲里方向",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_hulunbuir_attr_3",
        "type": "attractions",
        "group": "满洲里方向",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_hulunbuir_attr_4",
        "type": "attractions",
        "group": "满洲里方向",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_hulunbuir_cul_1",
        "type": "culture",
        "group": "海拉尔",
        "day": 1,
        "slot": "evening"
      },
      {
        "key": "route_hulunbuir_food_3",
        "type": "food",
        "group": "满洲里方向",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_hulunbuir_shop_1",
        "type": "shopping",
        "group": "满洲里方向",
        "day": 3,
        "slot": "evening"
      },
      {
        "key": "route_hulunbuir_attr_5",
        "type": "attractions",
        "group": "满洲里方向",
        "day": 3,
        "slot": "afternoon"
      },
      {
        "key": "route_hulunbuir_cul_2",
        "type": "culture",
        "group": "海拉尔",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_hulunbuir_cul_3",
        "type": "culture",
        "group": "满洲里方向",
        "day": 2,
        "slot": "evening"
      }
    ]
  },
  {
    "id": "yichun",
    "cityId": "yichun",
    "cityKey": "route_yichun_city",
    "region": "dongbei",
    "nameKey": "route_yichun_name",
    "descKey": "route_yichun_desc",
    "days": 4,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "forest",
        "snack",
        "folk",
        "river"
      ]
    },
    "items": [
      {
        "key": "route_yichun_attr_1",
        "type": "attractions",
        "group": "汤旺河",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_yichun_food_1",
        "type": "food",
        "group": "汤旺河",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_yichun_attr_2",
        "type": "attractions",
        "group": "五营",
        "day": 4,
        "slot": "morning"
      },
      {
        "key": "route_yichun_food_2",
        "type": "food",
        "group": "嘉荫",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_yichun_attr_3",
        "type": "attractions",
        "group": "嘉荫",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_yichun_cul_1",
        "type": "culture",
        "group": "五营",
        "day": 4,
        "slot": "evening"
      },
      {
        "key": "route_yichun_food_3",
        "type": "food",
        "group": "嘉荫",
        "day": 2,
        "slot": "evening"
      },
      {
        "key": "route_yichun_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      },
      {
        "key": "route_yichun_attr_5",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_yichun_food_4",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      }
    ]
  },
  {
    "id": "qiannan",
    "cityId": "qiannan",
    "cityKey": "route_qiannan_city",
    "region": "xinan",
    "nameKey": "route_qiannan_name",
    "descKey": "route_qiannan_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "karst",
        "water",
        "folk",
        "bridge"
      ]
    },
    "items": [
      {
        "key": "route_qiannan_attr_1",
        "type": "attractions",
        "group": "荔波",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_qiannan_food_1",
        "type": "food",
        "group": "荔波",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_qiannan_attr_2",
        "type": "attractions",
        "group": "平塘天眼",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_qiannan_food_2",
        "type": "food",
        "group": "平塘天眼",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_qiannan_attr_3",
        "type": "attractions",
        "group": "荔波",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_qiannan_attr_4",
        "type": "attractions",
        "group": "平塘天眼",
        "day": 3,
        "slot": "afternoon"
      },
      {
        "key": "route_qiannan_cul_1",
        "type": "culture",
        "group": "荔波",
        "day": 1,
        "slot": "evening"
      },
      {
        "key": "route_qiannan_food_3",
        "type": "food",
        "group": "荔波",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_qiannan_shop_1",
        "type": "shopping",
        "group": "荔波",
        "day": 2,
        "slot": "evening"
      },
      {
        "key": "route_qiannan_attr_5",
        "type": "attractions",
        "group": "荔波",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_qiannan_attr_6",
        "type": "attractions",
        "group": "荔波",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_qiannan_cul_2",
        "type": "culture",
        "group": "平塘天眼",
        "day": 3,
        "slot": "evening"
      }
    ]
  },
  {
    "id": "qianxinan",
    "cityId": "qianxinan",
    "cityKey": "route_qianxinan_city",
    "region": "xinan",
    "nameKey": "route_qianxinan_name",
    "descKey": "route_qianxinan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "karst",
        "canyon",
        "folk",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_qianxinan_attr_1",
        "type": "attractions",
        "group": "兴义",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_qianxinan_food_1",
        "type": "food",
        "group": "兴义",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_qianxinan_attr_2",
        "type": "attractions",
        "group": "兴义",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_qianxinan_food_2",
        "type": "food",
        "group": "兴义",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_qianxinan_attr_3",
        "type": "attractions",
        "group": "贞丰",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_qianxinan_attr_4",
        "type": "attractions",
        "group": "兴义",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_qianxinan_cul_1",
        "type": "culture",
        "group": "兴义",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_qianxinan_food_3",
        "type": "food",
        "group": "贞丰",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_qianxinan_shop_1",
        "type": "shopping",
        "group": "贞丰",
        "day": 3,
        "slot": "evening"
      },
      {
        "key": "route_qianxinan_attr_5",
        "type": "attractions",
        "group": "贞丰",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "macau",
    "cityId": "macau",
    "cityKey": "route_macau_city",
    "region": "huanan",
    "nameKey": "route_macau_name",
    "descKey": "route_macau_desc",
    "days": 2,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "culture",
        "food"
      ],
      "sub": [
        "colonial",
        "portuguese",
        "heritage",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_macau_attr_1",
        "type": "attractions",
        "group": "澳门半岛",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_macau_food_1",
        "type": "food",
        "group": "澳门半岛",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_macau_attr_2",
        "type": "attractions",
        "group": "澳门半岛",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_macau_food_2",
        "type": "food",
        "group": "氹仔",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_macau_attr_3",
        "type": "attractions",
        "group": "氹仔",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_macau_attr_4",
        "type": "attractions",
        "group": "氹仔",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_macau_cul_1",
        "type": "culture",
        "group": "澳门半岛",
        "day": 1,
        "slot": "evening"
      },
      {
        "key": "route_macau_food_3",
        "type": "food",
        "group": "氹仔",
        "day": 2,
        "slot": "evening"
      },
      {
        "key": "route_macau_shop_1",
        "type": "shopping",
        "group": "氹仔",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_macau_cul_2",
        "type": "culture",
        "group": "澳门半岛",
        "day": 1,
        "slot": "evening"
      }
    ]
  },
  {
    "id": "chongzuo",
    "cityId": "chongzuo",
    "cityKey": "route_chongzuo_city",
    "region": "huanan",
    "nameKey": "route_chongzuo_name",
    "descKey": "route_chongzuo_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "karst",
        "waterfall",
        "border",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_chongzuo_attr_1",
        "type": "attractions",
        "group": "大新",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_chongzuo_food_1",
        "type": "food",
        "group": "大新",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_chongzuo_attr_2",
        "type": "attractions",
        "group": "大新",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_chongzuo_food_2",
        "type": "food",
        "group": "大新",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_chongzuo_attr_3",
        "type": "attractions",
        "group": "大新",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_chongzuo_attr_4",
        "type": "attractions",
        "group": "宁明",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_chongzuo_cul_1",
        "type": "culture",
        "group": "大新",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_chongzuo_food_3",
        "type": "food",
        "group": "宁明",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_chongzuo_shop_1",
        "type": "shopping",
        "group": "宁明",
        "day": 3,
        "slot": "evening"
      },
      {
        "key": "route_chongzuo_attr_5",
        "type": "attractions",
        "group": "宁明",
        "day": 3,
        "slot": "afternoon"
      },
      {
        "key": "route_chongzuo_cul_2",
        "type": "culture",
        "group": "大新",
        "day": 1,
        "slot": "evening"
      }
    ]
  },
  {
    "id": "baise",
    "cityId": "baise",
    "cityKey": "route_baise_city",
    "region": "huanan",
    "nameKey": "route_baise_name",
    "descKey": "route_baise_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature",
        "history"
      ],
      "sub": [
        "karst",
        "canyon",
        "red",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_baise_attr_1",
        "type": "attractions",
        "group": "靖西",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_baise_food_1",
        "type": "food",
        "group": "靖西",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_baise_attr_2",
        "type": "attractions",
        "group": "靖西",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_baise_food_2",
        "type": "food",
        "group": "靖西",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_baise_attr_3",
        "type": "attractions",
        "group": "乐业",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_baise_attr_4",
        "type": "attractions",
        "group": "靖西",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_baise_cul_1",
        "type": "culture",
        "group": "靖西",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_baise_food_3",
        "type": "food",
        "group": "乐业",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_baise_shop_1",
        "type": "shopping",
        "group": "乐业",
        "day": 3,
        "slot": "evening"
      },
      {
        "key": "route_baise_attr_5",
        "type": "attractions",
        "group": "乐业",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "qingyuan",
    "cityId": "qingyuan",
    "cityKey": "route_qingyuan_city",
    "region": "huanan",
    "nameKey": "route_qingyuan_name",
    "descKey": "route_qingyuan_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "karst",
        "cave",
        "rafting",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_qingyuan_attr_1",
        "type": "attractions",
        "group": "连州",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_qingyuan_food_1",
        "type": "food",
        "group": "清城",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_qingyuan_attr_2",
        "type": "attractions",
        "group": "清城",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_qingyuan_food_2",
        "type": "food",
        "group": "连州",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_qingyuan_attr_3",
        "type": "attractions",
        "group": "连南",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_qingyuan_attr_4",
        "type": "attractions",
        "group": "连州",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_qingyuan_cul_1",
        "type": "culture",
        "group": "连州",
        "day": 2,
        "slot": "evening"
      },
      {
        "key": "route_qingyuan_food_3",
        "type": "food",
        "group": "连南",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_qingyuan_shop_1",
        "type": "shopping",
        "group": "连南",
        "day": 3,
        "slot": "evening"
      },
      {
        "key": "route_qingyuan_attr_5",
        "type": "attractions",
        "group": "清城",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_qingyuan_attr_6",
        "type": "attractions",
        "group": "连南",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "liangshan",
    "cityId": "liangshan",
    "cityKey": "route_liangshan_city",
    "region": "xinan",
    "nameKey": "route_liangshan_name",
    "descKey": "route_liangshan_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature",
        "culture"
      ],
      "sub": [
        "lake",
        "mountain",
        "folk",
        "ethnic"
      ]
    },
    "items": [
      {
        "key": "route_liangshan_attr_1",
        "type": "attractions",
        "group": "西昌",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_liangshan_food_1",
        "type": "food",
        "group": "西昌",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_liangshan_attr_2",
        "type": "attractions",
        "group": "螺髻山",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_liangshan_food_2",
        "type": "food",
        "group": "螺髻山",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_liangshan_attr_3",
        "type": "attractions",
        "group": "泸沽湖",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_liangshan_attr_4",
        "type": "attractions",
        "group": "泸沽湖",
        "day": 3,
        "slot": "afternoon"
      },
      {
        "key": "route_liangshan_cul_1",
        "type": "culture",
        "group": "西昌",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_liangshan_food_3",
        "type": "food",
        "group": "泸沽湖",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_liangshan_shop_1",
        "type": "shopping",
        "group": "螺髻山",
        "day": 2,
        "slot": "evening"
      },
      {
        "key": "route_liangshan_attr_5",
        "type": "attractions",
        "group": "螺髻山",
        "day": 2,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "ordos",
    "cityId": "ordos",
    "cityKey": "route_ordos_city",
    "region": "huabei",
    "nameKey": "route_ordos_name",
    "descKey": "route_ordos_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "culture",
        "nature"
      ],
      "sub": [
        "desert",
        "heritage",
        "modern",
        "snack"
      ]
    },
    "items": [
      {
        "key": "route_ordos_attr_1",
        "type": "attractions",
        "group": "成陵",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_ordos_food_1",
        "type": "food",
        "group": "成陵",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_ordos_attr_2",
        "type": "attractions",
        "group": "响沙湾",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_ordos_food_2",
        "type": "food",
        "group": "响沙湾",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_ordos_attr_3",
        "type": "attractions",
        "group": "康巴什",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_ordos_attr_4",
        "type": "attractions",
        "group": "康巴什",
        "day": 3,
        "slot": "afternoon"
      },
      {
        "key": "route_ordos_cul_1",
        "type": "culture",
        "group": "成陵",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_ordos_food_3",
        "type": "food",
        "group": "康巴什",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_ordos_shop_1",
        "type": "shopping",
        "group": "康巴什",
        "day": 3,
        "slot": "evening"
      },
      {
        "key": "route_ordos_attr_5",
        "type": "attractions",
        "group": "响沙湾",
        "day": 2,
        "slot": "afternoon"
      }
    ]
  }
];
