import type { AnchorHTMLAttributes } from 'react';

/** 联盟链接现在只是普通 <a>：真实 URL 只在 /api/go 服务端拼装后 302。 */
export default function AffiliateLink(props: AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...props} />;
}
