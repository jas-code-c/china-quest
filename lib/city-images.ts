// lib/city-images.ts —— 城市专属地标封面
//
// 数据来源：Wikimedia Commons / Wikipedia（api.wikimedia.org 词条首图），
// 注意：主机必须是 upload.wikimedia.org —— thumb.wikimedia.org 会解析到 dyna.wikimedia.org，
//       该域名在部分网络下不可达（2026-11 实测连不上），会导致封面与分享图取不到。
// 均已逐张肉眼核验并校验可访问（1280px 或 1920px 缩略图）。
// 图片加载失败时，CityCover 的 onError 会自动退回区域渐变，不会红屏/破图。
//
// 维护：新增城市 → 往 CITY_IMAGES 加一条（key 用 data 里的 cityId）。

export const CITY_IMAGES: Record<string, string> = {
  "bj": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Tian%27anmen_from_the_square_%2820200825114150%29.jpg/500px-Tian%27anmen_from_the_square_%2820200825114150%29.jpg",
  "shanghai": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/Shanghai_skyline_waterfront_pudong_5166168_69_70.jpg/500px-Shanghai_skyline_waterfront_pudong_5166168_69_70.jpg",
  "chengdu": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/df/Chengdu_Sichuan_China_Panda-breeding-and-research-center-02.jpg/500px-Chengdu_Sichuan_China_Panda-breeding-and-research-center-02.jpg",
  "xian": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/88/51714-Terracota-Army.jpg/500px-51714-Terracota-Army.jpg",
  "tianjin": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Tianjin_Eye_and_Tianjin.jpg/500px-Tianjin_Eye_and_Tianjin.jpg",
  "chengde": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Chengde_Mountain_Resort_22658-Chengde_%2830499380177%29.jpg/500px-Chengde_Mountain_Resort_22658-Chengde_%2830499380177%29.jpg",
  "shijiazhuang": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/Zhengding_County%2C_Shijiazhuang.jpg/500px-Zhengding_County%2C_Shijiazhuang.jpg",
  "huhehaote": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ec/%E6%B8%85%E6%99%A8%E7%9A%84%E7%82%8A%E7%83%9F_-_Morning_Smoke_from_Mongolian_Yurts_-_2011.06_-_panoramio.jpg/500px-%E6%B8%85%E6%99%A8%E7%9A%84%E7%82%8A%E7%83%9F_-_Morning_Smoke_from_Mongolian_Yurts_-_2011.06_-_panoramio.jpg",
  "qinhuangdao": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Shanhaiguan_great_wall.jpg/500px-Shanhaiguan_great_wall.jpg",
  "shenyang": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/%E6%B2%88%E9%98%B3%E9%9D%92%E5%B9%B4%E5%85%AC%E5%9B%AD.jpg/500px-%E6%B2%88%E9%98%B3%E9%9D%92%E5%B9%B4%E5%85%AC%E5%9B%AD.jpg",
  "changchun": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/25279-Changchun%2C_Museum_of_the_Imperial_Palace_of_Manchukuo.jpg/500px-25279-Changchun%2C_Museum_of_the_Imperial_Palace_of_Manchukuo.jpg",
  "yanji": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/43/%E4%B8%AD%E5%9B%BD%E6%9C%9D%E9%B2%9C%E6%97%8F%E6%B0%91%E4%BF%97%E5%9B%AD.jpg/500px-%E4%B8%AD%E5%9B%BD%E6%9C%9D%E9%B2%9C%E6%97%8F%E6%B0%91%E4%BF%97%E5%9B%AD.jpg",
  "haerbin": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Harbin_Ice_Festival.jpg/500px-Harbin_Ice_Festival.jpg",
  "dalian": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/04/Xinghai_Square_.jpg/500px-Xinghai_Square_.jpg",
  "nanjing": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Nanjing_CBD_from_City_Wall.jpg/500px-Nanjing_CBD_from_City_Wall.jpg",
  "suzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/%E4%B8%9C%E6%96%B9%E4%B9%8B%E9%97%A81.jpg/500px-%E4%B8%9C%E6%96%B9%E4%B9%8B%E9%97%A81.jpg",
  "hangzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a0/Huanglong_%26_Broken_Bridge_-_Hangzhou_City_%26_West_Lake_near_Broken_Bridge.jpg/500px-Huanglong_%26_Broken_Bridge_-_Hangzhou_City_%26_West_Lake_near_Broken_Bridge.jpg",
  "yangzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/The_Five_Pavilion_bridge.jpg/500px-The_Five_Pavilion_bridge.jpg",
  "shaoxing": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d8/Shaoxing_Bazi_Qiao_2017.12.09_16-16-06.jpg/500px-Shaoxing_Bazi_Qiao_2017.12.09_16-16-06.jpg",
  "wuxi": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/%E9%94%A1%E5%B1%B1%E9%BE%99%E5%85%89%E5%A1%94.jpg/500px-%E9%94%A1%E5%B1%B1%E9%BE%99%E5%85%89%E5%A1%94.jpg",
  "ningbo": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/Tianyi_Square_2019-07_01.jpg/500px-Tianyi_Square_2019-07_01.jpg",
  "huangshan": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Huangshan_pic_4.jpg/500px-Huangshan_pic_4.jpg",
  "jinan": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Jinan_Baotu_Spring_pond-20150519-RM-174132.jpg/500px-Jinan_Baotu_Spring_pond-20150519-RM-174132.jpg",
  "quanzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/20230130_Old_City_of_Quanzhou_01.jpg/500px-20230130_Old_City_of_Quanzhou_01.jpg",
  "jingdezhen": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Taoxichuan_20241019.jpg/500px-Taoxichuan_20241019.jpg",
  "xiamen": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/%E9%BC%93%E6%B5%AA%E5%B1%BF_-_panoramio.jpg/500px-%E9%BC%93%E6%B5%AA%E5%B1%BF_-_panoramio.jpg",
  "qingdao": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Qingdao_Harbour_51341-Qingdao_%2849055637186%29.jpg/500px-Qingdao_Harbour_51341-Qingdao_%2849055637186%29.jpg",
  "luoyang": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Longmen_Grottoes_3.jpg/500px-Longmen_Grottoes_3.jpg",
  "kaifeng": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/%E9%BE%99%E4%BA%AD%E5%85%AC%E5%9B%AD_-_panoramio_%282%29.jpg/500px-%E9%BE%99%E4%BA%AD%E5%85%AC%E5%9B%AD_-_panoramio_%282%29.jpg",
  "wuhan": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/%E6%AD%A6%E6%B1%89%E9%BB%84%E9%B9%A4%E6%A5%BC.jpg/500px-%E6%AD%A6%E6%B1%89%E9%BB%84%E9%B9%A4%E6%A5%BC.jpg",
  "zhengzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b6/Zhengzhou_CBD.JPG/500px-Zhengzhou_CBD.JPG",
  "hefei": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/%E5%AE%89%E5%BE%BD%E5%90%88%E8%82%A5%E5%8C%85%E5%85%AC%E7%A5%A0.jpg/500px-%E5%AE%89%E5%BE%BD%E5%90%88%E8%82%A5%E5%8C%85%E5%85%AC%E7%A5%A0.jpg",
  "changsha": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/%E7%88%B1%E6%99%9A%E4%BA%AD%EF%BC%88%E7%A7%8B-%E4%BE%A7%E9%9D%A2%EF%BC%89.jpg/500px-%E7%88%B1%E6%99%9A%E4%BA%AD%EF%BC%88%E7%A7%8B-%E4%BE%A7%E9%9D%A2%EF%BC%89.jpg",
  "zhangjiajie": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/77/1_tianzishan_wulingyuan_zhangjiajie_2012.jpg/500px-1_tianzishan_wulingyuan_zhangjiajie_2012.jpg",
  "shangrao": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/19190-SanQingShan_%2845434925915%29.jpg/500px-19190-SanQingShan_%2845434925915%29.jpg",
  "jiujiang": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/Small_Lushan_waterfall.jpg/500px-Small_Lushan_waterfall.jpg",
  "fenghuang": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Fenghuang_hunan.jpg/500px-Fenghuang_hunan.jpg",
  "guangzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Canton_Tower_20241027.jpg/500px-Canton_Tower_20241027.jpg",
  "shenzhen": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Commercial_area_of_futian_to_east2020.jpg/500px-Commercial_area_of_futian_to_east2020.jpg",
  "chaozhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Paifangjie_%28cropped%29.jpg/500px-Paifangjie_%28cropped%29.jpg",
  "hongkong": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/International_Commerce_Centre_on_Victoria_Harbour.jpg/500px-International_Commerce_Centre_on_Victoria_Harbour.jpg",
  "haikou": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Altstadt_von_Haikou_%28Hainan%29.jpg/500px-Altstadt_von_Haikou_%28Hainan%29.jpg",
  "sanya": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/SuperStar_Aquarius_at_Phoenix_Island%2C_Sanya_Bay_-_01.jpg/500px-SuperStar_Aquarius_at_Phoenix_Island%2C_Sanya_Bay_-_01.jpg",
  "guilin": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/92/1_li_jiang_guilin_yangshuo_2011.jpg/500px-1_li_jiang_guilin_yangshuo_2011.jpg",
  "chongqing": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/September_2025_in_Chongqing_05.jpg/500px-September_2025_in_Chongqing_05.jpg",
  "guiyang": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/%E7%94%B2%E7%A7%80%E6%A5%BC%E5%A4%9C%E6%99%AF%EF%BC%8C%E8%B4%B5%E5%B7%9E_202403_3.jpg/500px-%E7%94%B2%E7%A7%80%E6%A5%BC%E5%A4%9C%E6%99%AF%EF%BC%8C%E8%B4%B5%E5%B7%9E_202403_3.jpg",
  "kunming": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Shilin_Yunnan_China_Shilin-Stone-Forest-03a.jpg/500px-Shilin_Yunnan_China_Shilin-Stone-Forest-03a.jpg",
  "dali": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/ff/Chongsheng_Temple_%2811050634113%29.jpg/500px-Chongsheng_Temple_%2811050634113%29.jpg",
  "lijiang": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Black_Dragon_%E9%BB%91%E9%BE%99%E6%BD%AD_%285496141333%29.jpg/500px-Black_Dragon_%E9%BB%91%E9%BE%99%E6%BD%AD_%285496141333%29.jpg",
  "xianggelila": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/%E6%9D%BE%E8%B5%9E%E6%9E%97%E5%AF%BA_-_%E5%85%A8%E6%99%AF_-_2025-05-07_09_%28cropped%29.jpg/500px-%E6%9D%BE%E8%B5%9E%E6%9E%97%E5%AF%BA_-_%E5%85%A8%E6%99%AF_-_2025-05-07_09_%28cropped%29.jpg",
  "jiuzhaigou": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/28/1_jiuzhaigou_valley_wu_hua_hai_2011b.jpg/500px-1_jiuzhaigou_valley_wu_hua_hai_2011b.jpg",
  "xishuangbanna": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Jinghongcity.jpg/500px-Jinghongcity.jpg",
  "lasa": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4f/Potala.jpg/500px-Potala.jpg",
  "linzhi": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/%E9%9B%85%E9%B2%81%E8%97%8F%E5%B8%83%E5%A4%A7%E5%B3%A1%E8%B0%B7Q30026988.jpg/500px-%E9%9B%85%E9%B2%81%E8%97%8F%E5%B8%83%E5%A4%A7%E5%B3%A1%E8%B0%B7Q30026988.jpg",
  "dunhuang": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Jiucenglou_of_Mogao_Caves.jpg/500px-Jiucenglou_of_Mogao_Caves.jpg",
  "lanzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Skyline_Lanzhou_August_2025.jpg/500px-Skyline_Lanzhou_August_2025.jpg",
  "xining": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/202606_Qinghai_Lake_04.jpg/500px-202606_Qinghai_Lake_04.jpg",
  "yinchuan": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/93/%E8%B4%BA%E5%85%B0%E5%B1%B1%E5%B2%A9%E7%94%BB1.jpg/500px-%E8%B4%BA%E5%85%B0%E5%B1%B1%E5%B2%A9%E7%94%BB1.jpg",
  "kashi": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/H%C3%ABytgah_Mosque%2C_Kashi_%2820230923100109%29.jpg/500px-H%C3%ABytgah_Mosque%2C_Kashi_%2820230923100109%29.jpg",
  "yili": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Kalajun_Grassland.jpg/500px-Kalajun_Grassland.jpg",
  "leshan": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/36275-Leshan_%2849067653383%29.jpg/500px-36275-Leshan_%2849067653383%29.jpg",
  "taiyuan": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b9/Lingshi_Jinci_Miao_2013.08.24_16-15-59.jpg/500px-Lingshi_Jinci_Miao_2013.08.24_16-15-59.jpg",
  "taian": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Jade_Emperor_Peak_of_Mount_Tai_%E6%B3%B0%E5%B1%B1%E7%8E%89%E7%9A%87%E9%A1%B6_2007_075.jpg/500px-Jade_Emperor_Peak_of_Mount_Tai_%E6%B3%B0%E5%B1%B1%E7%8E%89%E7%9A%87%E9%A1%B6_2007_075.jpg",
  "jining": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Zhou_Gong_Miao_3.jpg/500px-Zhou_Gong_Miao_3.jpg",
  "datong": "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Datong_Ancient_City_Wall_%2854578074197%29.jpg/500px-Datong_Ancient_City_Wall_%2854578074197%29.jpg",
  "jinzhong": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Pingyao_Shilou_2013.08.25_07-01-33.jpg/500px-Pingyao_Shilou_2013.08.25_07-01-33.jpg",
  "xinzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f8/Mount_Wutai.JPG/500px-Mount_Wutai.JPG",
  "yantai": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/PenglaiPavilion.jpg/500px-PenglaiPavilion.jpg",
  "weihai": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Gate_of_happiness_%E5%B1%B1%E4%B8%9C_%E5%A8%81%E6%B5%B7_-_panoramio.jpg/500px-Gate_of_happiness_%E5%B1%B1%E4%B8%9C_%E5%A8%81%E6%B5%B7_-_panoramio.jpg",
  "zhoushan": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Zhoushan_cityview.jpg/500px-Zhoushan_cityview.jpg",
  "jiaxing": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Views_from_Haogu_Pagoda.jpg/500px-Views_from_Haogu_Pagoda.jpg",
  "huzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/20090912_Moganshan_4753.jpg/500px-20090912_Moganshan_4753.jpg",
  "wenzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/Vue_g%C3%A9n%C3%A9rale_de_Wenzhou.JPG/500px-Vue_g%C3%A9n%C3%A9rale_de_Wenzhou.JPG",
  "nanping": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/82/Wuyi_Mountains_Sea_of_clouds_4.jpg/500px-Wuyi_Mountains_Sea_of_clouds_4.jpg",
  "fuzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Fuzhou_Taixi_CBD.jpg/500px-Fuzhou_Taixi_CBD.jpg",
  "yichang": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Geheyan_Dam_06.jpg/500px-Geheyan_Dam_06.jpg",
  "shiyan": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/%E6%AD%A6%E5%BD%93%E5%B1%B1%E7%B4%AB%E9%9C%84%E5%AE%AB_%2814739990839%29.jpg/500px-%E6%AD%A6%E5%BD%93%E5%B1%B1%E7%B4%AB%E9%9C%84%E5%AE%AB_%2814739990839%29.jpg",
  "enshi": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Enshi_Grand_Canyon_20240725.jpg/500px-Enshi_Grand_Canyon_20240725.jpg",
  "beihai": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/%E5%8C%97%E6%B5%B7%E9%93%B6%E6%BB%A9%E8%83%9C%E6%99%AF_-_panoramio.jpg/500px-%E5%8C%97%E6%B5%B7%E9%93%B6%E6%BB%A9%E8%83%9C%E6%99%AF_-_panoramio.jpg",
  "zhuhai": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Zhuhai_Fisher_Girl_statue_dllu.jpg/500px-Zhuhai_Fisher_Girl_statue_dllu.jpg",
  "foshan": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/af/Foshan_Ancestral_Temple_3.jpg/500px-Foshan_Ancestral_Temple_3.jpg",
  "shantou": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Shantou_harbour_and_skyline_viewed_from_Double_Island_June_2022.jpg/500px-Shantou_harbour_and_skyline_viewed_from_Double_Island_June_2022.jpg",
  "zhaoqing": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/13/%E4%B8%83%E6%98%9F%E5%B2%A9%E5%BE%80%E5%B8%82%E5%8C%BA%E6%96%B9%E5%90%91%E8%BF%9C%E7%9C%BA.JPG/500px-%E4%B8%83%E6%98%9F%E5%B2%A9%E5%BE%80%E5%B8%82%E5%8C%BA%E6%96%B9%E5%90%91%E8%BF%9C%E7%9C%BA.JPG",
  "shaoguan": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/39002-Danxiashan_%2848989060302%29.jpg/500px-39002-Danxiashan_%2848989060302%29.jpg",
  "chenzhou": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Natural_fog_pervades_Dongjiang_Lake_of_China.jpg/500px-Natural_fog_pervades_Dongjiang_Lake_of_China.jpg",
  "hengyang": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/90/Zhurong_Hall%2C_Mount_Heng_%28Hunan%29%2C_picture2.jpg/500px-Zhurong_Hall%2C_Mount_Heng_%28Hunan%29%2C_picture2.jpg",
  "yueyang": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Frontal_view_of_Yueyang_Tower%2C_Hunan%2C_China1.jpg/500px-Frontal_view_of_Yueyang_Tower%2C_Hunan%2C_China1.jpg",
  "zhangye": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/cc/Zhangye_Danxia.JPG/500px-Zhangye_Danxia.JPG",
  "jiayuguan": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e7/Jiayuguan%2C_China_Bebop_Drone_2015-09-17T153652%2B0000_42DA9A.jpg/500px-Jiayuguan%2C_China_Bebop_Drone_2015-09-17T153652%2B0000_42DA9A.jpg",
  "tianshui": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Maijishan_grottoes.jpg/500px-Maijishan_grottoes.jpg",
  "turpan": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ae/Turpan-jiaohe-ruinas-d16.jpg/500px-Turpan-jiaohe-ruinas-d16.jpg",
  "altay": "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/%E5%96%80%E7%BA%B3%E6%96%AF%E6%99%AF%E5%8C%BA%E6%9C%88%E4%BA%AE%E6%B9%BE.jpg/500px-%E5%96%80%E7%BA%B3%E6%96%AF%E6%99%AF%E5%8C%BA%E6%9C%88%E4%BA%AE%E6%B9%BE.jpg",
  "yanan": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/17/Baota_Mountain_4.jpg/500px-Baota_Mountain_4.jpg",
  "shigatse": "https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Tashilhunpo_Monastery_and_mountain_behind.jpg/500px-Tashilhunpo_Monastery_and_mountain_behind.jpg",
  "baoshan": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/%E7%83%AD%E6%B5%B7_%E5%A4%A7%E6%BB%9A%E9%94%85_-_panoramio.jpg/500px-%E7%83%AD%E6%B5%B7_%E5%A4%A7%E6%BB%9A%E9%94%85_-_panoramio.jpg",
  "anshun": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/%E9%BB%84%E6%9E%9C%E6%A0%91%E7%80%91%E5%B8%83%EF%BC%8C%E8%B4%B5%E5%B7%9E_202403.jpg/500px-%E9%BB%84%E6%9E%9C%E6%A0%91%E7%80%91%E5%B8%83%EF%BC%8C%E8%B4%B5%E5%B7%9E_202403.jpg",
  "qiandongnan": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Xijiang_Miao_Village.jpg/500px-Xijiang_Miao_Village.jpg",
  "tongren": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/ce/Mushroom_Rock%2C_Mount_Fanjing%2C_31_March_2020b.jpg/500px-Mushroom_Rock%2C_Mount_Fanjing%2C_31_March_2020b.jpg",
  // 2026-11 补位城市（此前缺图，卡片/Hero 回退成区域渐变）：
  // 潍坊 = 白浪河（潍坊母亲河，维基词条首图）；宜宾 = 宜宾城市鸟瞰（维基词条首图）
  "weifang": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/20211212_Bailang_River_04.jpg/500px-20211212_Bailang_River_04.jpg",
  "yibin": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Yibin_birdview.jpg/500px-Yibin_birdview.jpg",
  "hulunbuir": "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/%E5%92%8C%E8%B0%90%E7%9A%84%E8%8D%89%E5%8E%9F_%289524284884%29.jpg/500px-%E5%92%8C%E8%B0%90%E7%9A%84%E8%8D%89%E5%8E%9F_%289524284884%29.jpg",
  "yichun": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Sight_of_the_city_from_the_top_of_Xing%27an_Tower%2C_Yichun%2C_Heilongjiang%2C_China.jpg/500px-Sight_of_the_city_from_the_top_of_Xing%27an_Tower%2C_Yichun%2C_Heilongjiang%2C_China.jpg",
  "qiannan": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/%E9%83%BD%E5%8C%80%E7%99%BE%E5%AD%90%E6%A1%A5.jpg/500px-%E9%83%BD%E5%8C%80%E7%99%BE%E5%AD%90%E6%A1%A5.jpg",
  "qianxinan": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/Wan_Feng_Lin_River.jpg/500px-Wan_Feng_Lin_River.jpg",
  "macau": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Ru%C3%ADnas_de_S%C3%A3o_Paulo_28-09-2023.jpg/500px-Ru%C3%ADnas_de_S%C3%A3o_Paulo_28-09-2023.jpg",
  "chongzuo": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/%E5%BE%9E%E4%B8%AD%E5%9C%8B%E5%A2%83%E5%85%A7%E8%A7%80%E7%9C%8B%E7%9A%84%E5%BE%B7%E5%A4%A9%E7%80%91%E5%B8%83.jpg/500px-%E5%BE%9E%E4%B8%AD%E5%9C%8B%E5%A2%83%E5%85%A7%E8%A7%80%E7%9C%8B%E7%9A%84%E5%BE%B7%E5%A4%A9%E7%80%91%E5%B8%83.jpg",
  // 百色：乐业穿洞天坑（大石围天坑群所在县，属百色）的喀斯特峰丛。
  // 原「右江区中山桥 2013」已 404（2026-11 实测），换成本图。
  "baise": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/%E4%B9%90%E4%B8%9A%E7%A9%BF%E6%B4%9E%E5%A4%A9%E5%9D%9120141003_-_panoramio_%2857%29.jpg/500px-%E4%B9%90%E4%B8%9A%E7%A9%BF%E6%B4%9E%E5%A4%A9%E5%9D%9120141003_-_panoramio_%2857%29.jpg",
  "qingyuan": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/%E6%B8%85%E8%BF%9C%E5%B8%82%E5%8C%BA%E5%A4%A9%E9%99%85%E7%BA%BF.jpg/500px-%E6%B8%85%E8%BF%9C%E5%B8%82%E5%8C%BA%E5%A4%A9%E9%99%85%E7%BA%BF.jpg",
  "liangshan": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/%E9%82%9B%E6%B5%B7%E9%9D%92%E9%BE%99%E6%B9%BE%E6%B2%99%E6%BB%A9-%E6%B5%81%E6%B5%AA%E7%9A%84%E7%8B%97%E7%8B%97_-_panoramio.jpg/500px-%E9%82%9B%E6%B5%B7%E9%9D%92%E9%BE%99%E6%B9%BE%E6%B2%99%E6%BB%A9-%E6%B5%81%E6%B5%AA%E7%9A%84%E7%8B%97%E7%8B%97_-_panoramio.jpg",
  "ordos": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/The_Skyline_of_Dongsheng_District%EF%BC%88northwest%EF%BC%892016.jpg/500px-The_Skyline_of_Dongsheng_District%EF%BC%88northwest%EF%BC%892016.jpg"
};

// 区域 → 两套深色渐变（[起点, 终点]），与小程序 --region-* 呼应
const REGION_GRADIENTS: Record<string, Array<[string, string]>> = {
  huabei: [
    ['#1f4a63', '#3c7fa3'],
    ['#26405a', '#4d6f8e']
  ],
  dongbei: [
    ['#233246', '#54789a'],
    ['#1d3b4d', '#5b7c99']
  ],
  huadong: [
    ['#123c5c', '#2B5B84'],
    ['#173f5f', '#356f9a']
  ],
  huazhong: [
    ['#17434a', '#2f7d88'],
    ['#1a4a4f', '#3b8a86']
  ],
  huanan: [
    ['#0f3f39', '#2F8F83'],
    ['#12463d', '#3aa08c']
  ],
  xinan: [
    ['#173a30', '#3E8E6E'],
    ['#1b4234', '#4b9a72']
  ],
  xibei: [
    ['#4a3517', '#9C7A3C'],
    ['#5a3f1c', '#b08a46']
  ]
};

function stableIndex(s: string, mod: number): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % mod;
}

export function gradientOf(cityId: string, region?: string): string {
  const pal = REGION_GRADIENTS[region || 'huadong'] || REGION_GRADIENTS.huadong;
  const [a, b] = pal[stableIndex(cityId, pal.length)];
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`;
}

export function imageOf(cityId: string): string | undefined {
  return CITY_IMAGES[cityId];
}

/** 客户端一律走本站 /api/img（服务端再取 Wikimedia 500px 缩略图），让 Cloudflare 能缓存。 */
export function proxiedImageOf(cityId: string): string | undefined {
  return imageOf(cityId) ? `/api/img?city=${encodeURIComponent(cityId)}` : undefined;
}

export interface Cover {
  photo?: string;
  gradient: string;
}

export function coverOf(route: { cityId: string; region?: string }): Cover {
  return {
    photo: proxiedImageOf(route.cityId),
    gradient: gradientOf(route.cityId, route.region)
  };
}
