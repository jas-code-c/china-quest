import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // 允许 next/image 加载外链封面（加载失败时组件会退回 CSS 渐变，不会红屏）
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**'
      },
      // 城市专属地标图来自 Wikimedia Commons。
      // 只用 upload.wikimedia.org：thumb.wikimedia.org 会解析到 dyna.wikimedia.org，
      // 该域名在部分网络下不可达（2026-11 实测超时），封面与分享图会全部取不到。
      {
        protocol: 'https',
        hostname: 'upload.wikimedia.org',
        pathname: '/**'
      }
    ]
  },
  experimental: {
    // /api/og/[city] 兜底时要读 public/og.png，显式声明才会被打进 serverless 产物
    outputFileTracingIncludes: {
      '/api/og/*': ['./public/og.png']
    }
  }
};

export default withNextIntl(nextConfig);
