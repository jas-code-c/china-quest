import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Railway / Docker 部署：产出最小 standalone server（自带所需 node_modules），
  // 配合 package.json 的 start 脚本直接 node .next/standalone/server.js
  output: 'standalone',
  // 尾斜杠统一交给 middleware 做单跳 301；否则 Next 先 308 再命中别名 301，形成重定向链
  skipTrailingSlashRedirect: true,
  // 允许 next/image 加载外链封面（加载失败时组件会退回 CSS 渐变，不会红屏）
  images: {
    // 🔴 2026-12 紧急：关闭 Vercel 图片优化。首页 Tab B 常驻 110 张城市缩略图，
    // 每张 /_next/image 都会从 Vercel 回源抓 Wikimedia 原图（单日 ~3GB Outgoing）。
    // 全局 unoptimized 让浏览器直连 Wikimedia / Unsplash，绕开图片优化出站流量。
    unoptimized: true,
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
  // 本地 250px 城市缩略图：同源静态资源，浏览器/CDN 长期缓存，二次加载 0 回源
  async headers() {
    return [
      {
        source: '/thumbs/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }]
      }
    ];
  },
  experimental: {
    // /api/og/[city] 兜底时要读 public/og.png，显式声明才会被打进 serverless 产物
    outputFileTracingIncludes: {
      '/api/og/*': ['./public/og.png']
    },
    // Railway / 自定义域名的 Server Action CSRF origin 白名单。
    // 注意：allowedOrigins 只解决 origin 校验，不解决「浏览器缓存旧 deployment 的 action id」。
    serverActions: {
      allowedOrigins: [
        '*.up.railway.app',
        'www.joinchinaquest.com',
        'joinchinaquest.com',
        // 本地开发
        'localhost:3000',
        '127.0.0.1:3000'
      ]
    }
  }
};

export default withNextIntl(nextConfig);
