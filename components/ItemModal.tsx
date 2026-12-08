'use client';

import AffiliateLink from '@/components/AffiliateLink';
import { useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import ModalCloseButton from './ModalCloseButton';
import { goHref } from '@/lib/affiliate-go';

interface ItemModalProps {
  item: {
    name: string;
    desc?: string;
    zhName: string; // 中文名，用于外链搜索 query
  } | null;
  /** 英文名（服务端按 itemKey 查好）：Klook 只认英文，非英语页面也要用它 */
  enName?: string;
  /** 官方 POI 的 itemKey：用于定位与埋点，不影响外链拼接 */
  itemKey?: string;
  /** 官方 POI 类型：决定 Klook 按钮的文案与显隐 */
  type?: string;
  /** 自定义地点（没有 itemKey）：极简模式，隐藏百科/详情，只留地图 + Klook 搜索 */
  custom?: boolean;
  open: boolean;
  onClose: () => void;
}

/** 类型 → Klook 文案 key；购物类无需门票，返回 null 表示整块隐藏 */
function klookLabelKey(type?: string): string | null {
  if (type === 'shopping') return null;
  if (type === 'culture') return 'aff_klook_culture';
  if (type === 'food') return 'aff_klook_food';
  return 'aff_klook_attraction';
}

const WIDE_LINK =
  'flex w-full items-center justify-center gap-1.5 rounded-xl border border-glaze/30 bg-glaze/5 px-4 py-2.5 text-sm font-semibold text-glaze transition hover:bg-glaze hover:text-white';

export default function ItemModal({
  item,
  enName,
  itemKey,
  type,
  custom,
  open,
  onClose
}: ItemModalProps) {
  const t = useTranslations();
  const locale = useLocale();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open || !item) return null;

  // ⚠️ 地图外链必须用国内合规服务：高德（href=amap.com）。文案已脱敏为通用「在地图中打开」，
  // 不再提及任何地图品牌；web_google_maps 只是历史 key 名，对外展示文案已无品牌字眼。
  const mapQuery = custom ? item.name : item.zhName;
  const maps = 'https://www.amap.com/search?query=' + encodeURIComponent(mapQuery);
  // 维基百科用英文名优先（站点对多语言 POI 名几乎搜不到），百度百科用中文名。
  const wikiHref = 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(enName || item.zhName);
  const baikeHref = 'https://baike.baidu.com/search/word?word=' + encodeURIComponent(item.zhName || enName || '');
  // 自定义地点是用户原文，没有英文名映射，只能按原文搜；官方 POI 一律用英文名
  const klookHref = goHref('klook', custom ? item.name : enName || item.name);
  const klookKey = custom ? 'custom_search_klook' : klookLabelKey(type);

  // 百科双端共存：按 locale 决定「主按钮(主推百科) + 副链接(备选百科)」，避免按钮过多 UI 臃肿。
  // 非中文：主推维基百科、副链接百度百科；中文：主推百度百科、副链接维基百科。
  const isZh = locale === 'zh';
  const primaryEnc = isZh
    ? { href: baikeHref, label: t('item_view_baidu') }
    : { href: wikiHref, label: t('item_view_wikipedia') };
  const secondaryEnc = isZh
    ? { href: wikiHref, label: t('item_try_wikipedia') }
    : { href: baikeHref, label: t('item_try_baidu') };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
      data-item-key={itemKey}
      data-custom={custom ? '1' : undefined}
    >
      <div
        className="tt-modal-panel relative rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 flex-1 text-lg font-bold text-ink">{item.name}</h3>
          <ModalCloseButton onClose={onClose} className="-mt-1 -me-1 shrink-0" />
        </div>

        {/* 自定义地点没有详情文案，极简模式只保留标题 + 两个外链 */}
        {!custom ? (
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            {item.desc && item.desc.length > 0 ? item.desc : t('web_detail')}
          </p>
        ) : null}

        {custom ? (
          <div className="mt-4 flex flex-col gap-2">
            <a href={maps} target="_blank" rel="noopener noreferrer" className={WIDE_LINK}>
              {t('custom_search_maps')}
              <span aria-hidden="true">↗</span>
            </a>
            {/* 门票/体验入口：Klook 作为唯一入口，独占整行 */}
            <AffiliateLink href={klookHref} target="_blank" rel="nofollow sponsored noopener noreferrer" title={t('aff_no_extra_cost')} className={WIDE_LINK}>
              {t('custom_search_klook')}
              <span aria-hidden="true">↗</span>
            </AffiliateLink>
          </div>
        ) : (
          <>
            {/* 百科双端共存：主按钮(维基/百度，按 locale) + 副链接(另一个)，避免按钮过多 UI 臃肿 */}
            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={primaryEnc.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full bg-glaze px-4 py-2 text-sm font-medium text-white hover:bg-glaze-dark"
              >
                {primaryEnc.label}
              </a>
              <a
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block rounded-full border border-glaze px-4 py-2 text-sm font-medium text-glaze hover:bg-glaze hover:text-white"
              >
                {t('web_google_maps')}
              </a>
            </div>
            <a
              href={secondaryEnc.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-xs text-gray-400 transition hover:text-glaze"
            >
              {secondaryEnc.label} <span aria-hidden="true">↗</span>
            </a>

            {/* 联盟：按条目类型投放。shopping 整块隐藏（购物不需要门票）；
                Klook 作为唯一门票入口，独占整行 */}
            {klookKey ? (
              <AffiliateLink href={klookHref} target="_blank" rel="nofollow sponsored noopener noreferrer" title={t('aff_no_extra_cost')} className={`${WIDE_LINK} mt-3`}>
                {t(klookKey)}
                <span aria-hidden="true">↗</span>
              </AffiliateLink>
            ) : null}
          </>
        )}

        {klookKey ? (
          <p className="mt-1.5 text-center text-[11px] leading-relaxed text-gray-400">{t('aff_note')}</p>
        ) : null}
      </div>
    </div>
  );
}
