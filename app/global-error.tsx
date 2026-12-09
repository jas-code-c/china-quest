'use client';

import './globals.css';
import ErrorFallback from '@/components/ErrorFallback';

/** 根 layout 自身出错时接管；必须自己渲染 html/body */
export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body>
        <ErrorFallback error={error} reset={reset} />
      </body>
    </html>
  );
}
