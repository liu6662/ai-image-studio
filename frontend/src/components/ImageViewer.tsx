import { Download, X, Copy, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface Props {
  src: string;
  prompt?: string;
  userPrompt?: string;
  timeLabel?: string;
  downloadUrl?: string;
  downloadFilename?: string;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
}

export default function ImageViewer({
  src,
  prompt,
  userPrompt,
  timeLabel,
  downloadUrl,
  downloadFilename,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
}: Props) {
  const [copied, setCopied] = useState(false);
  const displayPrompt = userPrompt || prompt;

  // 阻止弹窗打开时背景页面滚动
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  // 键盘左右箭头切换
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    },
    [onClose, onPrev, onNext]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const handleCopy = async () => {
    if (!displayPrompt) return;
    try {
      await navigator.clipboard.writeText(displayPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = displayPrompt;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // 使用 Portal 将弹窗渲染到 document.body，彻底跳出 main 的层叠上下文
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 backdrop-blur-md p-4"
      style={{ animation: 'fade-in 250ms ease-out' }}
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full
                   bg-white/[0.06] backdrop-blur-md border border-white/[0.10]
                   flex items-center justify-center
                   text-white/60 hover:text-white
                   hover:bg-white/[0.12] hover:border-white/[0.18]
                   transition-all duration-200"
      >
        <X className="w-5 h-5" strokeWidth={1.5} />
      </button>

      {/* 左侧切换按钮 */}
      {onPrev && (
        <button
          onClick={(e) => { e.stopPropagation(); onPrev(); }}
          disabled={!hasPrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10
                     w-12 h-12 rounded-full
                     bg-white/[0.04] backdrop-blur-md border border-white/[0.08]
                     flex items-center justify-center
                     text-white/50 hover:text-white
                     hover:bg-white/[0.10] hover:border-white/[0.18]
                     transition-all duration-200
                     disabled:opacity-20 disabled:cursor-not-allowed
                     disabled:hover:bg-white/[0.04] disabled:hover:border-white/[0.08]"
        >
          <ChevronLeft className="w-6 h-6" strokeWidth={1.5} />
        </button>
      )}

      {/* 右侧切换按钮 */}
      {onNext && (
        <button
          onClick={(e) => { e.stopPropagation(); onNext(); }}
          disabled={!hasNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10
                     w-12 h-12 rounded-full
                     bg-white/[0.04] backdrop-blur-md border border-white/[0.08]
                     flex items-center justify-center
                     text-white/50 hover:text-white
                     hover:bg-white/[0.10] hover:border-white/[0.18]
                     transition-all duration-200
                     disabled:opacity-20 disabled:cursor-not-allowed
                     disabled:hover:bg-white/[0.04] disabled:hover:border-white/[0.08]"
        >
          <ChevronRight className="w-6 h-6" strokeWidth={1.5} />
        </button>
      )}

      {/* Image */}
      <img
        src={src}
        alt={prompt || ''}
        className="max-h-[78vh] max-w-[90vw] rounded-2xl object-contain shadow-2xl"
        style={{ animation: 'scale-in 300ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        onClick={(e) => e.stopPropagation()}
      />

      {/* Bottom info bar */}
      <div
        className="mt-4 flex items-center gap-4 flex-wrap justify-center"
        onClick={(e) => e.stopPropagation()}
      >
        {timeLabel && (
          <span className="text-[12px] text-white/40">{timeLabel}</span>
        )}

        {displayPrompt && (
          <div className="flex items-center gap-2 max-w-lg">
            <p className="text-[13px] text-white/65 truncate max-w-[320px]">
              {displayPrompt}
            </p>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 px-2.5 py-1 rounded-full
                         text-[11px] text-white/50 border border-white/[0.10]
                         hover:text-white/80 hover:border-white/[0.20] hover:bg-white/[0.06]
                         transition-all duration-200"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-green-400" strokeWidth={2.5} />
                  已复制
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" strokeWidth={1.5} />
                  复制提示词
                </>
              )}
            </button>
          </div>
        )}

        {downloadUrl && (
          <a
            href={downloadUrl}
            download={downloadFilename}
            className="btn-primary !py-2 !px-5 !text-[13px]"
          >
            <Download className="w-4 h-4" strokeWidth={2} />
            下载原图
          </a>
        )}
      </div>
    </div>,
    document.body
  );
}
