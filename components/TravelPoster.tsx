'use client';

// components/TravelPoster.tsx —— 成就墙海报（1080×1920）
//
// 交互：点按钮 → 现场用 Canvas 画一张 → 弹窗预览 → 下载 / 分享到 X、Facebook。
// 图片**不上传**：全部在浏览器内生成，避免把用户行程数据发到服务端。

import { useCallback, useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { canvasToBlob, downloadCanvas, facebookIntent, renderTravelPoster, xIntent, type PosterRadar } from '@/lib/poster';
import { useAuthUser } from '@/lib/cloudbase';

export default function TravelPoster({
  cities,
  score,
  levelLabel,
  levelIndex,
  tierTotal = 5,
  radar
}: {
  cities: number;
  score: number;
  levelLabel: string;
  levelIndex: number;
  tierTotal?: number;
  radar: PosterRadar[];
}) {
  const t = useTranslations();
  const locale = useLocale();
  const user = useAuthUser();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const [preview, setPreview] = useState('');
  const [hint, setHint] = useState('');

  const siteLabel = 'JoinChinaQuest.com';

  const build = useCallback(async () => {
    setBusy(true);
    setError('');
    setHint('');
    try {
      const c = await renderTravelPoster({
        cities,
        score,
        levelLabel,
        levelIndex,
        tierTotal,
        radar,
        slogan: t('app_slogan'),
        date: new Date().toISOString().slice(0, 10),
        labels: {
          eyebrow: t('poster_eyebrow'),
          cities: t('poster_cities'),
          badge: t('poster_badge'),
          radar: t('poster_radar'),
          score: t('level_score'),
          site: siteLabel
        }
      });
      const blob = await canvasToBlob(c);
      setCanvas(c);
      setPreview(blob ? URL.createObjectURL(blob) : c.toDataURL('image/png'));
      return c;
    } catch {
      setError(t('poster_fail'));
      return null;
    } finally {
      setBusy(false);
    }
  }, [cities, score, levelLabel, levelIndex, tierTotal, radar, t, siteLabel]);

  // 打开时生成一次；关闭后释放 objectURL，避免来回开关堆积内存
  useEffect(() => {
    if (!open) return;
    void build();
    return () => {
      setPreview((p) => {
        if (p.startsWith('blob:')) URL.revokeObjectURL(p);
        return '';
      });
      setCanvas(null);
    };
  }, [open, build]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!hint) return;
    const id = setTimeout(() => setHint(''), 4200);
    return () => clearTimeout(id);
  }, [hint]);

  const fileName = `china-quest-poster-${new Date().toISOString().slice(0, 10)}.png`;

  async function download() {
    const c = canvas || (await build());
    if (!c) return;
    const ok = await downloadCanvas(c, fileName);
    if (!ok) setError(t('poster_fail'));
  }

  async function saveForSocial() {
    await download();
    setHint(t('poster_ig_hint'));
  }

  const pageUrl = typeof window === 'undefined' ? '' : `${window.location.origin}/${locale}`;
  const shareText = `${t('poster_share_text', { n: cities })}`;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          // 访客模式：海报属于「高价值成果」，这里才强制登录
          if (!user) {
            window.dispatchEvent(
              new CustomEvent('tt-open-badge-lock', {
                detail: { message: t('guest_master_signin_msg') }
              })
            );
            return;
          }
          setOpen(true);
        }}
        className="inline-flex items-center gap-2 rounded-xl bg-[#D4A843] px-4 py-2.5 text-[13px] font-bold text-[#20180A] shadow-[0_6px_16px_rgba(212,168,67,0.32)] transition hover:-translate-y-0.5 hover:bg-[#E3BA5D] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D4A843]/40"
      >
        <span aria-hidden="true">📸</span>
        {t('poster_btn')}
      </button>

      {open
        ? (
          <div className="fixed inset-0 z-[1400] flex items-center justify-center p-4 sm:p-6">
            {/* 遮罩：点击关闭 */}
            <button
              type="button"
              aria-label={t('item_detail_close')}
              onClick={() => setOpen(false)}
              className="absolute inset-0 h-full w-full cursor-default bg-black/65 backdrop-blur-[2px]"
            />

            {/* 定位层：承载固定关闭按钮，使其不随长图滚动而移动 */}
            <div className="relative w-full max-w-4xl">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={t('item_detail_close')}
                className="absolute right-4 top-4 z-50 grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white shadow-lg backdrop-blur-sm transition hover:bg-black/70 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>

              {/* 滚动主体：海报 + 操作区整体可在弹窗内上下滑动 */}
              <div
                role="dialog"
                aria-modal="true"
                aria-label={t('poster_title')}
                className="max-h-[90dvh] w-full max-w-[90vw] overflow-y-auto rounded-2xl bg-white shadow-2xl sm:flex sm:flex-row"
              >
                {/* 预览：图片宽度自适应、高度受限于可视区，顶部完整露出 */}
                <div className="relative flex items-center justify-center bg-[#0B1F2E] p-3 sm:flex-1 sm:p-4">
                  {busy ? (
                    <p className="py-16 text-sm text-white/70">{t('poster_working')}</p>
                  ) : preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={preview}
                      alt={t('poster_title')}
                      className="h-auto max-h-[56dvh] max-w-full rounded-lg object-contain shadow-[0_18px_50px_rgba(0,0,0,0.45)] sm:max-h-[72dvh]"
                    />
                  ) : (
                    <p className="py-16 text-sm text-white/70">{error || t('poster_fail')}</p>
                  )}
                </div>

                {/* 操作区 */}
                <div className="flex w-full shrink-0 flex-col justify-between gap-4 p-5 sm:w-[300px]">
                  <div>
                    <h2 className="text-base font-semibold text-ink">{t('poster_title')}</h2>
                    <p className="mt-1 text-[12px] leading-relaxed text-gray-500">{t('poster_desc')}</p>

                    <dl className="mt-3 grid grid-cols-2 gap-2 text-center">
                      <div className="rounded-lg bg-[#F7F1E3] px-2 py-2">
                        <dt className="text-[10px] uppercase tracking-wide text-gray-400">{t('poster_cities')}</dt>
                        <dd className="text-lg font-bold text-ink">{cities}</dd>
                      </div>
                      <div className="rounded-lg bg-[#F7F1E3] px-2 py-2">
                        <dt className="text-[10px] uppercase tracking-wide text-gray-400">{t('level_score')}</dt>
                        <dd className="text-lg font-bold text-ink">{score}</dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={download}
                      disabled={busy}
                      className="w-full rounded-xl bg-glaze px-4 py-2.5 text-[13px] font-bold text-[#F3E7C8] transition hover:bg-glaze-dark disabled:opacity-50"
                    >
                      {t('poster_download')}
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={xIntent(shareText, pageUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-gray-200 px-3 py-2 text-center text-[12px] font-semibold text-ink transition hover:border-glaze/40 hover:text-glaze"
                      >
                        {t('poster_share_x')}
                      </a>
                      <a
                        href={facebookIntent(pageUrl, shareText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-gray-200 px-3 py-2 text-center text-[12px] font-semibold text-ink transition hover:border-glaze/40 hover:text-glaze"
                      >
                        {t('poster_share_fb')}
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={saveForSocial}
                      disabled={busy}
                      className="w-full rounded-xl border border-dashed border-[#D9CFBB] bg-[#FBF8F0] px-3 py-2 text-[11.5px] font-semibold text-[#8A6A25] transition hover:border-[#D4A843] disabled:opacity-50"
                    >
                      {t('poster_save_ig')}
                    </button>

                    <p className="text-[10.5px] leading-relaxed text-gray-400">{t('poster_ig_hint')}</p>
                    {hint ? <p className="text-[11px] font-medium text-[#2E7D6B]">{hint}</p> : null}
                    {error ? <p className="text-[11px] font-medium text-red-500">{error}</p> : null}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )
        : null}
    </>
  );
}
