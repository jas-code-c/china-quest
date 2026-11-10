'use client';

// components/CommentSection.tsx —— 旅行者留言（Traveler Tips）
//
// 用于「分享落地页」与「路线详情页」底部：
//   · 未登录：只看列表，提示登录后才能发
//   · 已登录：输入框（≤500 字）+ 发布；同一 target 1 分钟 1 条
//   · 乐观更新：先插入 pending 条目，失败再回滚并提示
import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useAuthUser } from '@/lib/cloudbase';
import {
  addComment,
  commentsAvailable,
  fetchComments,
  lastCommentAt,
  markCommentSent,
  resolveNickname,
  type TravelComment
} from '@/lib/comments';

const MAX_LEN = 500;
const RATE_MS = 60_000;

export default function CommentSection({
  targetId,
  className = ''
}: {
  targetId: string;
  className?: string;
}) {
  const t = useTranslations();
  const user = useAuthUser();

  const [list, setList] = useState<TravelComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    fetchComments(targetId).then((rows) => {
      if (!alive) return;
      if (rows) setList(rows);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [targetId]);

  /**
   * 留言显示名：来自 web_profiles.nickname（个人中心设置的昵称），
   * 未设置时才兜底 Traveler_xxxx —— 不再用邮箱前缀。
   */
  const [nickname, setNickname] = useState('');
  const uid = user?.uid || '';

  useEffect(() => {
    let alive = true;
    if (!uid) {
      setNickname('');
      return;
    }

    const load = () => {
      resolveNickname().then((n) => {
        if (alive) setNickname(n);
      });
    };

    load();
    // 在个人中心改了昵称后立刻同步，不必刷新页面
    window.addEventListener('tt-profile-updated', load);
    return () => {
      alive = false;
      window.removeEventListener('tt-profile-updated', load);
    };
  }, [uid]);

  const submit = useCallback(async () => {
    const content = text.trim();
    if (!content || sending) return;

    if (!user) {
      setNotice(t('comments_login'));
      window.dispatchEvent(new CustomEvent('tt-open-signin'));
      return;
    }
    if (content.length > MAX_LEN) {
      setError(t('comments_too_long'));
      return;
    }
    const last = lastCommentAt(targetId);
    if (Date.now() - last < RATE_MS) {
      setError(t('comments_rate'));
      return;
    }

    setError('');
    setNotice('');
    setSending(true);

    // 乐观更新：先插一条 pending（昵称若还没解析完就现查一次，绝不用邮箱前缀）
    const name = nickname || (await resolveNickname());
    const temp: TravelComment = {
      id: `pending_${Date.now()}`,
      content,
      nickname: name,
      createdAt: Date.now(),
      pending: true
    };
    setList((prev) => [temp, ...prev]);
    setText('');

    const saved = await addComment({ targetId, content, nickname });
    if (!saved) {
      setList((prev) => prev.filter((c) => c.id !== temp.id));
      setText(content);
      setError(t('comments_failed'));
      setSending(false);
      return;
    }

    markCommentSent(targetId);
    setList((prev) => [saved, ...prev.filter((c) => c.id !== temp.id)]);
    setSending(false);
  }, [text, sending, user, targetId, nickname, t]);

  return (
    <section className={`rounded-2xl border border-gray-200 bg-white/80 p-4 sm:p-5 ${className}`} aria-label={t('comments_title')}>
      <header className="mb-3">
        <h2 className="text-sm font-semibold text-ink">{t('comments_title')}</h2>
        <p className="mt-0.5 text-[11px] text-gray-400">{t('comments_sub')}</p>
      </header>

      {/* 输入区：仅登录可见 */}
      {user ? (
        <div className="mb-4">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value.slice(0, MAX_LEN));
              setError('');
            }}
            rows={3}
            placeholder={t('comments_placeholder')}
            maxLength={MAX_LEN}
            className="w-full resize-none rounded-xl border border-gray-200 bg-[#FBF9F5] px-3 py-2 text-[13px] leading-relaxed text-ink outline-none focus:border-glaze/50"
          />
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="min-w-0 truncate text-[10px] text-gray-400">
              {text.length}/{MAX_LEN}
              {nickname ? (
                <span className="ms-2 text-gray-400">· {t('comments_posting_as', { name: nickname })}</span>
              ) : null}
            </span>
            <button
              type="button"
              onClick={submit}
              disabled={!text.trim() || sending}
              className="rounded-lg bg-glaze px-3.5 py-1.5 text-[12px] font-semibold text-white transition hover:bg-glaze-dark disabled:opacity-40"
            >
              {sending ? t('share_loading') : t('comments_submit')}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('tt-open-signin'))}
          className="mb-4 w-full rounded-xl border border-dashed border-glaze/40 bg-glaze/5 px-3 py-2.5 text-[12px] font-medium text-glaze transition hover:bg-glaze/10"
        >
          {commentsAvailable() ? t('comments_login') : t('trip_local_only')}
        </button>
      )}

      {error ? <p className="mb-2 text-[11px] text-red-600">{error}</p> : null}
      {notice ? <p className="mb-2 text-[11px] text-amber-700">{notice}</p> : null}

      {/* 列表：时间倒序 */}
      {loading ? (
        <p className="py-4 text-center text-[12px] text-gray-400">{t('share_loading')}</p>
      ) : list.length === 0 ? (
        <p className="py-4 text-center text-[12px] text-gray-400">{t('comments_empty')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((c) => (
            <li key={c.id} className={`rounded-xl border border-gray-100 bg-white px-3 py-2 ${c.pending ? 'opacity-60' : ''}`}>
              <div className="mb-0.5 flex items-center justify-between gap-2">
                <span className="truncate text-[11px] font-medium text-glaze">{c.nickname || t('comments_guest')}</span>
                <time className="shrink-0 text-[10px] text-gray-400">{formatTime(c.createdAt)}</time>
              </div>
              <p className="whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-gray-700">{c.content}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function formatTime(ts: number): string {
  try {
    const d = new Date(ts);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  } catch {
    return '';
  }
}
