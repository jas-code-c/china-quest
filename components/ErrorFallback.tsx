'use client';

/** 旧 HTML 缓存 + 新 deployment 的 router state header 解析失败 */
export function isRouterStateError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error || '');
  return /router state header|could not be parsed|router state/i.test(message);
}

export default function ErrorFallback({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset?: () => void;
}) {
  const stale = isRouterStateError(error);

  const refresh = () => {
    if (typeof window === 'undefined') return;
    // 带 cache-bust 参数强制取新 HTML，避免再次命中旧版本文档
    const url = new URL(window.location.href);
    url.searchParams.set('_refresh', String(Date.now()));
    window.location.replace(url.toString());
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FBF9F5] px-5 py-16">
      {/* 釉蓝远山 + 宣纸底纹，纯 CSS，不增加请求 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(900px 360px at 50% -10%, rgba(212,168,67,0.18), transparent 65%), radial-gradient(700px 320px at 50% 110%, rgba(43,91,132,0.14), transparent 70%)'
        }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 240"
        className="pointer-events-none absolute bottom-0 left-0 h-40 w-full text-glaze/10"
        fill="currentColor"
        preserveAspectRatio="none"
      >
        <path d="M0 240V150l180-92 120 74 150-104 180 112 150-72 180 96 150-60 180 74 150-52v114z" />
      </svg>

      <section className="relative w-full max-w-lg rounded-[28px] border border-[#E4D5B2] bg-white/90 px-8 py-10 text-center shadow-[0_18px_60px_rgba(31,45,61,0.10)] backdrop-blur-sm sm:px-12 sm:py-12">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D4A843]/45 bg-[#D4A843]/10 font-serif-cn text-2xl text-[#B0812F] shadow-[0_0_0_6px_rgba(212,168,67,0.06)]">
          旅
        </div>

        <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A89154]">
          {stale ? 'China Quest · Update Notice' : 'China Quest · Something went wrong'}
        </p>

        <h1 className="mt-3 font-serif-cn text-[26px] font-semibold leading-snug text-ink sm:text-[30px]">
          {stale ? "We've updated the app!" : 'This page took a wrong turn'}
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-[14px] leading-7 text-[#5A6A7A]">
          {stale
            ? 'Please refresh the page to continue. Your trip data is safe.'
            : "We couldn't load this page. Please try again or refresh."}
        </p>
        {stale ? (
          <p className="mt-2 text-[12px] leading-6 text-gray-400">
            我们刚刚更新了网站，请刷新页面继续。你的行程数据不会丢失。
          </p>
        ) : null}

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={refresh}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-glaze px-7 py-3 text-sm font-semibold text-white shadow-[0_8px_20px_rgba(43,91,132,0.22)] transition hover:-translate-y-0.5 hover:bg-glaze-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/40 sm:w-auto"
          >
            Refresh Page
            <span aria-hidden="true">↻</span>
          </button>
          {reset ? (
            <button
              type="button"
              onClick={reset}
              className="inline-flex w-full items-center justify-center rounded-full border border-[#D4A843]/50 bg-white px-7 py-3 text-sm font-semibold text-[#9A7B3C] transition hover:border-[#D4A843] hover:bg-[#FBF7EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30 sm:w-auto"
            >
              Try Again
            </button>
          ) : null}
        </div>

        {error.digest ? (
          <p className="mt-7 text-[10px] tracking-wide text-gray-300">ref: {error.digest}</p>
        ) : null}
      </section>
    </main>
  );
}
