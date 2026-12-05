// data/coffee-shops.js —— 「特色咖啡馆 Coffee」维度数据真源（Web 端专用）
//
// 设计约定：
//   1. 这是咖啡馆数据的唯一维护入口。后续扩充新城市，只需在 COFFEE_SHOPS 里加一组即可，
//      无需改 routes.js / 词库 / 打卡体系（咖啡馆不进入打卡分母，避免影响已上线的徽章与积分）。
//   2. 每家店同时给中文名 / 英文名 + 中英文简短描述 + 经纬度（WGS84，十进制）。
//      非 zh 语种统一用英文展示（沿用项目「缺译回退英文」的既定策略）。
//   3. key 命名 coffee_<cityId>_<n>，cityId 必须与 data/cities.js / routes.js 完全一致。
//   4. 坐标为门店大致位置，供高德导航定位到商圈/街区级别；如门店搬迁，改这里即可。
//
// 高德 Web URI API（合规地图服务）：
//   https://uri.amap.com/marker?position=[Lng],[Lat]&name=[URLEncode后的名称]&src=chinaquest
//   ⚠️ position 顺序是「经度在前、纬度在后」，与本项目 coordOfCity 返回的 [lat,lng] 相反，切勿混用。

const COFFEE_SHOPS = {
  // ===== 用户点名的 5 城 =====
  bj: [
    {
      key: 'coffee_bj_1',
      nameZh: '咖啡师咖啡 · 建国门店',
      nameEn: 'Barista Coffee · Jianguomen',
      descZh: '北京老牌独立咖啡馆，自家烘焙，手冲见长',
      descEn: "Beijing's pioneering indie cafe, house-roasted beans and pour-over",
      lng: 116.456,
      lat: 39.909
    },
    {
      key: 'coffee_bj_2',
      nameZh: 'Seesaw Coffee · 三里屯',
      nameEn: 'Seesaw Coffee · Sanlitun',
      descZh: '本土精品烘焙品牌，极简吧台与手冲',
      descEn: 'Homegrown specialty roaster with a minimalist pour-over bar',
      lng: 116.455,
      lat: 39.937
    }
  ],
  shanghai: [
    {
      key: 'coffee_shanghai_1',
      nameZh: 'Seesaw Coffee · 愚园路',
      nameEn: 'Seesaw Coffee · Yuyuan Road',
      descZh: '梧桐区老洋房里的精品手冲，自家烘焙',
      descEn: 'Specialty pour-over in a leafy lane house, house-roasted beans',
      lng: 121.432,
      lat: 31.224
    },
    {
      key: 'coffee_shanghai_2',
      nameZh: 'MANNER Coffee · 南京西路',
      nameEn: 'MANNER Coffee · Nanjing West Road',
      descZh: '平价精品咖啡，小档口外带文化',
      descEn: 'Affordable specialty coffee with a tiny takeaway counter',
      lng: 121.462,
      lat: 31.231
    }
  ],
  chengdu: [
    {
      key: 'coffee_chengdu_1',
      nameZh: '银杏咖啡 · 玉林',
      nameEn: 'Ginkgo Coffee · Yulin',
      descZh: '社区烘焙小店，慢生活复古风',
      descEn: 'Neighborhood roaster with a retro, slow-living vibe',
      lng: 104.065,
      lat: 30.657
    },
    {
      key: 'coffee_chengdu_2',
      nameZh: 'Seesaw Coffee · 太古里',
      nameEn: 'Seesaw Coffee · Taikoo Li',
      descZh: '潮流商圈里的精品咖啡与手冲',
      descEn: 'Specialty coffee and pour-over in the trendy Taikoo Li quarter',
      lng: 104.083,
      lat: 30.652
    }
  ],
  hangzhou: [
    {
      key: 'coffee_hangzhou_1',
      nameZh: 'Seesaw Coffee · 天目里',
      nameEn: 'Seesaw Coffee · Tianmuli',
      descZh: '建筑地标里的咖啡空间，精品手冲',
      descEn: 'Coffee space inside an architectural landmark, specialty pour-over',
      lng: 120.13,
      lat: 30.232
    },
    {
      key: 'coffee_hangzhou_2',
      nameZh: 'MANNER Coffee · 湖滨',
      nameEn: 'MANNER Coffee · Lakeside',
      descZh: '西湖边的快捷精品咖啡',
      descEn: 'Quick specialty cup just steps from West Lake',
      lng: 120.168,
      lat: 30.252
    }
  ],
  xian: [
    {
      key: 'coffee_xian_1',
      nameZh: 'Seesaw Coffee · 大悦城',
      nameEn: 'Seesaw Coffee · Joy City',
      descZh: '古城旁的现代烘焙，手冲与拿铁',
      descEn: 'Modern roaster near the old city, pour-over and latte',
      lng: 108.962,
      lat: 34.229
    },
    {
      key: 'coffee_xian_2',
      nameZh: 'MANNER Coffee · 钟楼',
      nameEn: 'MANNER Coffee · Bell Tower',
      descZh: '钟楼旁的外带精品咖啡',
      descEn: 'Specialty takeaway coffee by the Bell Tower',
      lng: 108.945,
      lat: 34.261
    }
  ],

  // ===== 其他热门旅游城市 =====
  chongqing: [
    {
      key: 'coffee_chongqing_1',
      nameZh: 'Seesaw Coffee · 解放碑',
      nameEn: 'Seesaw Coffee · Jiefangbei',
      descZh: '市中心精品咖啡，山地城市的歇脚处',
      descEn: 'Specialty coffee in the downtown core, a rest stop in the mountain city',
      lng: 106.583,
      lat: 29.563
    },
    {
      key: 'coffee_chongqing_2',
      nameZh: 'MANNER Coffee · 观音桥',
      nameEn: 'MANNER Coffee · Guanyinqiao',
      descZh: '商圈里的快捷精品外带',
      descEn: 'Fast specialty takeaway in the shopping district',
      lng: 106.531,
      lat: 29.575
    }
  ],
  guangzhou: [
    {
      key: 'coffee_guangzhou_1',
      nameZh: 'Seesaw Coffee · 太古汇',
      nameEn: 'Seesaw Coffee · Taikoo Hui',
      descZh: '设计商场里的精品咖啡，手冲见长',
      descEn: 'Specialty coffee in a design mall, known for pour-over',
      lng: 113.332,
      lat: 23.139
    },
    {
      key: 'coffee_guangzhou_2',
      nameZh: 'MANNER Coffee · 天河城',
      nameEn: 'MANNER Coffee · Teemall',
      descZh: '本地人气的快捷外带咖啡',
      descEn: 'A local favorite for quick takeaway coffee',
      lng: 113.323,
      lat: 23.133
    }
  ],
  shenzhen: [
    {
      key: 'coffee_shenzhen_1',
      nameZh: 'Seesaw Coffee · 万象天地',
      nameEn: 'Seesaw Coffee · MixC World',
      descZh: '有创意的精品烘焙与手冲体验',
      descEn: 'Creative specialty roaster with a hands-on pour-over experience',
      lng: 113.951,
      lat: 22.544
    },
    {
      key: 'coffee_shenzhen_2',
      nameZh: 'MANNER Coffee · 福田',
      nameEn: 'MANNER Coffee · Futian',
      descZh: 'CBD 上班族随行的精品咖啡',
      descEn: 'Specialty coffee on the go for the CBD crowd',
      lng: 114.055,
      lat: 22.536
    }
  ],
  nanjing: [
    {
      key: 'coffee_nanjing_1',
      nameZh: 'Seesaw Coffee · 德基广场',
      nameEn: 'Seesaw Coffee · Deji Plaza',
      descZh: '旗舰商场里的精品咖啡',
      descEn: 'Specialty cup in the city flagship mall',
      lng: 118.783,
      lat: 32.042
    },
    {
      key: 'coffee_nanjing_2',
      nameZh: 'MANNER Coffee · 新街口',
      nameEn: 'MANNER Coffee · Xinjiekou',
      descZh: '商圈核心的快捷烘焙咖啡',
      descEn: 'Quick roasted coffee in the shopping heart',
      lng: 118.782,
      lat: 32.042
    }
  ],
  suzhou: [
    {
      key: 'coffee_suzhou_1',
      nameZh: 'Seesaw Coffee · 诚品书店',
      nameEn: 'Seesaw Coffee · Eslite Bookstore',
      descZh: '知名书店旁的咖啡空间，安静手冲',
      descEn: 'Coffee space beside a famous bookstore, quiet pour-over',
      lng: 120.674,
      lat: 31.319
    },
    {
      key: 'coffee_suzhou_2',
      nameZh: 'MANNER Coffee · 苏州中心',
      nameEn: 'MANNER Coffee · Suzhou Center',
      descZh: '湖畔商圈的现代精品咖啡',
      descEn: 'Modern specialty coffee by the lakeside mall',
      lng: 120.673,
      lat: 31.315
    }
  ],
  wuhan: [
    {
      key: 'coffee_wuhan_1',
      nameZh: 'Seesaw Coffee · 楚河汉街',
      nameEn: 'Seesaw Coffee · Chu River Han Street',
      descZh: '滨江商业街的精品咖啡',
      descEn: 'Specialty coffee on the riverside promenade',
      lng: 114.347,
      lat: 30.549
    },
    {
      key: 'coffee_wuhan_2',
      nameZh: 'MANNER Coffee · 武广',
      nameEn: 'MANNER Coffee · Wuguang',
      descZh: '本地人常备的快捷外带咖啡',
      descEn: 'A local staple for quick takeaway coffee',
      lng: 114.268,
      lat: 30.582
    }
  ],
  changsha: [
    {
      key: 'coffee_changsha_1',
      nameZh: 'Seesaw Coffee · IFS',
      nameEn: 'Seesaw Coffee · IFS',
      descZh: '城市地标商场里的精品咖啡',
      descEn: 'Specialty coffee in the city landmark mall',
      lng: 112.968,
      lat: 28.193
    },
    {
      key: 'coffee_changsha_2',
      nameZh: 'MANNER Coffee · 五一广场',
      nameEn: 'MANNER Coffee · Wuyi Square',
      descZh: '夜生活商圈的快捷精品咖啡',
      descEn: 'Quick specialty cup in the nightlife hub',
      lng: 112.975,
      lat: 28.196
    }
  ],
  xiamen: [
    {
      key: 'coffee_xiamen_1',
      nameZh: 'Seesaw Coffee · 沙坡尾',
      nameEn: 'Seesaw Coffee · Shapowei',
      descZh: '老港口边的独立咖啡，文艺小店',
      descEn: 'Indie coffee by the old harbor, an artsy little shop',
      lng: 118.089,
      lat: 24.438
    },
    {
      key: 'coffee_xiamen_2',
      nameZh: 'MANNER Coffee · 中山路',
      nameEn: 'MANNER Coffee · Zhongshan Road',
      descZh: '老街上的精品外带咖啡',
      descEn: 'Specialty takeaway coffee on the old street',
      lng: 118.083,
      lat: 24.479
    }
  ],
  qingdao: [
    {
      key: 'coffee_qingdao_1',
      nameZh: 'Seesaw Coffee · 万象城',
      nameEn: 'Seesaw Coffee · MixC',
      descZh: '海湾旁的精品烘焙与手冲',
      descEn: 'Specialty roaster and pour-over near the bay',
      lng: 120.391,
      lat: 36.061
    },
    {
      key: 'coffee_qingdao_2',
      nameZh: 'MANNER Coffee · 五四广场',
      nameEn: 'MANNER Coffee · May Fourth Square',
      descZh: '海边广场旁的精品咖啡',
      descEn: 'Specialty coffee by the seaside square',
      lng: 120.384,
      lat: 36.065
    }
  ],
  dali: [
    {
      key: 'coffee_dali_1',
      nameZh: '九月咖啡 · 大理古城',
      nameEn: 'September Coffee · Dali Old Town',
      descZh: '古城里的独立烘焙，自家烘焙豆',
      descEn: 'Indie roaster in the old town with house-roasted beans',
      lng: 100.218,
      lat: 25.693
    },
    {
      key: 'coffee_dali_2',
      nameZh: '双廊湖畔咖啡',
      nameEn: 'Shuanglang Lakeside Coffee',
      descZh: '洱海边的咖啡，远眺苍山',
      descEn: 'Lakeside coffee with views toward Cangshan mountain',
      lng: 100.184,
      lat: 25.7
    }
  ],
  lijiang: [
    {
      key: 'coffee_lijiang_1',
      nameZh: '四方街庭院咖啡',
      nameEn: 'Sifang Street Courtyard Coffee',
      descZh: '古城院子里的手冲咖啡，安静复古',
      descEn: 'Pour-over in an old-town courtyard, quiet and retro',
      lng: 100.228,
      lat: 26.874
    },
    {
      key: 'coffee_lijiang_2',
      nameZh: '束河慢咖啡',
      nameEn: 'Shuhe Slow Coffee',
      descZh: '束河古镇附近的安静烘焙小店',
      descEn: 'Quiet little roaster near Shuhe ancient town',
      lng: 100.205,
      lat: 26.909
    }
  ],
  guilin: [
    {
      key: 'coffee_guilin_1',
      nameZh: '东西巷咖啡',
      nameEn: 'East-West Lane Coffee',
      descZh: '历史街巷里的独立咖啡，复古风',
      descEn: 'Indie coffee in the historic lanes, retro style',
      lng: 110.296,
      lat: 25.273
    },
    {
      key: 'coffee_guilin_2',
      nameZh: '两江四湖湖畔咖啡',
      nameEn: 'Two Rivers Lakeside Coffee',
      descZh: '景区湖畔的咖啡，边喝边看山水',
      descEn: 'Coffee by the scenic lakes, sipping with mountain views',
      lng: 110.293,
      lat: 25.268
    }
  ],
  kunming: [
    {
      key: 'coffee_kunming_1',
      nameZh: 'Seesaw Coffee · 南屏街',
      nameEn: 'Seesaw Coffee · Nanping Street',
      descZh: '市中心的精品咖啡，云南豆手冲',
      descEn: 'Specialty coffee in the city center, Yunnan bean pour-over',
      lng: 102.833,
      lat: 24.879
    },
    {
      key: 'coffee_kunming_2',
      nameZh: 'MANNER Coffee · 昆明广场',
      nameEn: 'MANNER Coffee · Kunming Plaza',
      descZh: '本地人气的快捷精品咖啡',
      descEn: 'A local favorite for quick specialty coffee',
      lng: 102.835,
      lat: 24.882
    }
  ],
  hongkong: [
    {
      key: 'coffee_hongkong_1',
      nameZh: 'Nodi Coffee · 中环',
      nameEn: 'Nodi Coffee · Central',
      descZh: '获奖本地微型烘焙，自家烘焙豆',
      descEn: 'Award-winning local micro-roaster with house-roasted beans',
      lng: 114.158,
      lat: 22.282
    },
    {
      key: 'coffee_hongkong_2',
      nameZh: '% Arabica · 中环',
      nameEn: '% Arabica · Central',
      descZh: '极简风格咖啡，落地窗看海港',
      descEn: 'Minimalist coffee with harbor views through floor-to-ceiling windows',
      lng: 114.16,
      lat: 22.281
    }
  ],
  lasa: [
    {
      key: 'coffee_lasa_1',
      nameZh: '八廓街高原咖啡',
      nameEn: 'Barkhor Street Highland Coffee',
      descZh: '老城巷子里的小咖啡馆，高原慢时光',
      descEn: 'A small cafe in the old-town lanes, slow high-altitude moments',
      lng: 91.131,
      lat: 29.653
    },
    {
      key: 'coffee_lasa_2',
      nameZh: '光明港咖啡',
      nameEn: 'Guangmanggang Coffee',
      descZh: '甜茶馆旁的本地咖啡，藏式风情',
      descEn: 'Local coffee near the traditional tea houses, Tibetan character',
      lng: 91.128,
      lat: 29.655
    }
  ],
  macau: [
    {
      key: 'coffee_macau_1',
      nameZh: '议事亭前地咖啡',
      nameEn: 'Senado Square Coffee',
      descZh: '葡式老建筑下的手冲咖啡，广场街角小店',
      descEn: 'Pour-over under Portuguese architecture, a corner cafe by the square',
      lng: 113.539,
      lat: 22.198
    },
    {
      key: 'coffee_macau_2',
      nameZh: '氹仔官也街咖啡',
      nameEn: 'Taipa Rua do Cunha Coffee',
      descZh: '官也街上的葡式咖啡，杏仁饼香气为伴',
      descEn: 'Portuguese-style coffee on Rua do Cunha, with almond-cookie aroma',
      lng: 113.559,
      lat: 22.161
    }
  ],
  liangshan: [
    {
      key: 'coffee_liangshan_1',
      nameZh: '西昌邛海湖畔咖啡',
      nameEn: 'Qionghai Lakeside Coffee',
      descZh: '邛海边看湖景的手冲，高原阳光充足',
      descEn: 'Pour-over by Qionghai lake, plenty of highland sunshine',
      lng: 102.259,
      lat: 27.816
    },
    {
      key: 'coffee_liangshan_2',
      nameZh: '建昌古城咖啡',
      nameEn: 'Jianchang Old Town Coffee',
      descZh: '建昌古城巷内的独立咖啡，彝族纹样装点',
      descEn: 'Indie cafe in Jianchang old town lanes, decorated with Yi motifs',
      lng: 102.271,
      lat: 27.882
    }
  ],
  qingyuan: [
    {
      key: 'coffee_qingyuan_1',
      nameZh: '清城北江咖啡',
      nameEn: 'Beijiang Riverside Coffee',
      descZh: '北江边看江景的手冲，清远鸡之乡的慢时光',
      descEn: 'Pour-over by the Beijiang river, slow moments in the land of Qingyuan chicken',
      lng: 113.053,
      lat: 23.702
    },
    {
      key: 'coffee_qingyuan_2',
      nameZh: '连州地下河咖啡',
      nameEn: 'Lianzhou Underground River Coffee',
      descZh: '地下河景区旁的本地咖啡，溶洞奇观为伴',
      descEn: 'Local coffee near the underground river scenic area, beside the karst caves',
      lng: 112.386,
      lat: 24.778
    }
  ],
  ordos: [
    {
      key: 'coffee_ordos_1',
      nameZh: '康巴什新区咖啡',
      nameEn: 'Kangbashi New Town Coffee',
      descZh: '草原新城里的现代咖啡馆，蒙古元素点缀',
      descEn: 'Modern cafe in the grassland new town, touched with Mongolian elements',
      lng: 109.991,
      lat: 39.814
    },
    {
      key: 'coffee_ordos_2',
      nameZh: '响沙湾沙漠咖啡',
      nameEn: 'Xiangshawan Desert Coffee',
      descZh: '沙漠景区里的咖啡，沙丘环抱独特体验',
      descEn: 'Coffee inside the desert resort, a unique experience among dunes',
      lng: 109.831,
      lat: 40.061
    }
  ]
};

/**
 * 生成高德 Web URI API 导航链接。
 * URL: https://uri.amap.com/marker?position=[Lng],[Lat]&name=[URLEncode后的名称]&src=chinaquest
 * @param {number} lng 经度（在前）
 * @param {number} lat 纬度（在后）
 * @param {string} name 显示名称（会做 URL 编码）
 */
function amapMarkerUrl(lng, lat, name) {
  // position 只含数字与逗号（高德官方示例即逗号明文），无需编码，保持可读
  const position = String(lng) + ',' + String(lat);
  const label = encodeURIComponent(String(name || ''));
  return 'https://uri.amap.com/marker?position=' + position + '&name=' + label + '&src=chinaquest';
}

/**
 * 取某城市的咖啡馆列表，按语言挑选展示文案，并附带高德导航链接。
 * @param {string} cityId 城市 id（与 cities.js 一致）
 * @param {string} lang 语言 code
 * @returns {Array<{key,name,desc,nameZh,nameEn,lng,lat,amapUrl}>}
 */
function coffeeShopsOf(cityId, lang) {
  const list = COFFEE_SHOPS[cityId] || [];
  const zh = lang === 'zh';
  return list.map(function (s) {
    return {
      key: s.key,
      name: zh ? s.nameZh : s.nameEn,
      desc: zh ? s.descZh : s.descEn,
      nameZh: s.nameZh,
      nameEn: s.nameEn,
      lng: s.lng,
      lat: s.lat,
      // 高德 name 用中文名定位最准；URL 编码在 amapMarkerUrl 内部完成
      amapUrl: amapMarkerUrl(s.lng, s.lat, s.nameZh)
    };
  });
}

/** 城市是否配置了咖啡馆（供前端决定是否渲染区块） */
function hasCoffee(cityId) {
  return Array.isArray(COFFEE_SHOPS[cityId]) && COFFEE_SHOPS[cityId].length > 0;
}

module.exports = { COFFEE_SHOPS, amapMarkerUrl, coffeeShopsOf, hasCoffee };
