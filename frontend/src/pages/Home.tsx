import { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import {
  Zap,
  Loader2,
  RefreshCw,
  Palette,
  Camera,
  Wand2,
  Scissors,
  Sparkles,
  Image,
} from 'lucide-react';
import CategorySelector from '../components/CategorySelector';
import ImageUploader from '../components/ImageUploader';
import ImageResult from '../components/ImageResult';
import HistoryGallery from '../components/HistoryGallery';
import ImageCarousel from '../components/ImageCarousel';
import { fetchCategories, generateImage, fetchHistory } from '../services/api';
import type { Category, GenerationResult } from '../services/api';

/* ================================================================
   Feature cards — static capability showcase
   ================================================================ */
const FEATURES = [
  {
    icon: Palette,
    gradient: 'from-amber-400 to-orange-500',
    bg: 'bg-amber-500/[0.06]',
    title: '风格迁移',
    desc: '将照片转换为动漫、油画、水彩等多种艺术风格',
  },
  {
    icon: Camera,
    gradient: 'from-emerald-400 to-teal-500',
    bg: 'bg-emerald-500/[0.06]',
    title: '照片增强',
    desc: '画质提升、老照片修复、色彩优化与 HDR 效果',
  },
  {
    icon: Wand2,
    gradient: 'from-violet-400 to-purple-500',
    bg: 'bg-violet-500/[0.06]',
    title: '创意生成',
    desc: '文生图、头像设计、海报创作与插画生成',
  },
  {
    icon: Scissors,
    gradient: 'from-rose-400 to-pink-500',
    bg: 'bg-rose-500/[0.06]',
    title: '智能编辑',
    desc: '背景替换、人像美化、图片扩展与风格微调',
  },
];

export default function Home() {
  const [categories, setCategories] = useState<Record<string, Category>>({});
  const [activeCat, setActiveCat] = useState('style-transfer');
  const [activeSub, setActiveSub] = useState('anime');

  const [prompt, setPrompt] = useState('');
  const [refImg, setRefImg] = useState<File | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [generating, setGenerating] = useState(false);

  const [historyKey, setHistoryKey] = useState(0);
  const [imageCount, setImageCount] = useState(0);
  const [catsReady, setCatsReady] = useState(false);

  useEffect(() => { loadCats(); }, []);

  const loadCats = async () => {
    try {
      const d = await fetchCategories();
      if (d.success) {
        setCategories(d.categories);
        const first = Object.entries(d.categories)[0];
        if (first) {
          setActiveCat(first[0]);
          if (first[1].subcategories[0]) setActiveSub(first[1].subcategories[0].id);
        }
      }
      setCatsReady(true);
    } catch {
      toast.error('无法连接后端服务');
      setCatsReady(true);
    }
  };

  useEffect(() => {
    fetchHistory(0, 1)
      .then((d) => { if (d.success) setImageCount(d.total); })
      .catch(() => {});
  }, [historyKey]);

  const sub = categories[activeCat]?.subcategories.find((s) => s.id === activeSub);
  const supportsImg = sub?.supports_image ?? false;
  const prefix = sub?.prompt_prefix ?? '';

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() && !refImg) {
      toast.error('请输入描述或上传图片');
      return;
    }
    setGenerating(true);
    setResult(null);
    try {
      const d = await generateImage({
        prompt: prompt.trim() ? prefix + prompt : prompt,
        categoryId: activeCat,
        subcategoryId: activeSub,
        size: '2K',
        outputFormat: 'png',
        referenceImage: refImg,
      });
      setResult(d);
      if (d.success) {
        toast.success('生成成功');
        setHistoryKey((k) => k + 1);
      } else toast.error(d.error || '生成失败');
    } catch (e: any) {
      const msg = e?.response?.data?.detail || e?.message || '网络错误';
      setResult({ success: false, error: msg });
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  }, [prompt, activeCat, activeSub, prefix, refImg]);

  /* ================================================================
     Scroll-to-workbench when a feature card is clicked
     ================================================================ */
  const scrollToWorkbench = () => {
    document.getElementById('workbench')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Toast */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#2D2318',
            border: '1px solid rgba(212, 135, 42, 0.15)',
            borderRadius: '14px',
            fontSize: '13px',
            padding: '12px 20px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.10)',
          },
          success: { iconTheme: { primary: '#4CAF87', secondary: '#FFFFFF' } },
          error: { iconTheme: { primary: '#D95555', secondary: '#FFFFFF' } },
        }}
      />

      {/* ============================================================
           HERO — statement + carousel
           ============================================================ */}
      <section className="relative max-w-6xl mx-auto px-5 sm:px-8 pt-24 pb-8 sm:pt-32 sm:pb-12">
        {/* Decorative shapes */}
        <div className="deco-shape deco-circle w-64 h-64 -top-20 -left-20 opacity-40" />
        <div className="deco-shape deco-circle w-40 h-40 top-10 right-[10%] opacity-30"
             style={{ animation: 'float 8s ease-in-out infinite' }} />
        <div className="deco-shape deco-dot-grid w-48 h-48 top-0 right-[5%] opacity-30 rounded-3xl"
             style={{ animation: 'drift-slow 18s ease-in-out infinite' }} />

        {/* Hero content — two columns on large screens */}
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">

          {/* Left: Text */}
          <div className="text-center lg:text-left">
            {/* Eyebrow badge */}
            <div className="stat-badge mb-8 animate-in" style={{ animationDelay: '0ms' }}>
              <Sparkles className="w-3.5 h-3.5" strokeWidth={2} />
              由 Seedream AI 驱动
            </div>

            <h1
              className="font-heading text-[44px] sm:text-[56px] md:text-[68px] font-bold
                         leading-[1.06] tracking-tight animate-in"
              style={{ animationDelay: '80ms' }}
            >
              <span className="text-text-primary">用 AI </span>
              <span
                className="bg-gradient-to-r from-amber-500 via-amber-400 to-orange-500
                           bg-clip-text text-transparent bg-[length:200%_auto]"
                style={{ animation: 'text-shimmer 4s linear infinite' }}
              >
                创造
              </span>
              <br />
              <span className="text-text-primary">属于你的视觉世界</span>
            </h1>

            <p
              className="mt-6 text-text-muted/70 text-[16px] sm:text-[18px] max-w-xl
                         mx-auto lg:mx-0 leading-relaxed animate-in"
              style={{ animationDelay: '160ms' }}
            >
              选择一种风格，描述你想要的画面，剩下的交给 AI
            </p>

            {/* CTA */}
            <div
              className="mt-10 animate-in"
              style={{ animationDelay: '240ms' }}
            >
              <button onClick={scrollToWorkbench} className="btn-primary text-base px-10 py-4">
                <Zap className="w-[18px] h-[18px]" strokeWidth={2.5} />
                开始创作
              </button>
            </div>
          </div>

          {/* Right: Carousel */}
          <div className="animate-in" style={{ animationDelay: '300ms' }}>
            <ImageCarousel />
          </div>
        </div>

        {/* Decorative bottom gradient */}
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-px
                      bg-gradient-to-r from-transparent via-amber-500/20 to-transparent"
        />
      </section>

      {/* ============================================================
           FEATURES — capability cards
           ============================================================ */}
      <section className="relative bg-[#FAF7F2]">
        <div className="section-divider" />
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="text-center mb-12 animate-in" style={{ animationDelay: '0ms' }}>
          <p className="text-[12px] font-semibold text-text-muted/60 uppercase tracking-[0.2em] mb-3">
            能力
          </p>
          <h2 className="font-heading text-[28px] sm:text-[32px] font-bold text-text-primary">
            四种模式，无限可能
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="feature-card animate-in"
                style={{ animationDelay: `${i * 80}ms` }}
                onClick={scrollToWorkbench}
              >
                <div className={`feature-icon ${f.bg}`}>
                  <Icon className={`w-5 h-5 bg-gradient-to-br ${f.gradient} bg-clip-text text-transparent`}
                        strokeWidth={1.8} />
                </div>
                <h3 className="font-heading text-[16px] font-bold text-text-primary mb-2">
                  {f.title}
                </h3>
                <p className="text-[13px] text-text-muted/65 leading-relaxed">
                  {f.desc}
                </p>
              </div>
            );
          })}
        </div>
        </div>
      </section>

      {/* ============================================================
           WORKBENCH — the creation zone
           ============================================================ */}
      <section
        id="workbench"
        className="relative bg-[#FAF7F2]"
      >
        <div className="section-divider" />
        <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-10 pb-16">
        {/* Section label */}
        <div className="flex items-center gap-3 mb-6 animate-in" style={{ animationDelay: '0ms' }}>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-500/15 max-w-[60px]" />
          <span className="text-[11px] font-semibold text-text-muted/50 uppercase tracking-[0.2em]">
            创作工坊
          </span>
          <div className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-500/15 max-w-[60px]" />
        </div>

        {/* Categories */}
        <div className="mb-6 animate-in" style={{ animationDelay: '100ms' }}>
          {catsReady ? (
            <CategorySelector
              categories={categories}
              activeCategory={activeCat}
              activeSubcategory={activeSub}
              onCategoryChange={setActiveCat}
              onSubcategoryChange={setActiveSub}
            />
          ) : (
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton h-10 w-28 rounded-full" />
              ))}
            </div>
          )}
        </div>

        {/* Input card */}
        <div
          className="workbench-card p-6 sm:p-8 space-y-5 animate-in relative overflow-hidden"
          style={{ animationDelay: '200ms' }}
        >
          {/* Subtle top amber glow */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px
                        bg-gradient-to-r from-transparent via-amber-500/30 to-transparent"
          />

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              supportsImg && refImg
                ? '描述你想要的修改效果...'
                : '描述你脑海中的画面，比如「月光下的樱花树，柔和的水彩风格」...'
            }
            rows={3}
            className="input-hero"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate();
            }}
          />

          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <ImageUploader
                onImageSelect={setRefImg}
                onClear={() => setRefImg(null)}
                selectedFile={refImg}
                supportsImage={supportsImg}
              />
              {prompt && (
                <span className="text-[11px] text-text-muted/40">{prompt.length} 字</span>
              )}
            </div>
            <button onClick={handleGenerate} disabled={generating} className="btn-primary">
              {generating ? (
                <><Loader2 className="w-[18px] h-[18px] animate-spin" strokeWidth={2.5} /> 生成中...</>
              ) : (
                <><Zap className="w-[18px] h-[18px]" strokeWidth={2.5} /> 开始生成</>
              )}
            </button>
          </div>

          {prompt.trim() && (
            <p className="text-[11px] text-text-muted/35">⌘ + Enter 快速生成</p>
          )}
        </div>
        </div>
      </section>

      {/* ============================================================
           RESULT
           ============================================================ */}
      {(result || generating) && (
        <section className="bg-[#FAF7F2]">
          <div className="section-divider" />
          <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10">
            <ImageResult result={result} isLoading={generating} />
          </div>
        </section>
      )}

      {/* ============================================================
           GALLERY
           ============================================================ */}
      <section className="bg-[#FAF7F2]">
        <div className="section-divider" />
        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-12 pb-24">

        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[11px] font-semibold text-text-muted/50 uppercase tracking-[0.2em] mb-2">
              作品集
            </p>
            <h2 className="section-heading !text-[24px]">创作历史</h2>
          </div>
          <div className="flex items-center gap-3">
            {imageCount > 0 && (
              <span className="stat-badge text-[12px]">
                <Image className="w-3.5 h-3.5" strokeWidth={2} />
                {imageCount} 件作品
              </span>
            )}
            <button onClick={() => setHistoryKey((k) => k + 1)} className="btn-ghost">
              <RefreshCw className="w-3.5 h-3.5" strokeWidth={2} />
              刷新
            </button>
          </div>
        </div>

        <HistoryGallery refreshTrigger={historyKey} onTotalChange={setImageCount} />
        </div>
      </section>
    </div>
  );
}
