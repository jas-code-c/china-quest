'use client';

import { useTranslations } from 'next-intl';

interface ItemModalProps {
  item: {
    name: string;
    desc?: string;
    zhName: string; // 中文名，用于外链搜索 query
  } | null;
  open: boolean;
  onClose: () => void;
}

export default function ItemModal({ item, open, onClose }: ItemModalProps) {
  const t = useTranslations();
  if (!open || !item) return null;

  // 外链只用中文名（小程序的百科/地图体验一致），本地网络无关，a 标签 + href 即可
  const wiki = 'https://en.wikipedia.org/wiki/Special:Search?search=' + encodeURIComponent(item.zhName);
  // ⚠️ 地图跳转必须用国内合规服务：高德（Google Maps 在境内不可用，且属境外地图服务）
  const maps = 'https://www.amap.com/search?query=' + encodeURIComponent(item.zhName);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center"
      onClick={onClose}
    >
      <div
        className="w-full rounded-t-2xl bg-white p-5 shadow-xl sm:max-w-md sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-bold text-ink">{item.name}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-2xl leading-none text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-gray-600">
          {item.desc && item.desc.length > 0 ? item.desc : t('web_detail')}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href={wiki}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-full bg-glaze px-4 py-2 text-sm font-medium text-white hover:bg-glaze-dark"
          >
            {t('web_wikipedia')}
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
      </div>
    </div>
  );
}
