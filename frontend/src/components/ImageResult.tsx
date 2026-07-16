import { useState } from 'react';
import { Download, Expand, Sparkles, AlertTriangle, Loader2 } from 'lucide-react';
import { getImageUrl, getDownloadUrl } from '../services/api';
import type { GenerationResult } from '../services/api';
import ImageViewer from './ImageViewer';

interface Props {
  result: GenerationResult | null;
  isLoading: boolean;
}

export default function ImageResult({ result, isLoading }: Props) {
  const [full, setFull] = useState(false);

  // ── Loading State ──────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="card-glow p-6 space-y-5 animate-in" style={{ animationDelay: '0ms' }}>
        <div className="skeleton-amber w-full aspect-[4/3] rounded-2xl" />
        <div className="flex items-center gap-2.5">
          <Loader2 className="w-4 h-4 text-amber-500 animate-spin" strokeWidth={2} />
          <span className="text-[13px] text-text-muted/70 font-medium">
            AI 正在创作中
          </span>
          <span className="flex items-center gap-1 ml-1">
            <span
              className="w-1 h-1 rounded-full bg-amber-500/50"
              style={{ animation: 'fade-in 1s ease-in-out infinite', animationDelay: '0ms' }}
            />
            <span
              className="w-1 h-1 rounded-full bg-amber-500/50"
              style={{ animation: 'fade-in 1s ease-in-out infinite', animationDelay: '200ms' }}
            />
            <span
              className="w-1 h-1 rounded-full bg-amber-500/50"
              style={{ animation: 'fade-in 1s ease-in-out infinite', animationDelay: '400ms' }}
            />
          </span>
        </div>
      </div>
    );
  }

  // ── Empty State ────────────────────────────────────────────────
  if (!result) {
    return (
      <div
        className="card-glass p-12 text-center relative overflow-hidden animate-in"
        style={{ animationDelay: '0ms' }}
      >
        {/* Decorative corner accent */}
        <div
          className="absolute top-0 right-0 w-40 h-40
                      bg-gradient-to-bl from-amber-500/[0.06] to-transparent
                      rounded-bl-[100px] pointer-events-none"
        />
        <div className="relative z-10">
          <div
            className="w-16 h-16 mx-auto mb-5 rounded-2xl
                        bg-amber-500/[0.05] border border-amber-500/[0.10]
                        flex items-center justify-center"
          >
            <Sparkles className="w-7 h-7 text-amber-400/35" strokeWidth={1} />
          </div>
          <p className="font-heading text-[18px] font-semibold text-text-primary/70">
            开始你的创作
          </p>
          <p className="text-[13px] text-text-muted/60 mt-2 max-w-xs mx-auto leading-relaxed">
            在上方输入创意描述，选择风格，AI 将为你生成独一无二的视觉作品
          </p>
        </div>
      </div>
    );
  }

  // ── Error State ────────────────────────────────────────────────
  if (!result.success || result.error) {
    return (
      <div
        className="card p-8 text-center border-error/[0.15] bg-error/[0.02] animate-in"
        style={{ animationDelay: '0ms' }}
      >
        <div
          className="w-14 h-14 mx-auto mb-4 rounded-2xl
                      bg-error/[0.06] border border-error/[0.12]
                      flex items-center justify-center"
        >
          <AlertTriangle className="w-6 h-6 text-error/70" strokeWidth={1.5} />
        </div>
        <p className="font-heading text-[16px] font-semibold text-error/80">生成失败</p>
        <p className="text-[13px] text-text-muted/60 mt-2 max-w-sm mx-auto leading-relaxed">
          {result.error}
        </p>
        <button
          onClick={() => window.location.reload()}
          className="btn-ghost mt-5 text-error/60 border-error/15
                     hover:bg-error/[0.06] hover:text-error/70 hover:border-error/30"
        >
          刷新页面重试
        </button>
      </div>
    );
  }

  // ── Success State ──────────────────────────────────────────────
  const src = result.image_base64
    ? `data:image/png;base64,${result.image_base64}`
    : result.filename
      ? getImageUrl(result.filename)
      : null;

  const dl = result.filename ? getDownloadUrl(result.filename) : null;
  const fallbackDl =
    !dl && result.image_base64
      ? `data:image/png;base64,${result.image_base64}`
      : null;

  return (
    <>
      <div
        className="card-glow overflow-hidden animate-in"
        style={{ animationDelay: '0ms' }}
      >
        {/* Image area with inner ring depth */}
        <div
          className="relative cursor-pointer group"
          onClick={() => setFull(true)}
        >
          <div
            className="absolute inset-0 ring-1 ring-inset ring-black/[0.04]
                        pointer-events-none z-10 rounded-t-2xl"
          />
          {src && (
            <img
              src={src}
              alt={result.prompt || ''}
              className="w-full object-cover max-h-[480px]
                         transition-transform duration-700 ease-out
                         group-hover:scale-[1.02]"
            />
          )}
          {/* Hover reveal */}
          <div
            className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent
                        opacity-0 group-hover:opacity-100 transition-opacity duration-300
                        flex items-center justify-center"
          >
            <div
              className="flex items-center gap-2 px-5 py-2.5 rounded-full
                          bg-white/15 backdrop-blur-md border border-white/[0.12]"
            >
              <Expand className="w-4 h-4 text-white" strokeWidth={1.5} />
              <span className="text-white text-[13px] font-medium">查看大图</span>
            </div>
          </div>
        </div>

        {/* Info bar + Download */}
        <div className="p-5 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            {result.size && (
              <span
                className="inline-block text-[11px] text-text-muted/60 font-medium
                           px-2.5 py-1 rounded-full bg-black/[0.02]
                           border border-black/[0.05] mb-2"
              >
                {result.size}
              </span>
            )}
            {result.prompt && (
              <p className="text-[13px] text-text-muted/55 leading-relaxed line-clamp-3">
                {result.prompt}
              </p>
            )}
          </div>
          {(dl || fallbackDl) && (
            <a
              href={dl || fallbackDl!}
              download={
                result.filename || `seedream-${Date.now()}.png`
              }
              className="btn-ghost text-amber-600 border-amber-500/25
                         hover:bg-amber-500/6 !py-2.5 !px-5 flex-shrink-0 mt-1"
            >
              <Download className="w-4 h-4" strokeWidth={2} />
              下载
            </a>
          )}
        </div>
      </div>

      {/* Fullscreen modal */}
      {full && src && (
        <ImageViewer
          src={src}
          prompt={result.prompt}
          downloadUrl={dl || fallbackDl || undefined}
          downloadFilename={result.filename || `seedream-${Date.now()}.png`}
          onClose={() => setFull(false)}
        />
      )}
    </>
  );
}
