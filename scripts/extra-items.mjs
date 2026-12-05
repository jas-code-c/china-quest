// scripts/extra-items.mjs
// 「后 40 城」的补充条目：每城在原 4 条（2 景点 + 2 美食）基础上再补 5 条，
// 达到 3 天 9 条（4 景点 + 3 美食 + 1 文化 + 1 购物）。
//
// 条目格式：[suffix, type, 中文, 英文]
// 补齐后与 SLOT_PLAN 一一对应（见 gen-extra-cities.mjs）：
//   attr_1(morning D1) food_1(noon D1) attr_2(morning D2) food_2(noon D2)
//   attr_3(afternoon D1) attr_4(afternoon D2) cul_1(afternoon D3) food_3(noon D3) shop_1(afternoon D3)

export const EXTRA = {
  // 1 乐山
  leshan: [
    ['attr_3', 'attractions', '乐山大佛游船', 'Boat ride beneath the Giant Buddha'],
    ['attr_4', 'attractions', '罗城古镇', 'Luocheng ancient town'],
    ['cul_1', 'culture', '川剧变脸', 'Sichuan opera face-changing'],
    ['food_3', 'food', '钵钵鸡', 'Bobo chicken skewers'],
    ['shop_1', 'shopping', '张公桥好吃街', 'Zhanggongqiao food street']
  ],
  // 3 泰安
  taian: [
    ['attr_3', 'attractions', '岱庙', 'Dai Temple'],
    ['attr_4', 'attractions', '十八盘', 'Eighteen Bends'],
    ['cul_1', 'culture', '封禅大典演出', 'Fengshan ceremony show'],
    ['food_3', 'food', '泰山赤鳞鱼', 'Taishan red-scale fish'],
    ['shop_1', 'shopping', '泰山玉', 'Taishan jade']
  ],
  jining: [
    ['attr_3', 'attractions', '水泊梁山', 'Liangshan'],
    ['attr_4', 'attractions', '尼山圣境', 'Nishan Sacred Land'],
    ['cul_1', 'culture', '祭孔乐舞', 'Confucius memorial music and dance'],
    ['food_3', 'food', '孔府糕点', 'Confucian mansion pastries'],
    ['shop_1', 'shopping', '楷雕工艺品', 'Kaimu wood carvings'],
    ['attr_5', 'attractions', '南阳古镇', 'Nanyang Ancient Town']
  ],
  // 5 大同
  datong: [
    ['attr_3', 'attractions', '华严寺', 'Huayan Temple'],
    ['attr_4', 'attractions', '大同古城墙', 'Datong city wall'],
    ['cul_1', 'culture', '大同铜器制作', 'Datong copperware craft'],
    ['food_3', 'food', '大同黄糕', 'Datong yellow millet cake'],
    ['shop_1', 'shopping', '大同煤雕', 'Datong coal carving'],
    ['attr_5', 'attractions', '善化寺', 'Shanhua Temple']
  ],
  jinzhong: [
    ['attr_3', 'attractions', '绵山', 'Mianshan Mountain'],
    ['attr_4', 'attractions', '双林寺', 'Shuanglin Temple'],
    ['cul_1', 'culture', '又见平遥情境剧', '"See Pingyao Again" theatre'],
    ['food_3', 'food', '平遥碗托', 'Pingyao wantuo noodles'],
    ['shop_1', 'shopping', '平遥推光漆器', 'Pingyao lacquerware'],
    // 介休片区新增：子推馍（绵山/介休一带清明寒食习俗面塑，纪念介子推，与绵山同日）
    ['food_4', 'food', '子推馍', 'Zitui steamed bun']
  ],
  xinzhou: [
    ['attr_3', 'attractions', '芦芽山', 'Luya Mountain'],
    ['attr_4', 'attractions', '菩萨顶', 'Pusa Ding'],
    ['cul_1', 'culture', '五台山佛乐', 'Wutai Buddhist music'],
    ['food_3', 'food', '代县熬鱼', 'Daixian braised fish'],
    ['shop_1', 'shopping', '台蘑干货', 'Dried Tai mushrooms']
  ],
  // 8 烟台
  yantai: [
    ['attr_3', 'attractions', '烟台山', 'Yantai Hill'],
    ['attr_4', 'attractions', '张裕酒文化博物馆', 'Changyu Wine Culture Museum'],
    ['cul_1', 'culture', '八仙过海传说', 'Legend of the Eight Immortals'],
    ['food_3', 'food', '烟台鲅鱼水饺', 'Yantai mackerel dumplings'],
    ['shop_1', 'shopping', '张裕葡萄酒', 'Changyu wine']
  ],
  // 9 威海
  weihai: [
    ['attr_3', 'attractions', '成山头', 'Chengshan Cape'],
    ['attr_4', 'attractions', '华夏城', 'Huaxia City'],
    ['cul_1', 'culture', '甲午海战纪念', 'Naval Battle of 1894 memorial'],
    ['food_3', 'food', '威海清汤海参', 'Weihai sea cucumber soup'],
    ['shop_1', 'shopping', '威海渔具', 'Weihai fishing tackle']
  ],
  // 10 舟山
  zhoushan: [
    ['attr_3', 'attractions', '东极岛', 'Dongji Island'],
    ['attr_4', 'attractions', '桃花岛', 'Taohua Island'],
    ['cul_1', 'culture', '普陀观音文化', 'Putuo Guanyin culture'],
    ['food_3', 'food', '舟山带鱼', 'Zhoushan hairtail'],
    ['shop_1', 'shopping', '舟山海鲜干货', 'Zhoushan dried seafood']
  ],
  // 11 嘉兴
  jiaxing: [
    ['attr_3', 'attractions', '南湖红船', 'South Lake red boat'],
    ['attr_4', 'attractions', '月河历史街区', 'Yuehe historic district'],
    ['cul_1', 'culture', '乌镇戏剧节', 'Wuzhen Theatre Festival'],
    ['food_3', 'food', '嘉兴酱鸭', 'Jiaxing braised duck'],
    ['shop_1', 'shopping', '五芳斋粽子', 'Wufangzhai zongzi']
  ],
  // 12 湖州
  huzhou: [
    ['attr_3', 'attractions', '安吉竹博园', 'Anji Bamboo Expo Park'],
    ['attr_4', 'attractions', '下渚湖湿地', 'Xiazhu Lake wetland'],
    ['cul_1', 'culture', '湖笔制作', 'Hu writing brush making'],
    ['food_3', 'food', '湖州千张包', 'Huzhou tofu-sheet parcel'],
    ['shop_1', 'shopping', '湖笔', 'Hu writing brushes']
  ],
  // 13 温州
  wenzhou: [
    ['attr_3', 'attractions', '江心屿', 'Jiangxin Island'],
    ['attr_4', 'attractions', '泰顺廊桥', 'Taishun covered bridges'],
    ['cul_1', 'culture', '温州鼓词', 'Wenzhou guci storytelling'],
    ['food_3', 'food', '温州瘦肉丸', 'Wenzhou lean-meat balls'],
    ['shop_1', 'shopping', '瓯窑瓷器', 'Ou kiln porcelain']
  ],
  nanping: [
    ['attr_3', 'attractions', '下梅古村', 'Xiamei ancient village'],
    ['attr_4', 'attractions', '大红袍景区', 'Da Hong Pao scenic area'],
    ['cul_1', 'culture', '武夷茶艺', 'Wuyi tea ceremony'],
    ['food_3', 'food', '武夷笋干', 'Wuyi dried bamboo shoots'],
    ['shop_1', 'shopping', '武夷岩茶', 'Wuyi rock tea']
  ],
  // 15 福州
  fuzhou: [
    ['attr_3', 'attractions', '上下杭', 'Shangxiahang historic quarter'],
    ['attr_4', 'attractions', '平潭岛', 'Pingtan Island'],
    ['cul_1', 'culture', '闽剧', 'Min opera'],
    ['food_3', 'food', '福州肉燕', 'Fuzhou rouyan dumplings'],
    ['shop_1', 'shopping', '寿山石雕', 'Shoushan stone carvings']
  ],
  // 16 宜昌
  yichang: [
    ['attr_3', 'attractions', '三峡人家', 'Sanxia Renjia scenic area'],
    ['attr_4', 'attractions', '清江画廊', 'Qingjiang Gallery'],
    ['cul_1', 'culture', '三峡船工号子', 'Three Gorges boatmen chants'],
    ['food_3', 'food', '宜昌萝卜饺子', 'Yichang radish dumplings'],
    ['shop_1', 'shopping', '三峡奇石', 'Three Gorges viewing stones']
  ],
  // 18 恩施
  enshi: [
    ['attr_3', 'attractions', '鹿院坪', 'Luyuanping valley'],
    ['attr_4', 'attractions', '屏山峡谷', 'Pingshan Gorge'],
    ['cul_1', 'culture', '土家摆手舞', 'Tujia hand-waving dance'],
    ['food_3', 'food', '恩施油茶汤', 'Enshi oil-tea soup'],
    ['shop_1', 'shopping', '恩施玉露茶', 'Enshi Yulu tea']
  ],
  // 20 北海
  beihai: [
    ['attr_3', 'attractions', '北海老街', 'Beihai old street'],
    ['attr_4', 'attractions', '冠头岭', 'Guantouling headland'],
    ['cul_1', 'culture', '疍家水上人家文化', 'Tanka boat-dweller culture'],
    ['food_3', 'food', '北海虾饼', 'Beihai shrimp cakes'],
    ['shop_1', 'shopping', '南珠', 'South Sea pearls']
  ],
  // 22 珠海
  zhuhai: [
    ['attr_3', 'attractions', '长隆海洋王国', 'Chimelong Ocean Kingdom'],
    ['attr_4', 'attractions', '圆明新园', 'New Yuanming Palace'],
    ['cul_1', 'culture', '珠海大剧院', 'Zhuhai Grand Theatre'],
    ['food_3', 'food', '珠海膏蟹', 'Zhuhai mud crab'],
    ['shop_1', 'shopping', '横琴免税购物', 'Hengqin duty-free shopping']
  ],
  // 23 佛山
  foshan: [
    ['attr_3', 'attractions', '清晖园', 'Qinghui Garden'],
    ['attr_4', 'attractions', '西樵山', 'Xiqiao Mountain'],
    ['cul_1', 'culture', '佛山武术与醒狮', 'Foshan kung fu and lion dance'],
    ['food_3', 'food', '顺德鱼生', 'Shunde fish sashimi'],
    ['shop_1', 'shopping', '石湾陶瓷', 'Shiwan ceramics']
  ],
  // 24 汕头
  shantou: [
    ['attr_3', 'attractions', '礐石风景区', 'Queshi scenic area'],
    ['attr_4', 'attractions', '陈慈黉故居', 'Chen Cihong Residence'],
    ['cul_1', 'culture', '潮剧', 'Teochew opera'],
    ['food_3', 'food', '潮汕粿条', 'Chaoshan rice-noodle soup'],
    ['shop_1', 'shopping', '潮汕工夫茶具', 'Chaoshan gongfu tea set']
  ],
  // 25 肇庆
  zhaoqing: [
    ['attr_3', 'attractions', '宋城墙', 'Song dynasty city wall'],
    ['attr_4', 'attractions', '阅江楼', 'Yuejiang Tower'],
    ['cul_1', 'culture', '端砚制作', 'Duan inkstone making'],
    ['food_3', 'food', '肇庆牛杂', 'Zhaoqing beef offal'],
    ['shop_1', 'shopping', '端砚', 'Duan inkstones']
  ],
  // 26 韶关
  shaoguan: [
    ['attr_3', 'attractions', '珠玑古巷', 'Zhuji ancient lane'],
    ['attr_4', 'attractions', '乳源大峡谷', 'Ruyuan Grand Canyon'],
    ['cul_1', 'culture', '禅宗六祖文化', 'Sixth Patriarch Zen culture'],
    ['food_3', 'food', '南雄板鸭', 'Nanxiong pressed duck'],
    ['shop_1', 'shopping', '韶关灵芝', 'Shaoguan lingzhi mushroom']
  ],
  // 27 郴州
  chenzhou: [
    ['attr_3', 'attractions', '莽山', 'Mangshan Mountain'],
    ['attr_4', 'attractions', '仰天湖草原', 'Yangtian Lake grassland'],
    ['cul_1', 'culture', '湘昆', 'Xiang Kunqu opera'],
    ['food_3', 'food', '郴州血鸭', 'Chenzhou blood duck'],
    ['shop_1', 'shopping', '东江鱼干', 'Dongjiang dried fish']
  ],
  // 28 衡阳
  hengyang: [
    ['attr_3', 'attractions', '南岳索道', 'Nanyue cableway'],
    ['attr_4', 'attractions', '石鼓书院', 'Shigu Academy'],
    ['cul_1', 'culture', '南岳庙会', 'Nanyue temple fair'],
    ['food_3', 'food', '衡阳唆螺', 'Hengyang river snails'],
    ['shop_1', 'shopping', '南岳云雾茶', 'Nanyue cloud-mist tea']
  ],
  // 29 岳阳
  yueyang: [
    ['attr_3', 'attractions', '屈子祠', 'Qu Yuan Temple'],
    ['attr_4', 'attractions', '张谷英村', 'Zhangguying village'],
    ['cul_1', 'culture', '端午龙舟', 'Dragon boat racing'],
    ['food_3', 'food', '岳阳虾饼', 'Yueyang shrimp cakes'],
    ['shop_1', 'shopping', '君山银针茶', 'Junshan silver-needle tea']
  ],
  // 30 张掖
  zhangye: [
    ['attr_3', 'attractions', '大佛寺', 'Giant Buddha Temple'],
    ['attr_4', 'attractions', '平山湖大峡谷', 'Pingshan Lake Grand Canyon'],
    ['cul_1', 'culture', '裕固族风情', 'Yugur ethnic culture'],
    ['food_3', 'food', '张掖牛肉小饭', 'Zhangye beef rice bowl'],
    ['shop_1', 'shopping', '张掖葡萄酒', 'Zhangye wine']
  ],
  // 31 嘉峪关
  jiayuguan: [
    ['attr_3', 'attractions', '长城第一墩', 'First Pier of the Great Wall'],
    ['attr_4', 'attractions', '紫轩葡萄酒庄园', 'Zixuan Wine Chateau'],
    ['cul_1', 'culture', '长城边塞文化', 'Great Wall frontier culture'],
    ['food_3', 'food', '嘉峪关炒炮', 'Jiayuguan fried noodle rolls'],
    ['shop_1', 'shopping', '夜光杯', 'Luminous jade cups']
  ],
  // 32 天水
  tianshui: [
    ['attr_3', 'attractions', '仙人崖', 'Xianren Cliff'],
    ['attr_4', 'attractions', '南郭寺', 'Nanguo Temple'],
    ['cul_1', 'culture', '伏羲祭典', 'Fuxi memorial ceremony'],
    ['food_3', 'food', '天水麻辣烫', 'Tianshui malatang'],
    ['shop_1', 'shopping', '天水雕漆', 'Tianshui carved lacquerware']
  ],
  // 33 吐鲁番
  turpan: [
    ['attr_3', 'attractions', '坎儿井', 'Karez underground canals'],
    ['attr_4', 'attractions', '高昌故城', 'Gaochang ancient city'],
    ['cul_1', 'culture', '十二木卡姆', 'Twelve Muqam music'],
    ['food_3', 'food', '吐鲁番烤包子', 'Turpan samsa'],
    ['shop_1', 'shopping', '吐鲁番葡萄干', 'Turpan raisins']
  ],
  // 34 阿勒泰
  altay: [
    ['attr_3', 'attractions', '白哈巴村', 'Baihaba village'],
    ['attr_4', 'attractions', '五彩滩', 'Colorful Beach'],
    ['cul_1', 'culture', '图瓦人文化', 'Tuva culture'],
    ['food_3', 'food', '阿勒泰冷水鱼', 'Altay cold-water fish'],
    ['shop_1', 'shopping', '阿勒泰宝石', 'Altay gemstones']
  ],
  // 35 延安
  yanan: [
    ['attr_3', 'attractions', '杨家岭', 'Yangjialing'],
    ['attr_4', 'attractions', '黄河壶口瀑布', 'Hukou Waterfall'],
    ['cul_1', 'culture', '安塞腰鼓', 'Ansai waist-drum dance'],
    ['food_3', 'food', '延安洋芋擦擦', 'Yanan grated potato'],
    ['shop_1', 'shopping', '延安红枣', 'Yanan red dates']
  ],
  // 36 日喀则
  shigatse: [
    ['attr_3', 'attractions', '江孜宗山', 'Gyantse Dzong'],
    ['attr_4', 'attractions', '白居寺', 'Pelkor Chode Monastery'],
    ['cul_1', 'culture', '藏戏', 'Tibetan opera'],
    ['food_3', 'food', '日喀则青稞饼', 'Shigatse barley cakes'],
    ['shop_1', 'shopping', '藏毯', 'Tibetan carpets']
  ],
  baoshan: [
    ['attr_3', 'attractions', '火山地质公园', 'Volcano Geopark'],
    ['attr_4', 'attractions', '银杏村', 'Ginkgo Village'],
    ['cul_1', 'culture', '腾冲皮影戏', 'Tengchong shadow puppetry'],
    ['food_3', 'food', '腾冲土锅子', 'Tengchong clay-pot stew'],
    ['shop_1', 'shopping', '腾冲翡翠', 'Tengchong jade']
  ],
  // 38 安顺
  anshun: [
    ['attr_3', 'attractions', '天龙屯堡', 'Tianlong Tunpu'],
    ['attr_4', 'attractions', '格凸河', 'Getu River'],
    ['cul_1', 'culture', '屯堡地戏', 'Tunpu ground opera'],
    ['food_3', 'food', '安顺破酥包', 'Anshun flaky buns'],
    ['shop_1', 'shopping', '安顺蜡染', 'Anshun batik']
  ],
  qiandongnan: [
    ['attr_3', 'attractions', '肇兴侗寨', 'Zhaoxing Dong village'],
    ['attr_4', 'attractions', '云台山', 'Yuntai Mountain'],
    ['cul_1', 'culture', '苗族银饰锻造', 'Miao silver forging'],
    ['food_3', 'food', '侗家腌鱼', 'Dong pickled fish'],
    ['shop_1', 'shopping', '苗族刺绣', 'Miao embroidery']
  ],
  // 40 铜仁
  tongren: [
    ['attr_3', 'attractions', '九龙洞', 'Jiulong Cave'],
    ['attr_4', 'attractions', '苗王城', 'Miao King City'],
    ['cul_1', 'culture', '傩戏', 'Nuo opera'],
    ['food_3', 'food', '铜仁锅巴粉', 'Tongren crispy rice noodles'],
    ['shop_1', 'shopping', '梵净山翠峰茶', 'Fanjingshan green tea']
  ],
  weifang: [
    ['attr_3', 'attractions', '十笏园', 'Shihu Garden'],
    ['attr_4', 'attractions', '沂山', 'Yishan Mountain'],
    ['cul_1', 'culture', '潍坊风筝制作', 'Weifang kite making'],
    ['food_3', 'food', '潍坊杠子头火烧', 'Weifang gangzitou bread'],
    ['shop_1', 'shopping', '杨家埠木版年画', 'Yangjiabu woodblock print']
  ],
  yibin: [
    ['attr_3', 'attractions', '兴文石海', 'Xingwen Stone Sea'],
    ['attr_4', 'attractions', '蜀南竹海观海楼', 'Bamboo Sea Viewing Tower'],
    ['cul_1', 'culture', '五粮液酒文化', 'Wuliangye liquor culture'],
    ['food_3', 'food', '宜宾芽菜', 'Yibin pickled greens'],
    ['shop_1', 'shopping', '宜宾竹工艺品', 'Yibin bamboo crafts']
  ],

  hulunbuir: [
    ['attr_3', 'attractions', '满洲里国门景区', 'Manzhouli Gate Scenic Area'],
    ['attr_4', 'attractions', '满洲里套娃广场', 'Manzhouli Matryoshka Square'],
    ['cul_1', 'culture', '草原篝火晚会', 'Grassland Bonfire Party'],
    ['food_3', 'food', '扎赉诺尔白鱼', 'Zalainuoer white fish'],
    ['shop_1', 'shopping', '满洲里中俄互市贸易区', 'Manzhouli Sino-Russian Trade Zone'],
    ['attr_5', 'attractions', '扎赉诺尔猛犸旅游区', 'Zalainuoer Mammoth Park'],
    ['cul_2', 'culture', '蒙古族那达慕', 'Mongolian Naadam Festival'],
    ['cul_3', 'culture', '俄罗斯族民俗歌舞', 'Russian ethnic folk dance']
  ],
  yichun: [
    ['attr_3', 'attractions', '嘉荫恐龙国家地质公园', 'Jiayin Dinosaur National Geopark'],
    ['cul_1', 'culture', '鄂伦春族民俗', 'Oroqen ethnic culture'],
    ['food_3', 'food', '伊春黑木耳', 'Yichun black fungus'],
    ['shop_1', 'shopping', '林都山特产市场', 'Forest specialty market'],
    ['attr_5', 'attractions', '金山鹿苑', 'Jinshan Deer Park'],
    ['food_4', 'food', '铁锅炖江鱼', 'Iron-pot river fish stew']
  ],
  qiannan: [
    ['attr_3', 'attractions', '荔波大七孔', 'Libo Great Seven Arches'],
    ['attr_4', 'attractions', '平塘甲茶景区', 'Pingtang Jiacha Scenic Area'],
    ['cul_1', 'culture', '布依族蜡染', 'Buyei batik craft'],
    ['food_3', 'food', '瑶山土鸡', 'Yaoshan free-range chicken'],
    ['shop_1', 'shopping', '荔波蜜柚', 'Libo honey pomelo'],
    ['attr_5', 'attractions', '荔波水春河漂流', 'Libo Shuichun River Rafting'],
    ['attr_6', 'attractions', '茂兰喀斯特森林', 'Maolan Karst Forest'],
    ['cul_2', 'culture', '水族马尾绣', 'Shui ethnic horsehair embroidery']
  ],
  qianxinan: [
    ['attr_3', 'attractions', '贞丰双乳峰', 'Zhenfeng Twin Peaks'],
    ['attr_4', 'attractions', '万峰湖', 'Wanfeng Lake'],
    ['cul_1', 'culture', '布依族八音坐唱', 'Buyei Bayin seated singing'],
    ['food_3', 'food', '贞丰糯米饭', 'Zhenfeng glutinous rice'],
    ['shop_1', 'shopping', '兴义薏仁米', 'Xingyi coix seed'],
    ['attr_5', 'attractions', '北盘江大峡谷', 'Beipan River Grand Canyon']
  ],
  macau: [
    ['attr_3', 'attractions', '妈阁庙', 'A-Ma Temple'],
    ['attr_4', 'attractions', '澳门塔', 'Macau Tower'],
    ['cul_1', 'culture', '澳门历史城区', 'Historic Centre of Macau'],
    ['food_3', 'food', '马介休球', 'Bacalau croquette'],
    ['shop_1', 'shopping', '澳门手信一条街', 'Macau souvenir street'],
    ['cul_2', 'culture', '土生葡人文化探访', 'Macanese (Portuguese-descendant) culture walk']
  ],
  chongzuo: [
    ['attr_3', 'attractions', '硕龙镇', 'Shuolong Town'],
    ['attr_4', 'attractions', '花山岩画', 'Huashan Rock Art'],
    ['cul_1', 'culture', '壮族歌圩', 'Zhuang folk song fair'],
    ['food_3', 'food', '崇左烤乳猪', 'Chongzuo roast suckling pig'],
    ['shop_1', 'shopping', '壮锦织造', 'Zhuang brocade weaving'],
    ['attr_5', 'attractions', '凭祥友谊关', 'Friendship Pass'],
    ['cul_2', 'culture', '壮族天琴表演', 'Zhuang Tianqin lute performance']
  ],
  baise: [
    ['attr_3', 'attractions', '大石围天坑群', 'Dashiwei Tiankeng Sinkholes'],
    ['attr_4', 'attractions', '旧州古镇', 'Jiuzhou Ancient Town'],
    ['cul_1', 'culture', '壮族绣球', 'Zhuang embroidered ball'],
    ['food_3', 'food', '乐业土鸡', 'Leye free-range chicken'],
    ['shop_1', 'shopping', '百色芒果干', 'Dried Baise mango'],
    ['attr_5', 'attractions', '乐业罗妹莲花洞', 'Leye Luomei Lotus Cave']
  ],
  qingyuan: [
    ['attr_3', 'attractions', '千年瑶寨', 'Millennium Yao Village'],
    ['attr_4', 'attractions', '连州慧光塔', 'Lianzhou Huiguang Pagoda'],
    ['cul_1', 'culture', '瑶族长鼓舞', 'Yao long-drum dance'],
    ['food_3', 'food', '瑶族长桌宴', 'Yao long-table feast'],
    ['shop_1', 'shopping', '连南瑶绣', 'Liannan Yao embroidery'],
    ['attr_5', 'attractions', '清远飞来湖湿地', 'Qingyuan Feilai Lake Wetland'],
    ['attr_6', 'attractions', '广东瑶族博物馆', 'Guangdong Yao Museum']
  ],
  liangshan: [
    ['attr_3', 'attractions', '泸沽湖', 'Lugu Lake'],
    ['attr_4', 'attractions', '泸沽湖里格半岛', 'Lugu Lake Lige Peninsula'],
    ['cul_1', 'culture', '彝族火把节', 'Yi Torch Festival'],
    ['food_3', 'food', '泸沽湖蒸汽石锅鱼', 'Lugu Lake stone-pot fish'],
    ['shop_1', 'shopping', '彝族漆器', 'Yi lacquerware'],
    ['attr_5', 'attractions', '螺髻九十九里温泉', 'Luoji 99-Li Hot Springs']
  ],
  ordos: [
    ['attr_3', 'attractions', '康巴什新区', 'Kangbashi New Town'],
    ['attr_4', 'attractions', '鄂尔多斯博物馆', 'Ordos Museum'],
    ['cul_1', 'culture', '蒙古族那达慕', 'Mongolian Naadam'],
    ['food_3', 'food', '烤全羊', 'Roast whole lamb'],
    ['shop_1', 'shopping', '鄂尔多斯羊绒', 'Ordos cashmere'],
    ['attr_5', 'attractions', '库布齐沙漠', 'Kubuqi Desert']
  ]
};
