// lib/site.ts —— 站点级常量与 SEO 小工具
// 正式域名固定为 www.joinchinaquest.com（GSC 实测 www / 裸域同时被收录，会稀释权重 → 全站强制 www）。
// 预览部署（Vercel Preview）可用 NEXT_PUBLIC_SITE_URL 覆盖，否则分享卡片与 canonical 会指到预览域名。
// ⚠️ 无论默认域名还是环境变量覆盖，只要命中本域名就强制补 www，避免有人配了裸域又把重复内容放出来。

/** 正式域名（带 www，唯一权威）；canonical / sitemap / robots / OG / JSON-LD 全部从这里派生 */
export const SITE_DOMAIN = 'www.joinchinaquest.com';

/** 把裸域 joinchinaquest.com 归一成 www；其它 host（预览域名）原样保留 */
function forceWww(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname === 'joinchinaquest.com') u.hostname = 'www.joinchinaquest.com';
    return u.toString().replace(/\/+$/, '');
  } catch {
    return url.replace(/\/+$/, '');
  }
}

/** 绝对基础地址，不带结尾斜杠 */
export const SITE_URL = forceWww(process.env.NEXT_PUBLIC_SITE_URL || `https://${SITE_DOMAIN}`);

export const SITE_NAME = 'China Quest';

/** 把站内路径拼成绝对地址（已经是 http(s) 的原样返回） */
export function siteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;
  return SITE_URL + (path.startsWith('/') ? path : `/${path}`);
}

/** OG 的 locale 必须是「语言_地区」格式，next-intl 的纯语言码要映射一次 */
export const OG_LOCALE: Record<string, string> = {
  en: 'en_US',
  zh: 'zh_CN',
  ja: 'ja_JP',
  ko: 'ko_KR',
  fr: 'fr_FR',
  de: 'de_DE',
  es: 'es_ES',
  ru: 'ru_RU',
  ar: 'ar_SA',
  pt: 'pt_PT',
  it: 'it_IT',
  th: 'th_TH',
  vi: 'vi_VN',
  id: 'id_ID',
  ms: 'ms_MY',
  tr: 'tr_TR',
  nl: 'nl_NL'
};

/** 默认分享图（public/og.png，由 scripts/make-brand-assets.py 生成） */
export const OG_IMAGE = {
  url: '/og.png',
  width: 1200,
  height: 630,
  alt: 'China Quest — record your footprints and light up your China map'
};

/** 把长描述压到搜索引擎 / 分享卡片合适的长度（按词边界截断，中文按字截断） */
export function metaDescription(text: string, max = 155): string {
  const s = String(text || '').replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const head = s.slice(0, max);
  const cut = head.lastIndexOf(' ');
  // 中文没有空格，lastIndexOf 会返回 -1，此时直接按字截断
  const body = cut > max * 0.6 ? head.slice(0, cut) : head;
  return body.replace(/[,;:·—-]$/, '') + '…';
}
