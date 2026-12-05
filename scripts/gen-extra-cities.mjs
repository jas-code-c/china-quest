// scripts/gen-extra-cities.mjs
// 生成「扩充 40 个热门旅游城市」的路线数据 + 中英文案。
// 产物：
//   1) data/cities-extra.js   —— RAW_ROUTES 形状的 40 条路线（3 天 9 条目）
//   2) messages/zh.json / messages/en.json —— 注入 route_<id>_city / _name / _desc 与条目文案
// 其余语种由 utils/i18n.js 的「目标→en→zh→key」兜底链自动回退英文。
// 幂等：可重复运行，不会产生重复 key。
//
// 数据来源：CITIES（每城 4 条基座）+ EXTRA（scripts/extra-items.mjs，每城补 5 条）
//   => 每城 9 条：4 景点 + 3 美食 + 1 文化 + 1 购物，分布在 3 天。
//
// 用法： node scripts/gen-extra-cities.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EXTRA } from './extra-items.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

// id, zh 城市, en 城市, region, difficulty, main[], sub[], 中文路线名, 英文路线名, 中文简介, 英文简介, [条目...]
// 条目： [suffix, type, 中文, 英文]
const CITIES = [
  ['leshan', '乐山', 'Leshan', 'xinan', 'level_easy', ['nature', 'history'], ['mountain', 'relic', 'snack', 'folk'],
    '乐山 · 大佛与峨眉', 'Leshan · Buddha & Emei',
    '乐山大佛与峨眉山一线，山、佛、江与川味小吃。', 'The Giant Buddha and Mount Emei, with rivers, temples and Sichuan snacks.',
    [['attr_1', 'attractions', '乐山大佛', 'Leshan Giant Buddha'],
     ['food_1', 'food', '跷脚牛肉', 'Qiaojiao beef'],
     ['attr_2', 'attractions', '峨眉山金顶', 'Emei Golden Summit'],
     ['food_2', 'food', '甜皮鸭', 'Sweet-skin duck']]],

  ['taian', '泰安', "Tai'an", 'huadong', 'level_medium', ['nature', 'history'], ['mountain', 'relic', 'snack', 'folk'],
    '泰安 · 泰山日出', "Tai'an · Mount Tai Sunrise",
    '五岳之首泰山，夜爬看日出，岱庙与红门古道。', 'Climb Mount Tai by night for sunrise, plus Dai Temple and the Red Gate trail.',
    [['attr_1', 'attractions', '红门古道', 'Red Gate Trail'],
     ['food_1', 'food', '泰山豆腐宴', 'Taishan tofu feast'],
     ['attr_2', 'attractions', '玉皇顶', 'Jade Emperor Peak'],
     ['food_2', 'food', '泰山煎饼', 'Taishan pancake']]],

  ['jining', '济宁', 'Jining', 'huadong', 'level_medium', ['history', 'culture'], ['gudu', 'relic', 'calligraphy', 'folk'],
    '济宁 · 孔孟故里', 'Jining · Land of Confucius & Mencius',
    '孔庙孔林与微山湖、水泊梁山，儒家文化与水浒故里。', 'Confucian temples, Weishan Lake and Liangshan, home of the Water Margin.',
    [['attr_1', 'attractions', '三孔（孔庙孔府孔林）', 'Three Confucian Sites'],
     ['food_1', 'food', '孔府菜', 'Confucian family cuisine'],
     ['attr_2', 'attractions', '微山湖', 'Weishan Lake'],
     ['food_2', 'food', '济宁甏肉干饭', 'Jining braised pork rice']]],

  ['datong', '大同', 'Datong', 'huabei', 'level_easy', ['history', 'culture'], ['relic', 'gudu', 'noodle', 'folk'],
    '大同 · 云冈石窟', 'Datong · Yungang Grottoes',
    '云冈石窟与悬空寺，北魏石窟艺术与边塞古城。', 'Yungang Grottoes and the Hanging Temple, Northern Wei cave art and a frontier town.',
    [['attr_1', 'attractions', '云冈石窟', 'Yungang Grottoes'],
     ['food_1', 'food', '大同刀削面', 'Datong knife-cut noodles'],
     ['attr_2', 'attractions', '悬空寺', 'Hanging Temple'],
     ['food_2', 'food', '羊杂汤', 'Lamb offal soup']]],

  ['jinzhong', '晋中', 'Jinzhong', 'huabei', 'level_medium', ['history', 'culture'], ['gudu', 'relic', 'snack', 'market'],
    '晋中 · 晋商古城', 'Jinzhong · Jin Merchant Cities',
    '平遥古城与乔家大院、绵山，晋商票号与明清古建。', 'Pingyao old town, Qiao family mansion and Mianshan, the Jin merchant legacy.',
    [['attr_1', 'attractions', '平遥古城', 'Pingyao Ancient City'],
     ['food_1', 'food', '平遥牛肉', 'Pingyao beef'],
     ['attr_2', 'attractions', '乔家大院', 'Qiao Family Mansion'],
     ['food_2', 'food', '栲栳栳', 'Kaolaolao noodles']]],

  ['xinzhou', '忻州', 'Xinzhou', 'huabei', 'level_medium', ['nature', 'culture'], ['mountain', 'folk', 'tea', 'snack'],
    '忻州 · 五台圣境', 'Xinzhou · Mount Wutai Sanctuary',
    '五台山与雁门关、芦芽山，佛教名山与边塞雄关。', 'Mount Wutai, Yanmen Pass and Luya Mountain: Buddhist peaks and frontier gates.',
    [['attr_1', 'attractions', '五台山显通寺', 'Xiantong Temple'],
     ['food_1', 'food', '台蘑素斋', 'Mushroom vegetarian'],
     ['attr_2', 'attractions', '雁门关', 'Yanmen Pass'],
     ['food_2', 'food', '忻州莜面', 'Xinzhou oat noodles']]],

  ['yantai', '烟台', 'Yantai', 'huadong', 'level_easy', ['nature', 'food'], ['coast', 'snack', 'market', 'cultural'],
    '烟台 · 海岸与蓬莱', 'Yantai · Coast & Penglai',
    '海滨城市，蓬莱阁、长岛与葡萄酒庄。', 'A coastal city with Penglai Pavilion, islands and wineries.',
    [['attr_1', 'attractions', '蓬莱阁', 'Penglai Pavilion'],
     ['food_1', 'food', '烟台焖子', 'Yantai menzi'],
     ['attr_2', 'attractions', '长岛', 'Changdao island'],
     ['food_2', 'food', '海鲜大咖', 'Seafood platter']]],

  ['weihai', '威海', 'Weihai', 'huadong', 'level_easy', ['nature', 'food'], ['coast', 'snack', 'market', 'cultural'],
    '威海 · 环海路', 'Weihai · Coastal Road',
    '干净的海滨小城，环海路、刘公岛与海鲜。', 'A tidy seaside town with coastal road, Liugong Island and seafood.',
    [['attr_1', 'attractions', '刘公岛', 'Liugong Island'],
     ['food_1', 'food', '威海海鲜', 'Weihai seafood'],
     ['attr_2', 'attractions', '环海路', 'Coastal road'],
     ['food_2', 'food', '鲅鱼饺子', 'Mackerel dumplings']]],

  ['zhoushan', '舟山', 'Zhoushan', 'huadong', 'level_easy', ['nature', 'culture'], ['coast', 'folk', 'snack', 'market'],
    '舟山 · 普陀海天', 'Zhoushan · Putuo',
    '群岛之城，普陀山观音道场与东海渔场。', 'An archipelago with Putuo Buddhist island and East Sea fisheries.',
    [['attr_1', 'attractions', '普陀山', 'Mount Putuo'],
     ['food_1', 'food', '舟山海鲜面', 'Seafood noodles'],
     ['attr_2', 'attractions', '朱家尖', 'Zhujiajian'],
     ['food_2', 'food', '梭子蟹', 'Swimming crab']]],

  ['jiaxing', '嘉兴', 'Jiaxing', 'huadong', 'level_easy', ['culture', 'food'], ['gudu', 'snack', 'folk', 'market'],
    '嘉兴 · 乌镇水乡', 'Jiaxing · Wuzhen Water Town',
    '江南水乡，乌镇、西塘与南湖红船。', 'Jiangnan water towns: Wuzhen, Xitang and South Lake.',
    [['attr_1', 'attractions', '乌镇', 'Wuzhen'],
     ['food_1', 'food', '嘉兴粽子', 'Jiaxing zongzi'],
     ['attr_2', 'attractions', '西塘', 'Xitang'],
     ['food_2', 'food', '南湖菱', 'South Lake water chestnut']]],

  ['huzhou', '湖州', 'Huzhou', 'huadong', 'level_easy', ['nature', 'culture'], ['mountain', 'tea', 'gudu', 'folk'],
    '湖州 · 莫干山', 'Huzhou · Moganshan',
    '太湖边的竹海与莫干山民宿，南浔古镇。', 'Bamboo hills and Moganshan guesthouses by Taihu, plus Nanxun old town.',
    [['attr_1', 'attractions', '莫干山', 'Moganshan'],
     ['food_1', 'food', '湖州大馄饨', 'Huzhou wonton'],
     ['attr_2', 'attractions', '南浔古镇', 'Nanxun'],
     ['food_2', 'food', '太湖银鱼', 'Taihu icefish']]],

  ['wenzhou', '温州', 'Wenzhou', 'huadong', 'level_easy', ['nature'], ['mountain', 'coast', 'snack', 'folk'],
    '温州 · 雁荡山水', 'Wenzhou · Yandang',
    '雁荡山奇峰飞瀑，楠溪江古村落。', "Yandang's peaks and waterfalls, ancient villages along Nanxi River.",
    [['attr_1', 'attractions', '雁荡山', 'Yandang Mountain'],
     ['food_1', 'food', '温州鱼丸', 'Wenzhou fish balls'],
     ['attr_2', 'attractions', '楠溪江', 'Nanxi River'],
     ['food_2', 'food', '灯盏糕', 'Dengzhan cake']]],

  ['nanping', '南平', 'Nanping', 'huadong', 'level_medium', ['nature', 'culture'], ['mountain', 'tea', 'folk'],
    '南平 · 武夷山水', 'Nanping · Wuyi Landscapes',
    '武夷山九曲溪与下梅古村、和平古镇，丹霞山水与岩茶。', 'Wuyi Nine-Bend River, Xiamei village and Heping old town, Danxia cliffs and rock tea.',
    [['attr_1', 'attractions', '九曲溪', 'Nine-Bend River'],
     ['food_1', 'food', '武夷岩茶', 'Wuyi rock tea'],
     ['attr_2', 'attractions', '天游峰', 'Tianyou Peak'],
     ['food_2', 'food', '南平熏鹅', 'Nanping smoked goose']]],

  ['fuzhou', '福州', 'Fuzhou', 'huadong', 'level_easy', ['culture', 'food'], ['gudu', 'snack', 'folk', 'tea'],
    '福州 · 三坊七巷', 'Fuzhou · Three Lanes',
    '榕城古巷，三坊七巷与鼓山涌泉寺。', 'Banyan city lanes, Three Lanes and Seven Alleys, Gushan temple.',
    [['attr_1', 'attractions', '三坊七巷', 'Three Lanes and Seven Alleys'],
     ['food_1', 'food', '福州鱼丸', 'Fuzhou fish balls'],
     ['attr_2', 'attractions', '鼓山', 'Gushan'],
     ['food_2', 'food', '佛跳墙', 'Buddha Jumps Over the Wall']]],

  ['yichang', '宜昌', 'Yichang', 'huazhong', 'level_easy', ['nature'], ['mountain', 'karst', 'snack'],
    '宜昌 · 三峡大坝', 'Yichang · Three Gorges',
    '三峡门户，大坝、西陵峡与清江画廊。', 'Gateway to the Three Gorges: the dam, Xiling Gorge and Qingjiang.',
    [['attr_1', 'attractions', '三峡大坝', 'Three Gorges Dam'],
     ['food_1', 'food', '宜昌凉虾', 'Yichang liangxia'],
     ['attr_2', 'attractions', '西陵峡', 'Xiling Gorge'],
     ['food_2', 'food', '长江肥鱼', 'Yangtze fish']]],


  ['enshi', '恩施', 'Enshi', 'huazhong', 'level_medium', ['nature'], ['karst', 'mountain', 'folk', 'snack'],
    '恩施 · 大峡谷', 'Enshi · Grand Canyon',
    '喀斯特峡谷与土家村寨，清江山水。', 'Karst canyons, Tujia villages and the Qingjiang river.',
    [['attr_1', 'attractions', '恩施大峡谷', 'Enshi Grand Canyon'],
     ['food_1', 'food', '土家腊肉', 'Tujia cured pork'],
     ['attr_2', 'attractions', '腾龙洞', 'Tenglong Cave'],
     ['food_2', 'food', '合渣', 'Hezha']]],


  ['beihai', '北海', 'Beihai', 'huanan', 'level_easy', ['nature', 'food'], ['coast', 'snack', 'market', 'cultural'],
    '北海 · 涠洲岛', 'Beihai · Weizhou Island',
    '银滩与涠洲岛火山海岸，海鲜与骑楼老街。', 'Silver Beach, Weizhou volcanic coast, seafood and old arcade streets.',
    [['attr_1', 'attractions', '银滩', 'Silver Beach'],
     ['food_1', 'food', '北海海鲜', 'Beihai seafood'],
     ['attr_2', 'attractions', '涠洲岛', 'Weizhou Island'],
     ['food_2', 'food', '沙虫', 'Sandworm']]],


  ['zhuhai', '珠海', 'Zhuhai', 'huanan', 'level_easy', ['nature', 'food'], ['coast', 'snack', 'market', 'cultural'],
    '珠海 · 海岛与长隆', 'Zhuhai · Islands',
    '浪漫海滨城市，情侣路、外伶仃岛与海洋王国。', "A romantic coast: Lovers' Road, islands and the ocean park.",
    [['attr_1', 'attractions', '情侣路', "Lovers' Road"],
     ['food_1', 'food', '珠海海鲜', 'Zhuhai seafood'],
     ['attr_2', 'attractions', '外伶仃岛', 'Wailingding Island'],
     ['food_2', 'food', '横琴蚝', 'Hengqin oysters']]],

  ['foshan', '佛山', 'Foshan', 'huanan', 'level_easy', ['culture', 'food'], ['folk', 'ich', 'cantonese', 'snack'],
    '佛山 · 功夫与陶艺', 'Foshan · Kung Fu & Ceramics',
    '黄飞鸿与叶问故里，祖庙、南风古灶与顺德美食。', 'Home of kung fu masters, ancestral temple, kilns and Shunde food.',
    [['attr_1', 'attractions', '佛山祖庙', 'Foshan Ancestral Temple'],
     ['food_1', 'food', '顺德双皮奶', 'Shunde milk pudding'],
     ['attr_2', 'attractions', '南风古灶', 'Nanfeng Kiln'],
     ['food_2', 'food', '佛山盲公饼', 'Mangong cake']]],

  ['shantou', '汕头', 'Shantou', 'huanan', 'level_easy', ['food', 'culture'], ['cantonese', 'snack', 'nightmarket', 'folk'],
    '汕头 · 老城与牛肉', 'Shantou · Old Town & Beef',
    '潮汕美食之城，小公园骑楼与牛肉火锅。', 'A Chaoshan food city: arcade old town and beef hotpot.',
    [['attr_1', 'attractions', '小公园', 'Little Park'],
     ['food_1', 'food', '汕头牛肉火锅', 'Beef hotpot'],
     ['attr_2', 'attractions', "南澳岛", "Nan'ao Island"],
     ['food_2', 'food', '蚝烙', 'Oyster omelette']]],

  ['zhaoqing', '肇庆', 'Zhaoqing', 'huanan', 'level_easy', ['nature', 'culture'], ['karst', 'mountain', 'folk', 'snack'],
    '肇庆 · 七星岩', 'Zhaoqing · Seven Star Crags',
    '星湖七星岩与鼎湖山，端砚故里。', 'Star Lake, Dinghu Mountain and the home of Duan inkstones.',
    [['attr_1', 'attractions', '七星岩', 'Seven Star Crags'],
     ['food_1', 'food', '肇庆裹蒸粽', 'Zhaoqing zongzi'],
     ['attr_2', 'attractions', '鼎湖山', 'Dinghu Mountain'],
     ['food_2', 'food', '文㞧鲤', 'Wenqing carp']]],

  ['shaoguan', '韶关', 'Shaoguan', 'huanan', 'level_easy', ['nature'], ['mountain', 'folk', 'snack'],
    '韶关 · 丹霞山', 'Shaoguan · Danxia',
    '丹霞地貌命名地，赤壁丹崖与南华寺。', 'The type locality of Danxia landform, red cliffs and Nanhua Temple.',
    [['attr_1', 'attractions', '丹霞山', 'Mount Danxia'],
     ['food_1', 'food', '韶关酿豆腐', 'Stuffed tofu'],
     ['attr_2', 'attractions', '南华寺', 'Nanhua Temple'],
     ['food_2', 'food', '龙归冷水肚', 'Cold tripe']]],

  ['chenzhou', '郴州', 'Chenzhou', 'huazhong', 'level_easy', ['nature'], ['mountain', 'folk', 'snack'],
    '郴州 · 东江湖', 'Chenzhou · Dongjiang Lake',
    '雾漫小东江与高椅岭丹霞，莽山森林。', 'Misty Dongjiang, Gaoyiling Danxia and Mangshan forest.',
    [['attr_1', 'attractions', '东江湖', 'Dongjiang Lake'],
     ['food_1', 'food', '栖凤渡鱼粉', 'Fish noodles'],
     ['attr_2', 'attractions', '高椅岭', 'Gaoyiling'],
     ['food_2', 'food', '临武鸭', 'Linwu duck']]],

  ['hengyang', '衡阳', 'Hengyang', 'huazhong', 'level_medium', ['nature', 'culture'], ['mountain', 'folk', 'snack', 'tea'],
    '衡阳 · 南岳衡山', 'Hengyang · Mount Heng',
    '南岳衡山，祝融峰与南岳大庙。', 'Mount Heng, Zhurong Peak and the Grand Temple.',
    [['attr_1', 'attractions', '南岳大庙', 'Grand Temple'],
     ['food_1', 'food', '衡阳鱼粉', 'Hengyang fish noodles'],
     ['attr_2', 'attractions', '祝融峰', 'Zhurong Peak'],
     ['food_2', 'food', '衡东土菜', 'Hengdong dishes']]],

  ['yueyang', '岳阳', 'Yueyang', 'huazhong', 'level_easy', ['culture', 'nature'], ['gudu', 'snack', 'folk'],
    '岳阳 · 洞庭岳阳楼', 'Yueyang · Dongting & Tower',
    '岳阳楼与洞庭湖，君山岛与湖鲜。', 'Yueyang Tower on Dongting Lake, Junshan island and lake fish.',
    [['attr_1', 'attractions', '岳阳楼', 'Yueyang Tower'],
     ['food_1', 'food', '洞庭银鱼', 'Dongting icefish'],
     ['attr_2', 'attractions', '君山岛', 'Junshan Island'],
     ['food_2', 'food', '岳阳烧烤', 'Yueyang barbecue']]],

  ['zhangye', '张掖', 'Zhangye', 'xibei', 'level_easy', ['nature'], ['desert', 'mountain', 'snack'],
    '张掖 · 七彩丹霞', 'Zhangye · Rainbow Danxia',
    '七彩丹霞与马蹄寺，河西走廊绿洲。', 'Rainbow Danxia, Mati Temple and a Hexi Corridor oasis.',
    [['attr_1', 'attractions', '七彩丹霞', 'Rainbow Danxia'],
     ['food_1', 'food', '张掖搓鱼面', 'Cuoyu noodles'],
     ['attr_2', 'attractions', '马蹄寺', 'Mati Temple'],
     ['food_2', 'food', '临泽小枣', 'Linze dates']]],

  ['jiayuguan', '嘉峪关', 'Jiayuguan', 'xibei', 'level_easy', ['history'], ['relic', 'desert', 'gudu', 'snack'],
    '嘉峪关 · 天下第一关', 'Jiayuguan · Great Wall Pass',
    '明长城西端雄关，城楼与戈壁长城。', 'The western pass of the Ming Great Wall amid the Gobi.',
    [['attr_1', 'attractions', '嘉峪关关城', 'Jiayuguan Pass'],
     ['food_1', 'food', '嘉峪关烤肉', 'Grilled lamb'],
     ['attr_2', 'attractions', '悬壁长城', 'Overhanging Great Wall'],
     ['food_2', 'food', '糊锅', 'Huguo stew']]],

  ['tianshui', '天水', 'Tianshui', 'xibei', 'level_easy', ['history', 'culture'], ['relic', 'museum', 'noodle', 'folk'],
    '天水 · 麦积山石窟', 'Tianshui · Maijishan',
    '麦积山泥塑石窟与伏羲庙，陇上江南。', 'Maijishan clay grottoes, Fuxi Temple and green Gansu.',
    [['attr_1', 'attractions', '麦积山石窟', 'Maijishan Grottoes'],
     ['food_1', 'food', '天水呱呱', 'Tianshui guagua'],
     ['attr_2', 'attractions', '伏羲庙', 'Fuxi Temple'],
     ['food_2', 'food', '浆水面', 'Jiangshui noodles']]],

  ['turpan', '吐鲁番', 'Turpan', 'xibei', 'level_easy', ['nature', 'history'], ['desert', 'relic', 'gudu', 'snack'],
    '吐鲁番 · 火焰山', 'Turpan · Flaming Mountains',
    '火焰山、葡萄沟与交河故城，丝路绿洲。', 'Flaming Mountains, Grape Valley and Jiaohe ruins on the Silk Road.',
    [['attr_1', 'attractions', '火焰山', 'Flaming Mountains'],
     ['food_1', 'food', '葡萄沟水果', 'Grape Valley fruit'],
     ['attr_2', 'attractions', '交河故城', 'Jiaohe ruins'],
     ['food_2', 'food', '大盘鸡', 'Big-plate chicken']]],

  ['altay', '阿勒泰', 'Altay', 'xibei', 'level_medium', ['nature'], ['mountain', 'snow', 'folk'],
    '阿勒泰 · 喀纳斯', 'Altay · Kanas',
    '喀纳斯湖与禾木村，北疆秋色与图瓦人。', 'Kanas Lake, Hemu village and Tuva culture in autumn.',
    [['attr_1', 'attractions', '喀纳斯湖', 'Kanas Lake'],
     ['food_1', 'food', '手抓肉', 'Hand-grabbed lamb'],
     ['attr_2', 'attractions', '禾木村', 'Hemu Village'],
     ['food_2', 'food', '奶疙瘩', 'Dried cheese']]],

  ['yanan', '延安', "Yan'an", 'xibei', 'level_easy', ['history'], ['relic', 'museum', 'folk', 'noodle'],
    '延安 · 宝塔山', "Yan'an · Pagoda Hill",
    '革命圣地，宝塔山、枣园与黄土高原。', 'A revolutionary shrine: Pagoda Hill, Zaoyuan and the loess plateau.',
    [['attr_1', 'attractions', '宝塔山', 'Pagoda Hill'],
     ['food_1', 'food', '延安小米粥', 'Millet porridge'],
     ['attr_2', 'attractions', '枣园', 'Zaoyuan'],
     ['food_2', 'food', '羊肉泡馍', 'Lamb paomo']]],

  ['shigatse', '日喀则', 'Shigatse', 'xinan', 'level_medium', ['culture', 'nature'], ['folk', 'mountain', 'museum', 'tea', 'snow'],
    '日喀则 · 扎什伦布寺', 'Shigatse · Tashilhunpo',
    '后藏中心，扎什伦布寺与珠峰门户。', 'Center of Tsang: Tashilhunpo Monastery and the gateway to Everest.',
    [['attr_1', 'attractions', '扎什伦布寺', 'Tashilhunpo Monastery'],
     ['food_1', 'food', '藏面', 'Tibetan noodles'],
     ['attr_2', 'attractions', '珠峰大本营', 'Everest Base Camp'],
     ['food_2', 'food', '酥油茶', 'Butter tea']]],

  ['baoshan', '保山', 'Baoshan', 'xinan', 'level_medium', ['nature', 'culture'], ['mountain', 'folk', 'snack'],
    '保山 · 火山热海', 'Baoshan · Volcanoes & Hot Springs',
    '腾冲火山热海与和顺古镇、高黎贡山，边地侨乡与地热奇观。', 'Tengchong volcanoes, Heshun old town and Gaoligong Mountains on the frontier.',
    [['attr_1', 'attractions', '热海', 'Hot Sea'],
     ['food_1', 'food', '大救驾', 'Dajiujia'],
     ['attr_2', 'attractions', '和顺古镇', 'Heshun old town'],
     ['food_2', 'food', '腾冲饵丝', 'Ersi noodles']]],

  ['anshun', '安顺', 'Anshun', 'xinan', 'level_easy', ['nature', 'culture'], ['karst', 'mountain', 'folk', 'snack'],
    '安顺 · 黄果树瀑布', 'Anshun · Huangguoshu Falls',
    '黄果树大瀑布与龙宫溶洞，屯堡文化。', 'Huangguoshu Falls, Longgong cave and Tunpu culture.',
    [['attr_1', 'attractions', '黄果树瀑布', 'Huangguoshu Falls'],
     ['food_1', 'food', '安顺裹卷', 'Anshun rolls'],
     ['attr_2', 'attractions', '龙宫', 'Longgong'],
     ['food_2', 'food', '夺夺粉', 'Duoduo noodles']]],

  ['qiandongnan', '黔东南', 'Qiandongnan', 'xinan', 'level_medium', ['culture', 'nature'], ['folk', 'ich', 'mountain', 'snack'],
    '黔东南 · 苗侗风情', 'Qiandongnan · Miao & Dong Culture',
    '西江千户苗寨、镇远古镇与肇兴侗寨，苗侗村寨与银饰长桌宴。', 'Xijiang Miao village, Zhenyuan and Zhaoxing Dong villages, silverwork and feasts.',
    [['attr_1', 'attractions', '西江千户苗寨', 'Xijiang Miao Village'],
     ['food_1', 'food', '酸汤鱼', 'Sour soup fish'],
     ['attr_2', 'attractions', '镇远古镇', 'Zhenyuan ancient town'],
     ['food_2', 'food', '苗族长桌宴', 'Long-table feast']]],

  ['tongren', '铜仁', 'Tongren', 'xinan', 'level_medium', ['nature', 'culture'], ['mountain', 'folk', 'tea', 'snack'],
    '铜仁 · 梵净山', 'Tongren · Fanjingshan',
    '梵净山蘑菇石与云海，梵天净土。', "Fanjingshan's mushroom rock and cloud sea, a Buddhist sanctuary.",
    [['attr_1', 'attractions', '梵净山', 'Fanjingshan'],
     ['food_1', 'food', '铜仁绿豆粉', 'Mung bean noodles'],
     ['attr_2', 'attractions', '蘑菇石', 'Mushroom Rock'],
     ['food_2', 'food', '社饭', 'She rice']]],

  ['weifang', '潍坊', 'Weifang', 'huadong', 'level_easy', ['culture', 'folk'], ['kite', 'folk', 'gudu', 'snack'],
    '潍坊 · 风筝之都', 'Weifang · Kite Capital',
    '世界风筝都，杨家埠年画与青州古城，风筝飞满天。', 'The world kite capital, Yangjiabu woodprints and Qingzhou old town.',
    [['attr_1', 'attractions', '杨家埠民间艺术大观园', 'Yangjiabu Folk Art Park'],
     ['food_1', 'food', '潍坊肉火烧', 'Weifang meat huoshao'],
     ['attr_2', 'attractions', '青州古城', 'Qingzhou Ancient City'],
     ['food_2', 'food', '潍县萝卜', 'Weixian radish']]],

  ['yibin', '宜宾', 'Yibin', 'xinan', 'level_medium', ['nature', 'food'], ['bamboo', 'wine', 'snack', 'river'],
    '宜宾 · 竹海酒都', 'Yibin · Bamboo Sea & Wine Capital',
    '蜀南竹海与五粮液酒都，长江首城与燃面飘香。', 'Southern Sichuan bamboo sea, Wuliangye liquor town and the first city on the Yangtze.',
    [['attr_1', 'attractions', '蜀南竹海', 'Southern Sichuan Bamboo Sea'],
     ['food_1', 'food', '宜宾燃面', 'Yibin ranmian noodles'],
     ['attr_2', 'attractions', '李庄古镇', 'Lizhuang Ancient Town'],
     ['food_2', 'food', '五粮液', 'Wuliangye liquor']]],

  ['hulunbuir', '呼伦贝尔', 'Hulunbuir', 'dongbei', 'level_easy', ['nature', 'culture'], ['grassland', 'frontier', 'folk', 'snack'],
    '呼伦贝尔 · 草原与边境', 'Hulunbuir · Grassland & Frontier',
    '从海拉尔草原一路向北到满洲里口岸，看呼伦湖、国门与套娃广场，不走回头路。', 'Hailar grassland north to the Manzhouli border: Hulun Lake, the Gate and Matryoshka Square, one way only.',
    [     ['attr_1', 'attractions', '海拉尔成吉思汗广场', 'Genghis Khan Square'],
     ['food_1', 'food', '手把肉', 'Hand-held lamb'],
     ['attr_2', 'attractions', '呼伦湖', 'Hulun Lake'],
     ['food_2', 'food', '俄式西餐', 'Russian cuisine']], 3],

  ['yichun', '伊春', 'Yichun', 'dongbei', 'level_easy', ['nature'], ['forest', 'snack', 'folk', 'river'],
    '伊春 · 林都氧吧', 'Yichun · Forest Capital',
    '小兴安岭腹地的森林氧吧，汤旺河石林、五营红松与嘉荫恐龙，一路向北。', 'Forest air in the Lesser Khingan: Tangwang River stone forest, Wuying pines and Jiayin dinosaurs, heading north.',
    [     ['attr_1', 'attractions', '汤旺河林海奇石', 'Tangwang River Stone Forest'],
     ['food_1', 'food', '山野菜宴', 'Wild mountain greens feast'],
     ['attr_2', 'attractions', '五营国家森林公园', 'Wuying National Forest Park'],
     ['food_2', 'food', '蓝莓宴', 'Blueberry feast']], 4],

  ['qiannan', '黔南', 'Qiannan', 'xinan', 'level_medium', ['nature', 'culture'], ['karst', 'water', 'folk', 'bridge'],
    '黔南 · 荔波山水与天眼', 'Qiannan · Libo Karst & Sky Eye',
    '荔波小七孔的喀斯特水景，与平塘中国天眼的仰望星空，先南后西单向串联。', 'Libo Seven Arches karst water and the FAST radio telescope in Pingtang, south then west, one direction.',
    [     ['attr_1', 'attractions', '荔波小七孔', 'Libo Seven Small Arches'],
     ['food_1', 'food', '荔波酸汤鱼', 'Libo sour soup fish'],
     ['attr_2', 'attractions', '中国天眼 FAST', 'China Sky Eye FAST'],
     ['food_2', 'food', '平塘毛南特色菜', 'Pingtang Maonan cuisine']], 3],

  ['qianxinan', '黔西南', 'Qianxinan', 'xinan', 'level_easy', ['nature'], ['karst', 'canyon', 'folk', 'snack'],
    '黔西南 · 万峰林与峡谷', 'Qianxinan · Wanfenglin & Canyons',
    '兴义万峰林的田园峰林、马岭河峡谷与贞丰双乳峰，集中在兴义-贞丰一线。', 'Xingyi Wanfenglin peak forest, Maling River canyon and Zhenfeng Twin Peaks, all along one line.',
    [     ['attr_1', 'attractions', '万峰林', 'Wanfenglin Peak Forest'],
     ['food_1', 'food', '兴义羊肉粉', 'Xingyi lamb rice noodles'],
     ['attr_2', 'attractions', '马岭河峡谷', 'Maling River Canyon'],
     ['food_2', 'food', '布依八大碗', 'Buyei eight-course feast']], 3],

  ['macau', '澳门', 'Macau', 'huanan', 'level_easy', ['culture', 'food'], ['colonial', 'portuguese', 'heritage', 'snack'],
    '澳门 · 中西交融', 'Macau · East Meets West',
    '大三巴、议事亭前地与妈阁庙的历史城区，葡式蛋挞与猪扒包，半岛连氹仔顺路走。', 'Historic Ruins of St Paul, Senado Square and A-Ma Temple, Portuguese tarts and pork buns, peninsula then Taipa.',
    [     ['attr_1', 'attractions', '大三巴牌坊', 'Ruins of St Paul'],
     ['food_1', 'food', '葡式蛋挞', 'Portuguese egg tart'],
     ['attr_2', 'attractions', '议事亭前地', 'Senado Square'],
     ['food_2', 'food', '猪扒包', 'Pork chop bun']], 2],

  ['chongzuo', '崇左', 'Chongzuo', 'huanan', 'level_easy', ['nature'], ['karst', 'waterfall', 'border', 'folk'],
    '崇左 · 跨国瀑布与田园', 'Chongzuo · Waterfalls & Frontier',
    '德天跨国瀑布、明仕田园与花山岩画，沿中越边境的大新-宁明一线展开。', 'Detian transboundary waterfall, Mingshi countryside and Huashan rock art, along the Daxing-Ningming border line.',
    [     ['attr_1', 'attractions', '德天跨国瀑布', 'Detian Transboundary Waterfall'],
     ['food_1', 'food', '壮乡簸箕宴', 'Zhuang bamboo-tray feast'],
     ['attr_2', 'attractions', '明仕田园', 'Mingshi Countryside'],
     ['food_2', 'food', '酸粥鱼', 'Sour rice fish']], 3],

  ['baise', '百色', 'Baise', 'huanan', 'level_easy', ['nature', 'history'], ['karst', 'canyon', 'red', 'snack'],
    '百色 · 峡谷与天坑', 'Baise · Canyons & Sinkholes',
    '通灵大峡谷、鹅泉与大石围天坑群，靖西与乐业两大片区各成一线，不交叉。', 'Tongling canyon, Goose Spring and Dashiwei sinkholes, Jingxi and Leye clusters kept on separate days.',
    [     ['attr_1', 'attractions', '通灵大峡谷', 'Tongling Grand Canyon'],
     ['food_1', 'food', '靖西酸汤', 'Jingxi sour soup'],
     ['attr_2', 'attractions', '鹅泉', 'Goose Spring'],
     ['food_2', 'food', '百色芒果', 'Baise mango']], 3],

  ['qingyuan', '清远', 'Qingyuan', 'huanan', 'level_easy', ['nature'], ['karst', 'cave', 'rafting', 'folk'],
    '清远 · 地下河与瑶寨', 'Qingyuan · Underground River & Yao Village',
    '连州地下河、古龙峡漂流与千年瑶寨，清城-连州-连南由近及远单向排布。', 'Lianzhou underground river, Gulong gorge rafting and millennium Yao village, Qingcheng-Lianzhou-Liannan one way.',
    [     ['attr_1', 'attractions', '连州地下河', 'Lianzhou Underground River'],
     ['food_1', 'food', '清远鸡', 'Qingyuan chicken'],
     ['attr_2', 'attractions', '古龙峡漂流', 'Gulong Gorge Rafting'],
     ['food_2', 'food', '连州菜心', 'Lianzhou flowering cabbage']], 3],

  ['liangshan', '凉山', 'Liangshan', 'xinan', 'level_medium', ['nature', 'culture'], ['lake', 'mountain', 'folk', 'ethnic'],
    '凉山 · 邛海泸山与泸沽湖', 'Liangshan · Qionghai & Lugu Lake',
    '西昌邛海泸山、螺髻山与泸沽湖，从西昌出发一路向北到泸沽湖，不回头。', 'Xichang Qionghai lake and Lushan mountain, Luoji mountain, then north to Lugu Lake, no backtracking.',
    [     ['attr_1', 'attractions', '邛海泸山', 'Qionghai Lake & Lushan'],
     ['food_1', 'food', '西昌火盆烧烤', 'Xichang fire-pot BBQ'],
     ['attr_2', 'attractions', '螺髻山', 'Luoji Mountain'],
     ['food_2', 'food', '彝族坨坨肉', 'Yi tuotuo pork']], 3],

  ['ordos', '鄂尔多斯', 'Ordos', 'huabei', 'level_easy', ['culture', 'nature'], ['desert', 'heritage', 'modern', 'snack'],
    '鄂尔多斯 · 大汗陵与响沙湾', 'Ordos · Genghis Khan & Desert',
    '成吉思汗陵、响沙湾与康巴什新区，人文与沙漠分日呈现，连住康巴什。', 'Genghis Khan Mausoleum, Xiangshawan desert and Kangbashi new town, culture and desert on separate days.',
    [     ['attr_1', 'attractions', '成吉思汗陵', 'Genghis Khan Mausoleum'],
     ['food_1', 'food', '蒙古手把肉', 'Mongolian hand-held lamb'],
     ['attr_2', 'attractions', '响沙湾', 'Xiangshawan Desert'],
     ['food_2', 'food', '鄂尔多斯奶茶', 'Ordos milk tea']], 3],
];

// 合并条目：基座 4 条（attr_1/food_1/attr_2/food_2）+ EXTRA 补 5 条 = 9 条
// 返回顺序与 SLOT_PLAN 严格一一对应，见下方 SLOT_PLAN 注释。
function mergeItems(id, baseItems) {
  const extra = EXTRA[id];
  const extraMin = id === 'jinzhong' ? 6 : 5; // 晋中介休片区新增 food_4，补 6 条
  if (!extra || extra.length < extraMin) {
    throw new Error(`[gen] ${id} 的补充条目不足 ${extraMin} 条（实际 ${extra ? extra.length : 0}）`);
  }
  const merged = [...baseItems, ...extra];
  // 条目数按城而异：普通城 9 条、晋中 10 条、补充真实景点的城 10~11 条。
  // 只要求 >=9 且所有 suffix 都在 override 里排期（下方 SLOT_PLAN 越界检查保证）。
  if (merged.length < 9 || merged.length > 13) {
    throw new Error(`[gen] ${id} 合并后条目数为 ${merged.length}，超出 9~13 合理区间`);
  }
  if (merged.length > SLOT_PLAN.length) {
    const ov = ITINERARY_OVERRIDE[id] || {};
    merged.slice(SLOT_PLAN.length).forEach(([suffix]) => {
      if (!ov[suffix]) throw new Error(`[gen] ${id}.${suffix} 超出 SLOT_PLAN 且未排期`);
    });
  }
  // 未覆盖的条目走 SLOT_PLAN[i]，超出 9 条时必须已在 ITINERARY_OVERRIDE 里排期，否则越界
  if (merged.length > SLOT_PLAN.length) {
    const ov = ITINERARY_OVERRIDE[id] || {};
    merged.slice(SLOT_PLAN.length).forEach(([suffix]) => {
      if (!ov[suffix]) throw new Error(`[gen] ${id}.${suffix} 超出默认 SLOT_PLAN 且未在覆盖表排期`);
    });
  }
  return merged;
}

// 条目位置 → 天/时段/聚类（3 天 9 条目，每天 3 条且每天都有景点）
//   合并后顺序：[attr_1, food_1, attr_2, food_2, attr_3, attr_4, cul_1, food_3, shop_1]
//   Day1：上午景点 → 中午美食 → 下午文化
//   Day2：上午景点 → 中午美食 → 下午景点
//   Day3：上午景点 → 中午美食 → 下午特产购物
const SLOT_PLAN = [
  { day: 1, slot: 'morning', group: '核心区' },   // idx0 attr_1
  { day: 1, slot: 'noon', group: '核心区' },      // idx1 food_1
  { day: 2, slot: 'morning', group: '近郊' },     // idx2 attr_2
  { day: 2, slot: 'noon', group: '近郊' },        // idx3 food_2
  { day: 2, slot: 'afternoon', group: '近郊' },   // idx4 attr_3
  { day: 3, slot: 'morning', group: '外围' },     // idx5 attr_4
  { day: 1, slot: 'afternoon', group: '核心区' }, // idx6 cul_1
  { day: 3, slot: 'noon', group: '外围' },        // idx7 food_3
  { day: 3, slot: 'afternoon', group: '外围' }    // idx8 shop_1
];

const TOTAL_DAYS = 3;

// ===== 地理片区排期覆盖表（2026-11 人工修订，解决统一 SLOT_PLAN 造成的折返跑）=====
// 背景：SLOT_PLAN 按条目编号硬排（attr_1→D1晨、attr_2→D2晨、attr_4→D3晨…），
//       与地理完全无关——远郊景点(五台山/绵山/腾冲)因此被拆到不同天来回折返。
// 规则：这里按 suffix 覆盖 { day, slot, group }；同一地理片区的景点/餐饮/购物必须同一天或连续天。
//      未列出的城市/条目继续走上面的 SLOT_PLAN，行为与改动前完全一致。
// 每项格式：suffix: [day, slot, group]
const ITINERARY_OVERRIDE = {
  jinzhong: {
    attr_1: [1, 'morning', '平遥古城'],   // 平遥古城
    food_1: [1, 'noon', '平遥古城'],      // 平遥牛肉
    attr_4: [1, 'afternoon', '平遥古城'], // 双林寺（D1 平遥片区，午后安排）
    food_3: [1, 'noon', '平遥古城'],      // 平遥碗托（用户要求 D1）
    shop_1: [1, 'afternoon', '平遥古城'], // 平遥推光漆器（用户要求 D1）
    cul_1: [1, 'evening', '平遥古城'],    // 又见平遥情境剧
    attr_2: [2, 'morning', '祁县'],       // 乔家大院（用户要求 D2 祁县片区）
    food_2: [2, 'noon', '祁县'],          // 栲栳栳
    attr_3: [3, 'morning', '介休绵山'],   // 绵山（用户要求 D3 介休片区）
    food_4: [3, 'noon', '介休绵山']       // 子推馍（新增，与绵山同日）
  },
  xinzhou: {
    attr_1: [1, 'morning', '五台山核心'],  // 显通寺
    food_1: [1, 'noon', '五台山核心'],     // 台蘑素斋
    attr_4: [1, 'afternoon', '五台山核心'],// 菩萨顶
    shop_1: [1, 'afternoon', '五台山核心'],// 台蘑干货
    cul_1: [1, 'evening', '五台山核心'],   // 五台山佛乐
    attr_2: [2, 'morning', '代县'],        // 雁门关（D2 出五台山顺路代县）
    food_3: [2, 'noon', '代县'],           // 代县熬鱼
    attr_3: [3, 'morning', '宁武芦芽山'],  // 芦芽山（爬山放上午，不在夜间）
    food_2: [3, 'noon', '忻州市区']        // 忻州莜面
  },
  jining: {
    attr_1: [1, 'morning', '曲阜'],        // 三孔
    attr_4: [1, 'morning', '曲阜'],        // 尼山圣境
    food_1: [1, 'noon', '曲阜'],           // 孔府菜
    food_3: [1, 'noon', '曲阜'],           // 孔府糕点
    cul_1: [1, 'afternoon', '曲阜'],       // 祭孔乐舞
    shop_1: [1, 'afternoon', '曲阜'],      // 楷雕工艺品
    attr_3: [2, 'morning', '梁山'],        // 水泊梁山
    food_2: [2, 'noon', '济宁市区'],       // 甏肉干饭
    attr_2: [3, 'morning', '微山湖'],      // 微山湖
    attr_5: [3, 'afternoon', '微山湖']     // 南阳古镇（D3 微山湖片区）
  },
  datong: {
    attr_5: [3, 'afternoon', '外围']       // 善化寺（D3 下午；其余条目走默认 SLOT_PLAN）
  },
  qiandongnan: {
    attr_1: [1, 'morning', '西江苗寨'],    // 西江千户苗寨
    food_1: [1, 'noon', '西江苗寨'],       // 酸汤鱼
    cul_1: [1, 'afternoon', '西江苗寨'],   // 苗族银饰锻造
    shop_1: [1, 'afternoon', '西江苗寨'],  // 苗族刺绣
    food_2: [1, 'evening', '西江苗寨'],    // 苗族长桌宴
    attr_4: [2, 'morning', '镇远'],        // 云台山（紧邻镇远）
    attr_2: [2, 'afternoon', '镇远'],      // 镇远古镇
    attr_3: [3, 'morning', '肇兴侗寨'],    // 肇兴侗寨
    food_3: [3, 'noon', '肇兴侗寨']        // 侗家腌鱼
  },
  weifang: {
    attr_3: [1, 'morning', '潍坊市区'],    // 十笏园
    food_1: [1, 'noon', '潍坊市区'],       // 潍坊肉火烧
    attr_1: [1, 'afternoon', '杨家埠'],    // 杨家埠民间艺术大观园
    cul_1: [1, 'afternoon', '杨家埠'],     // 潍坊风筝制作
    shop_1: [1, 'afternoon', '杨家埠'],    // 杨家埠木版年画
    attr_2: [2, 'morning', '青州'],        // 青州古城
    food_2: [2, 'noon', '青州'],           // 潍县萝卜
    attr_4: [3, 'morning', '临朐沂山'],    // 沂山（爬山放上午）
    food_3: [3, 'noon', '临朐沂山']        // 潍坊杠子头火烧
  },
  yibin: {
    attr_2: [1, 'morning', '宜宾市区'],    // 李庄古镇
    food_1: [1, 'noon', '宜宾市区'],       // 宜宾燃面
    cul_1: [1, 'afternoon', '宜宾市区'],   // 五粮液酒文化
    food_2: [1, 'afternoon', '宜宾市区'],  // 五粮液
    attr_1: [2, 'morning', '蜀南竹海'],    // 蜀南竹海
    food_3: [2, 'noon', '蜀南竹海'],       // 宜宾芽菜
    attr_4: [2, 'afternoon', '蜀南竹海'],  // 蜀南竹海观海楼
    shop_1: [2, 'afternoon', '蜀南竹海'],  // 宜宾竹工艺品
    attr_3: [3, 'morning', '兴文石海']     // 兴文石海
  },
  nanping: {
    attr_1: [1, 'morning', '武夷山'],      // 九曲溪
    food_1: [1, 'noon', '武夷山'],         // 武夷岩茶
    cul_1: [1, 'afternoon', '武夷山'],     // 武夷茶艺
    attr_2: [2, 'morning', '武夷山'],      // 天游峰
    food_3: [2, 'noon', '武夷山'],         // 武夷笋干
    attr_3: [2, 'afternoon', '武夷山'],    // 下梅古村
    attr_4: [3, 'morning', '武夷山'],      // 大红袍景区
    food_2: [3, 'noon', '南平市区'],       // 南平熏鹅（返程市区）
    shop_1: [3, 'afternoon', '武夷山']     // 武夷岩茶
  },
  baoshan: {
    attr_1: [1, 'morning', '腾冲'],        // 热海
    food_1: [1, 'noon', '腾冲'],           // 大救驾
    cul_1: [1, 'evening', '腾冲'],         // 腾冲皮影戏
    attr_2: [2, 'morning', '腾冲'],        // 和顺古镇
    food_2: [2, 'noon', '腾冲'],           // 腾冲饵丝
    attr_3: [2, 'afternoon', '腾冲'],      // 火山地质公园
    attr_4: [3, 'morning', '腾冲'],        // 银杏村
    food_3: [3, 'noon', '腾冲'],           // 腾冲土锅子
    shop_1: [3, 'afternoon', '腾冲']       // 腾冲翡翠
  },
  // hulunbuir · 3 天
  hulunbuir: {
    attr_1: [1, 'morning', '海拉尔'],
    food_1: [1, 'noon', '海拉尔'],
    attr_2: [2, 'morning', '满洲里方向'],
    food_2: [2, 'noon', '满洲里方向'],
    attr_3: [2, 'afternoon', '满洲里方向'],
    attr_4: [3, 'morning', '满洲里方向'],
    food_3: [3, 'noon', '满洲里方向'],
    attr_5: [3, 'afternoon', '满洲里方向'],
    shop_1: [3, 'evening', '满洲里方向'],
    cul_1: [1, 'evening', '海拉尔'],
    cul_2: [1, 'afternoon', '海拉尔'],
    cul_3: [2, 'evening', '满洲里方向']
  },
  // yichun · 2 天
  yichun: {
    attr_1: [1, 'morning', '汤旺河'],
    food_1: [1, 'noon', '汤旺河'],
    attr_3: [2, 'morning', '嘉荫'],
    food_2: [2, 'noon', '嘉荫'],
    food_3: [2, 'evening', '嘉荫'],
    attr_5: [3, 'morning', '外围'],
    food_4: [3, 'noon', '外围'],
    shop_1: [3, 'afternoon', '外围'],
    attr_2: [4, 'morning', '五营'],
    cul_1: [4, 'evening', '五营']
  },
  // qiannan · 3 天
  qiannan: {
    attr_1: [1, 'morning', '荔波'],
    food_1: [1, 'noon', '荔波'],
    attr_3: [1, 'afternoon', '荔波'],
    cul_1: [1, 'evening', '荔波'],
    attr_5: [2, 'morning', '荔波'],
    food_3: [2, 'noon', '荔波'],
    attr_6: [2, 'afternoon', '荔波'],
    shop_1: [2, 'evening', '荔波'],
    attr_2: [3, 'morning', '平塘天眼'],
    food_2: [3, 'noon', '平塘天眼'],
    attr_4: [3, 'afternoon', '平塘天眼'],
    cul_2: [3, 'evening', '平塘天眼']
  },
  // qianxinan · 3 天
  qianxinan: {
    attr_1: [1, 'morning', '兴义'],
    food_1: [1, 'noon', '兴义'],
    attr_4: [1, 'afternoon', '兴义'],
    attr_2: [2, 'morning', '兴义'],
    food_2: [2, 'noon', '兴义'],
    cul_1: [2, 'afternoon', '兴义'],
    attr_3: [3, 'morning', '贞丰'],
    food_3: [3, 'noon', '贞丰'],
    attr_5: [3, 'afternoon', '贞丰'],
    shop_1: [3, 'evening', '贞丰']
  },
  // macau · 2 天
  macau: {
    attr_1: [1, 'morning', '澳门半岛'],
    food_1: [1, 'noon', '澳门半岛'],
    attr_2: [1, 'afternoon', '澳门半岛'],
    cul_1: [1, 'evening', '澳门半岛'],
    attr_3: [2, 'morning', '氹仔'],
    food_2: [2, 'noon', '氹仔'],
    attr_4: [2, 'afternoon', '氹仔'],
    shop_1: [2, 'afternoon', '氹仔'],
    food_3: [2, 'evening', '氹仔'],
    cul_2: [1, 'evening', '澳门半岛']
  },
  // chongzuo · 3 天
  chongzuo: {
    attr_1: [1, 'morning', '大新'],
    food_1: [1, 'noon', '大新'],
    attr_3: [1, 'afternoon', '大新'],
    attr_2: [2, 'morning', '大新'],
    food_2: [2, 'noon', '大新'],
    cul_1: [2, 'afternoon', '大新'],
    attr_4: [3, 'morning', '宁明'],
    food_3: [3, 'noon', '宁明'],
    attr_5: [3, 'afternoon', '宁明'],
    shop_1: [3, 'evening', '宁明'],
    cul_2: [1, 'evening', '大新']
  },
  // baise · 3 天
  baise: {
    attr_1: [1, 'morning', '靖西'],
    food_1: [1, 'noon', '靖西'],
    attr_2: [1, 'afternoon', '靖西'],
    attr_4: [2, 'morning', '靖西'],
    food_2: [2, 'noon', '靖西'],
    cul_1: [2, 'afternoon', '靖西'],
    attr_3: [3, 'morning', '乐业'],
    food_3: [3, 'noon', '乐业'],
    attr_5: [3, 'afternoon', '乐业'],
    shop_1: [3, 'evening', '乐业']
  },
  // qingyuan · 3 天
  qingyuan: {
    attr_2: [1, 'morning', '清城'],
    food_1: [1, 'noon', '清城'],
    attr_5: [1, 'afternoon', '清城'],
    attr_1: [2, 'morning', '连州'],
    food_2: [2, 'noon', '连州'],
    attr_4: [2, 'afternoon', '连州'],
    cul_1: [2, 'evening', '连州'],
    attr_3: [3, 'morning', '连南'],
    food_3: [3, 'noon', '连南'],
    attr_6: [3, 'afternoon', '连南'],
    shop_1: [3, 'evening', '连南']
  },
  // liangshan · 3 天
  liangshan: {
    attr_1: [1, 'morning', '西昌'],
    food_1: [1, 'noon', '西昌'],
    cul_1: [1, 'afternoon', '西昌'],
    attr_2: [2, 'morning', '螺髻山'],
    food_2: [2, 'noon', '螺髻山'],
    attr_5: [2, 'afternoon', '螺髻山'],
    shop_1: [2, 'evening', '螺髻山'],
    attr_3: [3, 'morning', '泸沽湖'],
    food_3: [3, 'noon', '泸沽湖'],
    attr_4: [3, 'afternoon', '泸沽湖']
  },
  // ordos · 3 天
  ordos: {
    attr_1: [1, 'morning', '成陵'],
    food_1: [1, 'noon', '成陵'],
    cul_1: [1, 'afternoon', '成陵'],
    attr_2: [2, 'morning', '响沙湾'],
    food_2: [2, 'noon', '响沙湾'],
    attr_5: [2, 'afternoon', '响沙湾'],
    attr_3: [3, 'morning', '康巴什'],
    food_3: [3, 'noon', '康巴什'],
    attr_4: [3, 'afternoon', '康巴什'],
    shop_1: [3, 'evening', '康巴什']
  }
};

function buildRouteObj(c) {
  const [id, , , region, difficulty, main, sub, , , , , baseItems, days] = c;
  const items = mergeItems(id, baseItems);
  const override = ITINERARY_OVERRIDE[id] || {};
  return {
    id,
    cityId: id,
    cityKey: `route_${id}_city`,
    region,
    nameKey: `route_${id}_name`,
    descKey: `route_${id}_desc`,
    days: days || TOTAL_DAYS,
    difficulty,
    tags: { main, sub },
    items: items.map(([suffix, type], i) => {
      const o = override[suffix];
      const plan = o ? { day: o[0], slot: o[1], group: o[2] } : SLOT_PLAN[i];
      return {
        key: `route_${id}_${suffix}`,
        type,
        group: plan.group,
        day: plan.day,
        slot: plan.slot
      };
    })
  };
}

// ---- 1) 生成 data/cities-extra.js ----
const routes = CITIES.map(buildRouteObj);
const header = `// data/cities-extra.js —— 扩充的 ${routes.length} 个热门旅游城市（3 天 9 条目）
// ⚠️ 由 scripts/gen-extra-cities.mjs 自动生成，请勿手改；要改内容请改脚本后重跑。
// 结构：与 data/routes.js 的 RAW_ROUTES 完全一致（新 schema：tags {main,sub} + items[]）
// 文案：route_<id>_city / _name / _desc 与条目 key，中文/英文见 messages/zh.json、messages/en.json，
//       其余语种由 utils/i18n.js 兜底回退英文。
module.exports = `;
const cityFile = header + JSON.stringify(routes, null, 2) + ';\n';
fs.writeFileSync(path.join(ROOT, 'data', 'cities-extra.js'), cityFile, 'utf8');
console.log('[gen] wrote data/cities-extra.js  routes =', routes.length);

// ---- 2) 注入 messages/zh.json 与 en.json ----
function inject(locale, pick) {
  const file = path.join(ROOT, 'messages', `${locale}.json`);
  const obj = JSON.parse(fs.readFileSync(file, 'utf8'));
  let added = 0;
  CITIES.forEach((c) => {
    const [id, zhCity, enCity, , , , , zhName, enName, zhDesc, enDesc, baseItems] = c;
    const items = mergeItems(id, baseItems);
    const map = {
      [`route_${id}_city`]: pick(zhCity, enCity),
      [`route_${id}_name`]: pick(zhName, enName),
      [`route_${id}_desc`]: pick(zhDesc, enDesc)
    };
    items.forEach(([suffix, , zh, en]) => {
      map[`route_${id}_${suffix}`] = pick(zh, en);
    });
    Object.keys(map).forEach((k) => {
      if (obj[k] === undefined) added += 1;
      obj[k] = map[k];
    });
  });
  fs.writeFileSync(file, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  console.log(`[gen] messages/${locale}.json  keys=${Object.keys(obj).length}  newlyAdded=${added}`);
}

inject('zh', (zh) => zh);
inject('en', (zh, en) => en);

console.log('[gen] done.');
