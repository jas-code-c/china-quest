// components/VisaFreeList.tsx —— FAQ 的 57 国 240 小时过境免签名单
//
// 国家名不手工翻译：用 Intl.DisplayNames 按当前 locale 生成，57 国 × 17 语零维护。
// 名单来源：中国国家移民管理局 2026-08-20 公告（欧洲 40 / 美洲 6 / 大洋洲 2 / 亚洲 9）。

import type { ReactNode } from 'react';

const GROUPS: Array<{ code: string; codes: string[] }> = [
  {
    code: 'europe',
    codes: [
      'AT','BE','CZ','DK','EE','FI','FR','DE','GR','HU','IS','IT','LV','LT','LU','MT','NL','PL','PT','SK','SI','ES','SE','CH','MC','RU','GB','IE','CY','BG','RO','UA','RS','HR','BA','ME','MK','AL','BY','NO'
    ]
  },
  { code: 'americas', codes: ['US','CA','BR','MX','AR','CL'] },
  { code: 'oceania', codes: ['AU','NZ'] },
  { code: 'asia', codes: ['KR','JP','SG','BN','AE','QA','ID','VN','KG'] }
];

function namesOf(locale: string, codes: string[]): string[] {
  let dn: Intl.DisplayNames | null = null;
  try {
    dn = new Intl.DisplayNames([locale], { type: 'region' });
  } catch {
    dn = null;
  }
  return codes.map((code) => {
    try {
      return dn?.of(code) || code;
    } catch {
      return code;
    }
  });
}

export default function VisaFreeList({
  locale,
  title,
  desc,
  note,
  labels
}: {
  locale: string;
  title: string;
  desc: string;
  note: string;
  labels: Record<string, string>;
}): ReactNode {
  return (
    <section className="mt-10" aria-labelledby="visa-list-heading">
      <h2 id="visa-list-heading" className="font-serif-cn text-[22px] font-semibold text-ink">
        {title}
      </h2>
      <p className="mt-2 text-[13px] leading-relaxed text-gray-500">{desc}</p>

      <div className="mt-4 flex flex-col gap-2">
        {GROUPS.map((g) => {
          const names = namesOf(locale, g.codes);
          return (
            <details key={g.code} className="group overflow-hidden rounded-xl border border-[#EAE3D4] bg-white/80">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-[13px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                <span>
                  {labels[g.code] || g.code}
                </span>
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0 text-gray-400 transition group-open:rotate-180"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </summary>
              <ul className="flex flex-wrap gap-1.5 border-t border-[#F0EADF] px-4 py-3">
                {names.map((name) => (
                  <li key={name} className="rounded-full bg-[#F7F3EA] px-2.5 py-1 text-[11.5px] text-gray-600">
                    {name}
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-gray-400">{note}</p>
    </section>
  );
}
