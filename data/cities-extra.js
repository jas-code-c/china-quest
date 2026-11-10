// data/cities-extra.js —— 扩充的 40 个热门旅游城市（3 天 9 条目）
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
    "id": "emeishan",
    "cityId": "emeishan",
    "cityKey": "route_emeishan_city",
    "region": "xinan",
    "nameKey": "route_emeishan_name",
    "descKey": "route_emeishan_desc",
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
        "key": "route_emeishan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_emeishan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_emeishan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_emeishan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_emeishan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_emeishan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_emeishan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_emeishan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_emeishan_shop_1",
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
    "id": "qufu",
    "cityId": "qufu",
    "cityKey": "route_qufu_city",
    "region": "huadong",
    "nameKey": "route_qufu_name",
    "descKey": "route_qufu_desc",
    "days": 3,
    "difficulty": "level_easy",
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
        "key": "route_qufu_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_qufu_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_qufu_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_qufu_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_qufu_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_qufu_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_qufu_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_qufu_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_qufu_shop_1",
        "type": "shopping",
        "group": "外围",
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
      }
    ]
  },
  {
    "id": "pingyao",
    "cityId": "pingyao",
    "cityKey": "route_pingyao_city",
    "region": "huabei",
    "nameKey": "route_pingyao_name",
    "descKey": "route_pingyao_desc",
    "days": 3,
    "difficulty": "level_easy",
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
        "key": "route_pingyao_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_pingyao_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_pingyao_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_pingyao_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_pingyao_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_pingyao_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_pingyao_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_pingyao_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_pingyao_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
        "slot": "afternoon"
      }
    ]
  },
  {
    "id": "wutaishan",
    "cityId": "wutaishan",
    "cityKey": "route_wutaishan_city",
    "region": "huabei",
    "nameKey": "route_wutaishan_name",
    "descKey": "route_wutaishan_desc",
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
        "key": "route_wutaishan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_wutaishan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_wutaishan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_wutaishan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_wutaishan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_wutaishan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_wutaishan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_wutaishan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_wutaishan_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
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
    "id": "wuyishan",
    "cityId": "wuyishan",
    "cityKey": "route_wuyishan_city",
    "region": "huadong",
    "nameKey": "route_wuyishan_name",
    "descKey": "route_wuyishan_desc",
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
        "key": "route_wuyishan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_wuyishan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_wuyishan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_wuyishan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_wuyishan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_wuyishan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_wuyishan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_wuyishan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_wuyishan_shop_1",
        "type": "shopping",
        "group": "外围",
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
    "id": "shiyan",
    "cityId": "shiyan",
    "cityKey": "route_shiyan_city",
    "region": "huazhong",
    "nameKey": "route_shiyan_name",
    "descKey": "route_shiyan_desc",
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
        "key": "route_shiyan_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_shiyan_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_shiyan_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_shiyan_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_shiyan_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_shiyan_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_shiyan_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_shiyan_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_shiyan_shop_1",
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
    "id": "shennongjia",
    "cityId": "shennongjia",
    "cityKey": "route_shennongjia_city",
    "region": "huazhong",
    "nameKey": "route_shennongjia_name",
    "descKey": "route_shennongjia_desc",
    "days": 3,
    "difficulty": "level_medium",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "mountain",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_shennongjia_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_shennongjia_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_shennongjia_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_shennongjia_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_shennongjia_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_shennongjia_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_shennongjia_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_shennongjia_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_shennongjia_shop_1",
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
    "id": "yangshuo",
    "cityId": "yangshuo",
    "cityKey": "route_yangshuo_city",
    "region": "huanan",
    "nameKey": "route_yangshuo_name",
    "descKey": "route_yangshuo_desc",
    "days": 3,
    "difficulty": "level_easy",
    "tags": {
      "main": [
        "nature"
      ],
      "sub": [
        "karst",
        "snack",
        "folk"
      ]
    },
    "items": [
      {
        "key": "route_yangshuo_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_yangshuo_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_yangshuo_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_yangshuo_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_yangshuo_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_yangshuo_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_yangshuo_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_yangshuo_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_yangshuo_shop_1",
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
    "id": "tengchong",
    "cityId": "tengchong",
    "cityKey": "route_tengchong_city",
    "region": "xinan",
    "nameKey": "route_tengchong_name",
    "descKey": "route_tengchong_desc",
    "days": 3,
    "difficulty": "level_medium",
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
        "key": "route_tengchong_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_tengchong_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_tengchong_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_tengchong_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_tengchong_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_tengchong_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_tengchong_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_tengchong_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_tengchong_shop_1",
        "type": "shopping",
        "group": "外围",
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
    "id": "kaili",
    "cityId": "kaili",
    "cityKey": "route_kaili_city",
    "region": "xinan",
    "nameKey": "route_kaili_name",
    "descKey": "route_kaili_desc",
    "days": 3,
    "difficulty": "level_easy",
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
        "key": "route_kaili_attr_1",
        "type": "attractions",
        "group": "核心区",
        "day": 1,
        "slot": "morning"
      },
      {
        "key": "route_kaili_food_1",
        "type": "food",
        "group": "核心区",
        "day": 1,
        "slot": "noon"
      },
      {
        "key": "route_kaili_attr_2",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "morning"
      },
      {
        "key": "route_kaili_food_2",
        "type": "food",
        "group": "近郊",
        "day": 2,
        "slot": "noon"
      },
      {
        "key": "route_kaili_attr_3",
        "type": "attractions",
        "group": "近郊",
        "day": 2,
        "slot": "afternoon"
      },
      {
        "key": "route_kaili_attr_4",
        "type": "attractions",
        "group": "外围",
        "day": 3,
        "slot": "morning"
      },
      {
        "key": "route_kaili_cul_1",
        "type": "culture",
        "group": "核心区",
        "day": 1,
        "slot": "afternoon"
      },
      {
        "key": "route_kaili_food_3",
        "type": "food",
        "group": "外围",
        "day": 3,
        "slot": "noon"
      },
      {
        "key": "route_kaili_shop_1",
        "type": "shopping",
        "group": "外围",
        "day": 3,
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
  }
];
