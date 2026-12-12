'use client';

// components/CommentSection.tsx —— 旅行者留言（Traveler Tips）
//
// 用于「分享落地页」与「路线详情页」底部：
//   · 未登录：只看列表，提示登录后才能发；点赞 / 删除同样要求登录
//   · 已登录：输入框（≤500 字）+ 发布；同一 target 1 分钟 1 条
//   · 乐观更新：先插一条 pending 条目，失败再回滚并提示
//   · 点赞：写在 web_comment_likes（与评论分离，避免跨用户改评论的权限冲突）
//   · 删除：只对自己发的评论显示入口，二次确认后 remove()
//   · 等级：昵称旁显示 Lv.N，分数来自 user_progress.totalScore
import { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import ModalCloseButton from './ModalCloseButton';
import { useAuthReady, useAuthUser } from '@/lib/cloudbase';
import {
  addComment,
  commentsAvailable,
  deleteComment,
  fetchCommentLikes,
  fetchComments,
  fetchUserLevels,
  lastCommentAt,
  markCommentSent,
  resolveNickname,
  toggleCommentLike,
  type CommentLikeState,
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
  const authReady = useAuthReady();

  const [list, setList] = useState<TravelComment[]>([]);
  const [likes, setLikes] = useState<CommentLikeState>({ counts: {}, mine: new Set() });
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    // 登录态检查完成前不发请求；未登录直接跳过需要凭证的云 DB 调用
    if (!authReady) return;
    let alive = true;
    setLoading(true);
    if (!user) {
      setList([]);
      setLoading(false);
      return () => {
        alive = false;
      };
    }
    fetchComments(targetId).then(async (rows) => {
      if (!alive) return;
      if (rows) {
        setList(rows);
        // 点赞与等级是附加信息：单独拉，失败不影响列表
        const [likeState, levelState] = await Promise.all([
          fetchCommentLikes(rows.map((r) => r.id)),
          fetchUserLevels(rows.map((r) => r.owner || '').filter(Boolean))
        ]);
        if (!alive) return;
        setLikes(likeState);
        setLevels(levelState);
      }
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [authReady, targetId, user]);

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

  /** 点赞：先改 UI 再写库，失败回滚 */
  const onToggleLike = async (c: TravelComment) => {
    if (c.pending) return;
    if (!user) {
      setNotice(t('comments_login'));
      window.dispatchEvent(new CustomEvent('tt-open-signin'));
      return;
    }

    const wasLiked = likes.mine.has(c.id);
    setLikes((prev) => {
      const mine = new Set(prev.mine);
      const counts = { ...prev.counts };
      if (wasLiked) {
        mine.delete(c.id);
        counts[c.id] = Math.max(0, (counts[c.id] || 0) - 1);
      } else {
        mine.add(c.id);
        counts[c.id] = (counts[c.id] || 0) + 1;
      }
      return { counts, mine };
    });

    const result = await toggleCommentLike(c.id, wasLiked);
    if (result === null) {
      // 回滚
      setLikes((prev) => {
        const mine = new Set(prev.mine);
        const counts = { ...prev.counts };
        if (wasLiked) {
          mine.add(c.id);
          counts[c.id] = (counts[c.id] || 0) + 1;
        } else {
          mine.delete(c.id);
          counts[c.id] = Math.max(0, (counts[c.id] || 0) - 1);
        }
        return { counts, mine };
      });
      setNotice(t('comments_failed'));
    }
  };

  /** 删除自己发的评论（二次确认后执行） */
  const onDelete = async (id: string) => {
    setConfirmId(null);
    setBusyId(id);
    const ok = await deleteComment(id);
    setBusyId(null);
    if (!ok) {
      setNotice(t('comments_failed'));
      return;
    }
    setList((prev) => prev.filter((c) => c.id !== id));
  };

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
        <p className="py-4 text-center text-[12px] text-gray-400">
          {!user && commentsAvailable() ? t('comments_login') : t('comments_empty')}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {list.map((c) => {
            const lv = c.owner ? levels[c.owner] : undefined;
            const liked = likes.mine.has(c.id);
            const count = likes.counts[c.id] || 0;
            const mine = !!uid && !!c.owner && c.owner === uid && !c.pending;

            return (
              <li
                key={c.id}
                className={`rounded-xl border border-gray-100 bg-white px-3 py-2 ${c.pending ? 'opacity-60' : ''} ${
                  busyId === c.id ? 'opacity-40' : ''
                }`}
              >
                <div className="mb-0.5 flex items-center gap-1.5">
                  <span className="min-w-0 truncate text-[11px] font-medium text-glaze">
                    {c.nickname || t('comments_guest')}
                  </span>
                  {typeof lv === 'number' ? (
                    <span className="shrink-0 rounded bg-glaze/10 px-1 py-px text-[9.5px] font-semibold leading-tight text-glaze">
                      Lv.{lv + 1}
                    </span>
                  ) : null}
                  <time className="ms-auto shrink-0 text-[10px] text-gray-400">{formatTime(c.createdAt)}</time>
                </div>
                <p className="whitespace-pre-wrap break-words text-[12.5px] leading-relaxed text-gray-700">{c.content}</p>

                <div className="mt-1 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleLike(c)}
                    disabled={c.pending}
                    aria-label={liked ? t('comment_unlike') : t('comment_like')}
                    aria-pressed={liked}
                    className={`inline-flex items-center gap-1 text-[11px] transition ${
                      liked ? 'text-rose-500' : 'text-gray-400 hover:text-rose-400'
                    } disabled:opacity-40`}
                  >
                    <span aria-hidden="true" className="text-[13px] leading-none">{liked ? '♥' : '♡'}</span>
                    {count > 0 ? <span className="tabular-nums">{count}</span> : null}
                  </button>

                  {mine ? (
                    <button
                      type="button"
                      onClick={() => setConfirmId(c.id)}
                      aria-label={t('comment_delete')}
                      className="inline-flex items-center gap-1 text-[11px] text-gray-400 transition hover:text-red-500"
                    >
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
                        <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
                      </svg>
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* 删除二次确认 */}
      {confirmId ? (
        <div
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/40 px-4"
          role="presentation"
          onClick={() => setConfirmId(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="tt-modal-panel relative rounded-2xl bg-white p-4 pt-8 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <ModalCloseButton onClose={() => setConfirmId(null)} className="absolute end-3 top-3" />
            <p className="text-[13px] leading-relaxed text-ink">{t('comment_delete_confirm')}</p>
            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmId(null)}
                className="rounded-lg border border-gray-200 px-3 py-1.5 text-[12px] text-gray-600 transition hover:bg-gray-50"
              >
                {t('cancel')}
              </button>
              <button
                type="button"
                onClick={() => onDelete(confirmId)}
                className="rounded-lg bg-red-500 px-3 py-1.5 text-[12px] font-semibold text-white transition hover:bg-red-600"
              >
                {t('comment_delete')}
              </button>
            </div>
          </div>
        </div>
      ) : null}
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
