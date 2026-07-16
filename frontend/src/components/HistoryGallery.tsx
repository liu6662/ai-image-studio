import { useState, useEffect, useCallback } from 'react';
import { Download, Clock, ImageOff, Copy, Check, Trash2, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchHistory, deleteImage, getImageUrl, getDownloadUrl } from '../services/api';
import type { HistoryItem } from '../services/api';
import ImageViewer from './ImageViewer';
import toast from 'react-hot-toast';

const PAGE_SIZE = 8;

interface Props {
  refreshTrigger: number;
  onTotalChange?: (total: number) => void;
}

export default function HistoryGallery({ refreshTrigger, onTotalChange }: Props) {
  const [images, setImages] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loaded, setLoaded] = useState<Set<string>>(new Set());
  const [preview, setPreview] = useState<HistoryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleCopyPrompt = async (e: React.MouseEvent, img: HistoryItem) => {
    e.stopPropagation();
    const text = img.user_prompt || img.prompt || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(img.filename);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async (e: React.MouseEvent, img: HistoryItem) => {
    e.stopPropagation();
    if (deletingId) return;
    setDeletingId(img.filename);
    try {
      await deleteImage(img.filename);
      const newTotal = total - 1;
      setTotal(newTotal);
      toast.success('已删除');
      // 如果当前页删空了，回到上一页
      if (images.length === 1 && page > 0) {
        setPage(page - 1);
      } else {
        // 重新加载当前页
        const d = await fetchHistory(page * PAGE_SIZE, PAGE_SIZE);
        if (d.success) {
          setImages(d.images);
          setTotal(d.total);
        }
      }
      onTotalChange?.(newTotal);
    } catch {
      toast.error('删除失败');
    } finally {
      setDeletingId(null);
    }
  };

  // Load page
  const loadPage = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const d = await fetchHistory(p * PAGE_SIZE, PAGE_SIZE);
      if (d.success) {
        setImages(d.images);
        setTotal(d.total);
        onTotalChange?.(d.total);
      }
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load / refresh → go to page 0
  useEffect(() => {
    setPage(0);
    loadPage(0);
  }, [refreshTrigger, loadPage]);

  // Navigate page
  useEffect(() => {
    if (page === 0 && images.length === 0) return; // initial load handled by refreshTrigger
    loadPage(page);
  }, [page]);

  const goTo = (p: number) => {
    if (p >= 0 && p < totalPages && p !== page) {
      setPage(p);
      setLoaded(new Set());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const fmtTime = (ts: number) => {
    const diff = Date.now() - ts * 1000;
    const m = Math.floor(diff / 60000);
    const h = Math.floor(diff / 3600000);
    const d = Math.floor(diff / 86400000);
    if (m < 1) return '刚刚';
    if (m < 60) return `${m}分钟前`;
    if (h < 24) return `${h}小时前`;
    if (d < 7) return `${d}天前`;
    return new Date(ts * 1000).toLocaleDateString('zh-CN');
  };

  // Generate page numbers to display
  const getPageNumbers = (): (number | 'ellipsis')[] => {
    const pages: (number | 'ellipsis')[] = [];
    if (totalPages <= 7) {
      for (let i = 0; i < totalPages; i++) pages.push(i);
    } else {
      pages.push(0);
      if (page > 3) pages.push('ellipsis');
      const start = Math.max(1, page - 1);
      const end = Math.min(totalPages - 2, page + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (page < totalPages - 4) pages.push('ellipsis');
      pages.push(totalPages - 1);
    }
    return pages;
  };

  // ── Loading State ──────────────────────────────────────────────
  if (loading) {
    return (
      <div className="gallery-grid">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="skeleton-amber aspect-[4/5] rounded-2xl animate-in"
            style={{ animationDelay: `${i * 50}ms` }}
          />
        ))}
      </div>
    );
  }

  // ── Empty State ──────────────────────────────────────────────
  if (!images.length) {
    return (
      <div
        className="text-center py-20 animate-in"
        style={{ animationDelay: '0ms' }}
      >
        <div
          className="w-20 h-20 mx-auto mb-6 rounded-2xl
                      bg-white/[0.01] border border-white/[0.04]
                      flex items-center justify-center"
        >
          <ImageOff className="w-8 h-8 text-text-muted/15" strokeWidth={1} />
        </div>
        <p className="font-heading text-[16px] font-semibold text-text-primary/50">
          还没有作品
        </p>
        <p className="text-[13px] text-text-muted/35 mt-2">
          生成第一张图像，它将出现在这里
        </p>
      </div>
    );
  }

  // ── Gallery Grid ──────────────────────────────────────────────
  return (
    <>
      <div className="gallery-grid">
        {images.map((img, i) => (
          <div
            key={img.filename}
            className="gallery-item animate-in cursor-pointer group"
            style={{ animationDelay: `${i * 70}ms` }}
            onClick={() => setPreview(img)}
          >
            {/* Skeleton placeholder until image loads */}
            {!loaded.has(img.filename) && (
              <div className="absolute inset-0 skeleton-amber rounded-none z-10" />
            )}

            <img
              src={getImageUrl(img.filename)}
              alt=""
              loading="lazy"
              className={
                loaded.has(img.filename)
                  ? 'opacity-100 scale-100'
                  : 'opacity-0 scale-[1.03]'
              }
              onLoad={() =>
                setLoaded((s) => new Set(s).add(img.filename))
              }
            />

            {/* Subtle bottom gradient */}
            <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />

            {/* Prompt panel — slides up on hover */}
            <div
              className="absolute bottom-0 left-0 right-0
                         translate-y-[calc(100%-28px)] group-hover:translate-y-0
                         transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                         bg-gradient-to-t from-black/85 via-black/60 to-transparent
                         pt-6 pb-3 px-3 pointer-events-none"
            >
              <div className="flex items-center gap-1.5 text-[11px] text-white/60 mb-1">
                <Clock className="w-3 h-3" strokeWidth={1.5} />
                {fmtTime(img.created_at)}
              </div>

              <div className="flex items-start gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 delay-75">
                <p className="text-[12px] text-white/85 leading-relaxed line-clamp-3 flex-1 min-w-0">
                  {img.user_prompt || img.prompt || '无提示词'}
                </p>
                {(img.user_prompt || img.prompt) && (
                  <button
                    onClick={(e) => handleCopyPrompt(e, img)}
                    className="pointer-events-auto flex-shrink-0 p-1 rounded-md
                               text-white/40 hover:text-white/80 hover:bg-white/[0.08]
                               transition-all duration-150"
                    title="复制提示词"
                  >
                    {copiedId === img.filename ? (
                      <Check className="w-3.5 h-3.5 text-green-400" strokeWidth={2.5} />
                    ) : (
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Top-right action buttons — appear on hover */}
            <div className="absolute top-2 right-2 z-10 flex items-center gap-1
                            opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <button
                onClick={(e) => handleDelete(e, img)}
                disabled={deletingId === img.filename}
                className="pointer-events-auto p-2 rounded-lg
                           text-white/60 border border-white/[0.08]
                           hover:text-red-400 hover:bg-red-500/[0.12] hover:border-red-400/[0.25]
                           backdrop-blur-sm transition-all duration-150
                           disabled:opacity-50"
                title="删除"
              >
                {deletingId === img.filename ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={2} />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                )}
              </button>

              <a
                href={getDownloadUrl(img.filename)}
                download={img.filename}
                onClick={(e) => e.stopPropagation()}
                className="pointer-events-auto btn-ghost !py-1.5 !px-3 !text-[11px]
                           text-white/90 border-white/15
                           hover:bg-white/[0.08] hover:border-white/25
                           backdrop-blur-sm"
              >
                <Download className="w-3 h-3" strokeWidth={2} />
                下载
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* ── Paginator ────────────────────────────────────────────── */}
      <div className="flex items-center justify-center gap-1 mt-10">
        {/* Prev */}
        <button
          onClick={() => goTo(page - 1)}
          disabled={page === 0}
          className="w-9 h-9 rounded-xl flex items-center justify-center
                     text-text-muted/60 border border-border-subtle
                     hover:text-text-primary hover:border-border-hover hover:bg-bg-hover
                     transition-all duration-200
                     disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
        </button>

        {/* Page numbers */}
        {getPageNumbers().map((p, i) =>
          p === 'ellipsis' ? (
            <span key={`e-${i}`} className="w-9 h-9 flex items-center justify-center text-text-muted/30 text-[13px]">
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => goTo(p)}
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-[13px] font-medium
                         transition-all duration-200
                         ${p === page
                           ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                           : 'text-text-muted/60 border border-transparent hover:text-text-primary hover:border-border-hover hover:bg-bg-hover'
                         }`}
            >
              {p + 1}
            </button>
          )
        )}

        {/* Next */}
        <button
          onClick={() => goTo(page + 1)}
          disabled={page >= totalPages - 1}
          className="w-9 h-9 rounded-xl flex items-center justify-center
                     text-text-muted/60 border border-border-subtle
                     hover:text-text-primary hover:border-border-hover hover:bg-bg-hover
                     transition-all duration-200
                     disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:bg-transparent"
        >
          <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
        </button>

        {/* Summary */}
        <span className="ml-3 text-[12px] text-text-muted/40">
          共 {total} 张，第 {page + 1}/{totalPages} 页
        </span>
      </div>

      {/* ── Preview Modal ────────────────────────────────────────── */}
      {preview && (() => {
        const idx = images.findIndex((img) => img.filename === preview.filename);
        return (
          <ImageViewer
            src={getImageUrl(preview.filename)}
            prompt={preview.prompt}
            userPrompt={preview.user_prompt}
            timeLabel={fmtTime(preview.created_at)}
            downloadUrl={getDownloadUrl(preview.filename)}
            downloadFilename={preview.filename}
            onClose={() => setPreview(null)}
            onPrev={idx > 0 ? () => setPreview(images[idx - 1]) : undefined}
            onNext={idx < images.length - 1 ? () => setPreview(images[idx + 1]) : undefined}
            hasPrev={idx > 0}
            hasNext={idx < images.length - 1}
          />
        );
      })()}
    </>
  );
}
