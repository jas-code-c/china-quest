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

  ['emeishan', '峨眉山', 'Mount Emei', 'xinan', 'level_medium', ['nature', 'culture'], ['mountain', 'folk', 'tea', 'snack'],
    '峨眉山 · 金顶云海', 'Mount Emei · Golden Summit',
    '佛教名山，金顶看云海日出，山中猴群与古寺。', 'A sacred Buddhist mountain with sea of clouds, sunrise and old temples.',
    [['attr_1', 'attractions', '报国寺', 'Baoguo Temple'],
     ['food_1', 'food', '峨眉素斋', 'Emei vegetarian'],
     ['attr_2', 'attractions', '金顶', 'Golden Summit'],
     ['food_2', 'food', '雪魔芋', 'Snow konjac']]],

  ['taian', '泰安', "Tai'an", 'huadong', 'level_medium', ['nature', 'history'], ['mountain', 'relic', 'snack', 'folk'],
    '泰安 · 泰山日出', "Tai'an · Mount Tai Sunrise",
    '五岳之首泰山，夜爬看日出，岱庙与红门古道。', 'Climb Mount Tai by night for sunrise, plus Dai Temple and the Red Gate trail.',
    [['attr_1', 'attractions', '红门古道', 'Red Gate Trail'],
     ['food_1', 'food', '泰山豆腐宴', 'Taishan tofu feast'],
     ['attr_2', 'attractions', '玉皇顶', 'Jade Emperor Peak'],
     ['food_2', 'food', '泰山煎饼', 'Taishan pancake']]],

  ['qufu', '曲阜', 'Qufu', 'huadong', 'level_easy', ['history', 'culture'], ['gudu', 'relic', 'calligraphy', 'folk'],
    '曲阜 · 三孔朝圣', 'Qufu · Confucius Pilgrimage',
    '孔子故里，孔庙、孔府、孔林三孔，儒家文化源头。', 'The hometown of Confucius: Temple, Mansion and Cemetery.',
    [['attr_1', 'attractions', '孔庙', 'Temple of Confucius'],
     ['food_1', 'food', '孔府菜', 'Confucian family cuisine'],
     ['attr_2', 'attractions', '孔林', 'Confucius Cemetery'],
     ['food_2', 'food', '曲阜熏豆腐', 'Smoked tofu']]],

  ['datong', '大同', 'Datong', 'huabei', 'level_easy', ['history', 'culture'], ['relic', 'gudu', 'noodle', 'folk'],
    '大同 · 云冈石窟', 'Datong · Yungang Grottoes',
    '云冈石窟与悬空寺，北魏石窟艺术与边塞古城。', 'Yungang Grottoes and the Hanging Temple, Northern Wei cave art and a frontier town.',
    [['attr_1', 'attractions', '云冈石窟', 'Yungang Grottoes'],
     ['food_1', 'food', '大同刀削面', 'Datong knife-cut noodles'],
     ['attr_2', 'attractions', '悬空寺', 'Hanging Temple'],
     ['food_2', 'food', '羊杂汤', 'Lamb offal soup']]],

  ['pingyao', '平遥', 'Pingyao', 'huabei', 'level_easy', ['history', 'culture'], ['gudu', 'relic', 'snack', 'market'],
    '平遥 · 古城票号', 'Pingyao · Ancient Walled City',
    '保存完好的明清古城，票号、镖局与城墙夜色。', 'A preserved Ming-Qing walled city of banks, escort houses and night walls.',
    [['attr_1', 'attractions', '古城墙', 'Ancient city wall'],
     ['food_1', 'food', '平遥牛肉', 'Pingyao beef'],
     ['attr_2', 'attractions', '日昇昌票号', 'Rishengchang bank'],
     ['food_2', 'food', '栲栳栳', 'Kaolaolao noodles']]],

  ['wutaishan', '五台山', 'Mount Wutai', 'huabei', 'level_medium', ['nature', 'culture'], ['mountain', 'folk', 'tea', 'snack'],
    '五台山 · 清凉圣境', 'Mount Wutai · Cool Sanctuary',
    '文殊道场，五座台顶与众多古寺，夏日清凉。', 'A Manjushri Buddhist mountain with five peaks and old monasteries.',
    [['attr_1', 'attractions', '显通寺', 'Xiantong Temple'],
     ['food_1', 'food', '台蘑素斋', 'Mushroom vegetarian'],
     ['attr_2', 'attractions', '黛螺顶', 'Dailuoding'],
     ['food_2', 'food', '五台山素饼', 'Temple cakes']]],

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

  ['wuyishan', '武夷山', 'Wuyishan', 'huadong', 'level_medium', ['nature', 'culture'], ['mountain', 'tea', 'folk'],
    '武夷山 · 九曲溪', 'Wuyishan · Nine-Bend River',
    '丹霞山水与岩茶，竹筏漂九曲溪。', 'Danxia scenery and rock tea, drifting the Nine-Bend River by raft.',
    [['attr_1', 'attractions', '九曲溪', 'Nine-Bend River'],
     ['food_1', 'food', '武夷岩茶', 'Wuyi rock tea'],
     ['attr_2', 'attractions', '天游峰', 'Tianyou Peak'],
     ['food_2', 'food', '熏鹅', 'Smoked goose']]],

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

  ['shiyan', '十堰', 'Shiyan', 'huazhong', 'level_medium', ['nature', 'culture'], ['mountain', 'folk', 'tea', 'snack'],
    '十堰 · 武当山', 'Shiyan · Wudang',
    '道教名山武当，太极与古建筑群。', 'The Taoist mountain of Wudang, taiji and ancient halls.',
    [['attr_1', 'attractions', '武当山金顶', 'Wudang Golden Summit'],
     ['food_1', 'food', '武当道家斋', 'Taoist vegetarian'],
     ['attr_2', 'attractions', '紫霄宫', 'Zixiao Palace'],
     ['food_2', 'food', '郧阳三合汤', 'Yunyang soup']]],

  ['enshi', '恩施', 'Enshi', 'huazhong', 'level_medium', ['nature'], ['karst', 'mountain', 'folk', 'snack'],
    '恩施 · 大峡谷', 'Enshi · Grand Canyon',
    '喀斯特峡谷与土家村寨，清江山水。', 'Karst canyons, Tujia villages and the Qingjiang river.',
    [['attr_1', 'attractions', '恩施大峡谷', 'Enshi Grand Canyon'],
     ['food_1', 'food', '土家腊肉', 'Tujia cured pork'],
     ['attr_2', 'attractions', '腾龙洞', 'Tenglong Cave'],
     ['food_2', 'food', '合渣', 'Hezha']]],

  ['shennongjia', '神农架', 'Shennongjia', 'huazhong', 'level_medium', ['nature'], ['mountain', 'folk'],
    '神农架 · 原始森林', 'Shennongjia · Primeval Forest',
    '华中屋脊，原始森林、高山草甸与金丝猴。', 'The roof of central China: forests, meadows and golden monkeys.',
    [['attr_1', 'attractions', '神农顶', 'Shennong Peak'],
     ['food_1', 'food', '神农架土菜', 'Local farm dishes'],
     ['attr_2', 'attractions', '大九湖', 'Dajiuhu wetland'],
     ['food_2', 'food', '懒豆腐', 'Lazy tofu']]],

  ['beihai', '北海', 'Beihai', 'huanan', 'level_easy', ['nature', 'food'], ['coast', 'snack', 'market', 'cultural'],
    '北海 · 涠洲岛', 'Beihai · Weizhou Island',
    '银滩与涠洲岛火山海岸，海鲜与骑楼老街。', 'Silver Beach, Weizhou volcanic coast, seafood and old arcade streets.',
    [['attr_1', 'attractions', '银滩', 'Silver Beach'],
     ['food_1', 'food', '北海海鲜', 'Beihai seafood'],
     ['attr_2', 'attractions', '涠洲岛', 'Weizhou Island'],
     ['food_2', 'food', '沙虫', 'Sandworm']]],

  ['yangshuo', '阳朔', 'Yangshuo', 'huanan', 'level_easy', ['nature'], ['karst', 'snack', 'folk'],
    '阳朔 · 漓江田园', 'Yangshuo · Li River Countryside',
    '漓江山水与田园骑行，西街夜色。', 'Karst countryside, cycling lanes and West Street nights.',
    [['attr_1', 'attractions', '遇龙河', 'Yulong River'],
     ['food_1', 'food', '啤酒鱼', 'Beer fish'],
     ['attr_2', 'attractions', '十里画廊', 'Ten-Mile Gallery'],
     ['food_2', 'food', '田螺酿', 'Stuffed snails']]],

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

  ['tengchong', '腾冲', 'Tengchong', 'xinan', 'level_medium', ['nature'], ['mountain', 'folk', 'snack'],
    '腾冲 · 火山热海', 'Tengchong · Volcanoes & Hot Springs',
    '火山地热与和顺古镇，银杏村秋色。', 'Volcanoes, hot springs, Heshun old town and ginkgo autumn.',
    [['attr_1', 'attractions', '热海', 'Hot Sea'],
     ['food_1', 'food', '大救驾', 'Dajiujia'],
     ['attr_2', 'attractions', '和顺古镇', 'Heshun'],
     ['food_2', 'food', '腾冲饵丝', 'Ersi noodles']]],

  ['anshun', '安顺', 'Anshun', 'xinan', 'level_easy', ['nature', 'culture'], ['karst', 'mountain', 'folk', 'snack'],
    '安顺 · 黄果树瀑布', 'Anshun · Huangguoshu Falls',
    '黄果树大瀑布与龙宫溶洞，屯堡文化。', 'Huangguoshu Falls, Longgong cave and Tunpu culture.',
    [['attr_1', 'attractions', '黄果树瀑布', 'Huangguoshu Falls'],
     ['food_1', 'food', '安顺裹卷', 'Anshun rolls'],
     ['attr_2', 'attractions', '龙宫', 'Longgong'],
     ['food_2', 'food', '夺夺粉', 'Duoduo noodles']]],

  ['kaili', '凯里', 'Kaili', 'xinan', 'level_easy', ['culture', 'nature'], ['folk', 'ich', 'mountain', 'snack'],
    '凯里 · 千户苗寨', 'Kaili · Miao Villages',
    '西江千户苗寨与下司古镇，苗族银饰与长桌宴。', 'Xijiang Miao village, silverwork and long-table feasts.',
    [['attr_1', 'attractions', '西江千户苗寨', 'Xijiang Miao Village'],
     ['food_1', 'food', '酸汤鱼', 'Sour soup fish'],
     ['attr_2', 'attractions', '下司古镇', 'Xiasi old town'],
     ['food_2', 'food', '苗族长桌宴', 'Long-table feast']]],

  ['tongren', '铜仁', 'Tongren', 'xinan', 'level_medium', ['nature', 'culture'], ['mountain', 'folk', 'tea', 'snack'],
    '铜仁 · 梵净山', 'Tongren · Fanjingshan',
    '梵净山蘑菇石与云海，梵天净土。', "Fanjingshan's mushroom rock and cloud sea, a Buddhist sanctuary.",
    [['attr_1', 'attractions', '梵净山', 'Fanjingshan'],
     ['food_1', 'food', '铜仁绿豆粉', 'Mung bean noodles'],
     ['attr_2', 'attractions', '蘑菇石', 'Mushroom Rock'],
     ['food_2', 'food', '社饭', 'She rice']]]
];

// 合并条目：基座 4 条（attr_1/food_1/attr_2/food_2）+ EXTRA 补 5 条 = 9 条
// 返回顺序与 SLOT_PLAN 严格一一对应，见下方 SLOT_PLAN 注释。
function mergeItems(id, baseItems) {
  const extra = EXTRA[id];
  if (!extra || extra.length !== 5) {
    throw new Error(`[gen] ${id} 的补充条目缺失或数量不为 5（实际 ${extra ? extra.length : 0}）`);
  }
  const merged = [...baseItems, ...extra];
  if (merged.length !== 9) {
    throw new Error(`[gen] ${id} 合并后条目数为 ${merged.length}，应为 9`);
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

function buildRouteObj(c) {
  const [id, , , region, difficulty, main, sub, , , , , baseItems] = c;
  const items = mergeItems(id, baseItems);
  return {
    id,
    cityId: id,
    cityKey: `route_${id}_city`,
    region,
    nameKey: `route_${id}_name`,
    descKey: `route_${id}_desc`,
    days: TOTAL_DAYS,
    difficulty,
    tags: { main, sub },
    items: items.map(([suffix, type], i) => ({
      key: `route_${id}_${suffix}`,
      type,
      group: SLOT_PLAN[i].group,
      day: SLOT_PLAN[i].day,
      slot: SLOT_PLAN[i].slot
    }))
  };
}

// ---- 1) 生成 data/cities-extra.js ----
const routes = CITIES.map(buildRouteObj);
const header = `// data/cities-extra.js —— 扩充的 40 个热门旅游城市（3 天 9 条目）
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
