import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

/** robots.txt：放行内容页，挡住 API 与个人化页面（个人页另有 noindex meta 兜底） */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        // /api/og/ 是分享图，部分校验工具会顺着 og:image 抓它，必须放行
        allow: ['/', '/api/og/'],
        disallow: ['/api/', '/*/my-trip', '/*/profile', '/*/share/']
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
