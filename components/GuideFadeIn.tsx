'use client';

// 滚动到视口时淡入 + 上浮；只触发一次，避免来回滚动闪烁。
import { useEffect, useRef, useState } from 'react';

export default function GuideFadeIn({
  children,
  className = ''
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={
        'transition-all duration-700 ease-out motion-reduce:transition-none ' +
        (shown ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0') +
        (className ? ' ' + className : '')
      }
    >
      {children}
    </div>
  );
}
