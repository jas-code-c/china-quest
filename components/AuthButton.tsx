'use client';

// components/AuthButton.tsx —— 邮箱验证码免密登录（CloudBase）
//
// 未配置 CloudBase / 未登录时：点击 Sign In 弹 Toast「CloudBase not configured. Saving locally.」
// 已配置时：弹 Modal → 输入邮箱 → 发验证码 → 输入验证码 → 登录
// 已登录：Header 显示邮箱首字母头像 + Sign Out
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslations } from 'next-intl';
import { LogOut } from 'lucide-react';
import ModalCloseButton from './ModalCloseButton';
import {
  getAuth,
  isCloudBaseConfigured,
  normalizeUser,
  refreshAuthUser,
  setCachedUser,
  useAuthUser
} from '@/lib/cloudbase';
import { claimAnonymousRank } from '@/lib/anonymous-rank';
import { showToast } from '@/lib/toast';

type Step = 'email' | 'code';

export default function AuthButton() {
  const t = useTranslations();
  const user = useAuthUser();

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [verification, setVerification] = useState<{ id?: string; isUser?: boolean }>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [notice, setNotice] = useState('');

  const emailRef = useRef<HTMLInputElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  // Portal 只能在客户端挂载后启用（避免 SSR 报 document is not defined）
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // 首次挂载：尝试恢复已有会话
  useEffect(() => {
    void refreshAuthUser();
  }, []);

  // 其它页面（如个人中心的「未登录」提示）通过全局事件唤起登录弹窗
  useEffect(() => {
    const onOpen = () => handleSignInClick();
    window.addEventListener('tt-open-signin', onOpen);
    return () => window.removeEventListener('tt-open-signin', onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Toast 自动消失
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  // Modal 打开时聚焦 & Esc 关闭 & 锁定背景滚动
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    setTimeout(() => (step === 'email' ? emailRef : codeRef).current?.focus(), 60);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, step]);

  function closeModal() {
    setOpen(false);
    setStep('email');
    setCode('');
    setError('');
    setLoading(false);
  }

  function handleSignInClick() {
    // 未配置环境：不弹登录框，直接提示降级为本地保存
    if (!isCloudBaseConfigured()) {
      setToast(t('auth_not_configured'));
      return;
    }
    setError('');
    // 弹窗内常驻：只讲语言说明；「已发送 + 查收垃圾箱」交给全局 Toast，两者不再重复
    setNotice(t('auth_email_lang_note'));
    setOpen(true);
  }

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  async function sendCode() {
    if (!emailValid) {
      setError(t('auth_err_email'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      const auth = await getAuth();
      if (!auth) {
        setError(t('auth_err_unavailable'));
        return;
      }
      // ⚠️ 邮件模板语言无法由前端指定：
      //   · CloudBase 的 LocalizedTemplate 只有 ZhCN / EnUS 两套，其余语种回落到默认模板
      //   · 本 SDK 的 GetVerificationRequest（oauth/dist/auth/models.d.ts:37）字段只有
      //     email / target / usage / phone_number / client_id，**没有 locale / lang / template**
      //   · 官方文档「验证管理」也没有语言参数
      // 因此 zh 用默认中文模板、其余 16 语种回落英文/默认模板，这是平台行为，前端不改发码请求。
      // 降级手段：弹窗内 notice 常驻「仅中英文邮件」，发码成功后只弹全局 Toast
      // 「已发送 + 查收收件箱和垃圾邮件」—— 两条提示各司其职，不再重复。
      const res = await auth.getVerification({ email: email.trim(), target: 'ANY' });
      setVerification({ id: res?.verification_id, isUser: res?.is_user });
      setStep('code');
      setToast(t('auth_code_sent'));
    } catch (err: any) {
      console.warn('[auth] getVerification 失败：', err);
      setError(err?.message || t('auth_err_send'));
    } finally {
      setLoading(false);
    }
  }

  async function verify() {
    const trimmed = code.trim();
    if (!trimmed) {
      setError(t('auth_err_code'));
      return;
    }
    setLoading(true);
    setError('');
    try {
      const auth = await getAuth();
      if (!auth) {
        setError(t('auth_err_unavailable'));
        return;
      }
      const state = await auth.signInWithEmail({
        verificationInfo: {
          verification_id: verification.id as string,
          is_user: !!verification.isUser
        },
        verificationCode: trimmed,
        email: email.trim()
      });
      const u = normalizeUser(state) ?? { uid: email.trim(), email: email.trim() };
      setCachedUser(u);
      closeModal();
      // CloudSync 已并行 reconcileCheckins()；这里认领匿名最高分并给出强心剂反馈。
      void (async () => {
        const info = await claimAnonymousRank(u.uid);
        if (info && Number.isFinite(info.percentile)) {
          showToast(t('merge_success_toast', { x: info.percentile }), 7000);
        }
      })();
    } catch (err: any) {
      console.warn('[auth] signInWithEmail 失败：', err);
      setError(err?.message || t('auth_err_verify'));
    } finally {
      setLoading(false);
    }
  }

  async function signOut() {
    try {
      const auth = await getAuth();
      if (auth?.signOut) await auth.signOut();
    } catch (err) {
      console.warn('[auth] 退出失败：', err);
    } finally {
      // 无论云端是否成功，本地登录态一律清掉，避免卡在「幽灵登录」
      setCachedUser(null);
    }
  }

  const initial = (user?.email || '?').trim().charAt(0).toUpperCase();

  return (
    <>
      {user ? (
        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-full bg-glaze text-sm font-semibold text-white"
            title={user.email}
            aria-label={user.email}
          >
            {initial}
          </span>
          {/* 移动端只留图标：登录后多出「头像 + Sign Out」两个块，
              长语种（Abmelden / Se déconnecter）会把语言切换器顶出屏幕（390px 实测） */}
          <button
            type="button"
            onClick={signOut}
            aria-label={t('auth_sign_out')}
            title={t('auth_sign_out')}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 text-gray-600 transition hover:border-glaze hover:text-glaze focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-glaze/30 lg:w-auto lg:gap-1.5 lg:px-3"
          >
            <LogOut className="h-4 w-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <span className="hidden whitespace-nowrap text-xs font-medium lg:inline">
              {t('auth_sign_out')}
            </span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleSignInClick}
          title={t('auth_sign_in')}
          className="flex items-center gap-1.5 rounded-full border border-glaze/40 px-1.5 py-1 text-xs font-semibold text-glaze transition hover:bg-glaze hover:text-white sm:py-1.5 xl:px-3.5"
        >
          {/* 移动端只留图标：Header 有 6 个入口，长语种（Connexion / Anmelden）会把导航挤爆 */}
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" />
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
          </svg>
          {/* 登录文字比导航胶囊晚一档（xl）：vi/ms 的 5 个导航标签在 1024 已经占满整行，
              登录按钮再带文字会挤出屏幕（实测 vi 溢出 30px），所以窄桌面只留图标 */}
          <span className="hidden xl:inline">{t('auth_sign_in')}</span>
        </button>
      )}

      {/* Toast —— 必须用 Portal 挂到 body：
          header 带了 backdrop-blur，会形成包含块，让内部 position:fixed 相对 header 定位而非视口。
          z-[1200] 必须高于登录 Modal 的 z-50：发码成功时 Modal 仍开着，同层级会被遮罩盖住。
          AI 悬浮球 1100 / TripShortcut 1090，所以取 1200 保证 Toast 永远在最上层。 */}
      {mounted && toast
        ? createPortal(
            <div
              role="status"
              className="fixed left-1/2 top-20 z-[1200] w-[min(92vw,26rem)] -translate-x-1/2 rounded-xl bg-ink px-4 py-3 text-center text-sm text-white shadow-lg"
            >
              {toast}
            </div>,
            document.body
          )
        : null}

      {/* 登录 Modal —— 同样走 Portal，保证遮罩覆盖整个视口而不是只覆盖 header */}
      {mounted && open
        ? createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
          onClick={closeModal}
          role="presentation"
        >
          <div
            className="tt-modal-panel relative rounded-2xl bg-white p-6 pt-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <ModalCloseButton onClose={closeModal} className="absolute end-3 top-3" />
            <h2 className="mb-1 text-lg font-semibold text-ink">{t('auth_sign_in')}</h2>
            <p className="mb-4 text-xs text-gray-500">{t('auth_hint')}</p>

            {step === 'email' ? (
              <>
                <label className="mb-1.5 block text-xs font-medium text-gray-600" htmlFor="auth-email">
                  {t('auth_email')}
                </label>
                <input
                  id="auth-email"
                  ref={emailRef}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendCode()}
                  placeholder={t('auth_email_ph')}
                  className="mb-3 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-glaze"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={sendCode}
                  className="w-full rounded-xl bg-glaze px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? t('auth_sending') : t('auth_send_code')}
                </button>
              </>
            ) : (
              <>
                <p className="mb-3 text-xs text-gray-500">
                  {t('auth_sent_to')} <span className="font-medium text-ink">{email}</span>
                </p>
                <label className="mb-1.5 block text-xs font-medium text-gray-600" htmlFor="auth-code">
                  {t('auth_code')}
                </label>
                <input
                  id="auth-code"
                  ref={codeRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\s/g, ''))}
                  onKeyDown={(e) => e.key === 'Enter' && verify()}
                  placeholder={t('auth_code_ph')}
                  className="mb-3 w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-center text-lg tracking-[0.3em] text-ink outline-none transition focus:border-glaze"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={verify}
                  className="w-full rounded-xl bg-glaze px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
                >
                  {loading ? t('auth_verifying') : t('auth_verify')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('email');
                    setCode('');
                    setError('');
                  }}
                  className="mt-2 w-full text-center text-xs text-gray-500 underline"
                >
                  {t('auth_change_email')}
                </button>
              </>
            )}

            {/* 常驻语言说明：两步都在，发码前给预期、发码后也不被 Toast 内容覆盖 */}
            {notice ? (
              <p className="mt-3 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] leading-snug text-amber-800">
                {notice}
              </p>
            ) : null}
            {error ? <p className="mt-3 break-words text-xs text-red-600">{error}</p> : null}

            <button
              type="button"
              onClick={closeModal}
              className="mt-4 w-full rounded-xl border border-gray-200 px-4 py-2 text-xs text-gray-500 transition hover:bg-gray-50"
            >
              {t('auth_cancel')}
            </button>
          </div>
        </div>,
            document.body
          )
        : null}
    </>
  );
}
