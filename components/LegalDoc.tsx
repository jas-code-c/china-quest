import Link from 'next/link';

/**
 * 法务长文排版（隐私政策 / 服务条款共用）。
 *
 * 为什么不用 @tailwindcss/typography 的 prose：
 * 项目没装这个插件，而且 prose 的默认标题/行高与站点（釉蓝 + 思源宋体标题）不搭。
 * 这里用固定的一套字号/行高/间距，长文在移动端和 RTL 下都可读：
 *   · 正文 14.5px / 1.85 行高 —— 中文与拉丁文都够松；
 *   · 段落间距 12px、章节间距 28px —— 靠留白分层，不用分割线打断阅读；
 *   · 全部用逻辑属性（ps/pe/border-s），阿拉伯语 RTL 下自动镜像。
 */

export type LegalSection = { title: string; body: string };

type Props = {
  locale: string;
  kicker: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  backLabel: string;
  otherHref: string;
  otherLabel: string;
};

export default function LegalDoc({
  locale,
  kicker,
  title,
  updated,
  intro,
  sections,
  backLabel,
  otherHref,
  otherLabel
}: Props) {
  return (
    <article className="mx-auto max-w-3xl px-4 pb-28 pt-10 sm:py-14">
      <header className="mb-8">
        <Link
          href={`/${locale}`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-glaze hover:underline"
        >
          <span className="rtl:rotate-180" aria-hidden="true">
            ←
          </span>{' '}
          {backLabel}
        </Link>

        {/* 品牌 kicker 是固定英文串；RTL 下加 dir="ltr" 锁住「China Quest · Legal」的点号顺序 */}
        <p dir="ltr" className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-glaze/70">
          {kicker}
        </p>
        <h1 className="font-serif-cn text-[26px] font-semibold leading-tight text-ink sm:text-[32px]">{title}</h1>
        <p className="mt-2.5 text-xs text-gray-500">{updated}</p>
      </header>

      {/* 导语：左侧釉蓝竖条，与 FAQ 摘要同一套视觉语言 */}
      <p className="border-s-[3px] border-glaze/30 bg-white/55 py-2.5 pe-3 ps-3.5 text-[13.5px] leading-relaxed text-[#4A5A6A] sm:text-sm">
        {intro}
      </p>

      <div className="mt-9 space-y-7">
        {sections.map((s, i) => (
          <section key={i}>
            <h2 className="font-serif-cn text-[17px] font-semibold leading-snug text-ink sm:text-[18px]">{s.title}</h2>
            <p className="mt-2 text-[14.5px] leading-[1.85] text-[#3F4C57]">{s.body}</p>
          </section>
        ))}
      </div>

      {/* 底部互链：隐私 ↔ 条款，方便审核员与用户直接切换 */}
      <nav className="mt-10 border-t border-[#EAE3D4] pt-5 text-[12.5px] text-gray-500">
        <Link href={otherHref} className="font-medium text-glaze hover:underline">
          {otherLabel}
        </Link>
      </nav>
    </article>
  );
}
