import { useState, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { Camera, Upload, Download, Loader2, Zap, X, Check, RefreshCw } from 'lucide-react';
import { generateImage } from '../services/api';
import type { GenerationResult } from '../services/api';

// ---- 预设尺寸 ----
const SIZE_OPTIONS = [
  { id: '1cun', label: '1寸', mm: '25×35mm', px: '295×413' },
  { id: '2cun', label: '2寸', mm: '35×49mm', px: '413×579' },
  { id: 'x1cun', label: '小1寸', mm: '22×32mm', px: '260×378' },
  { id: 'd1cun', label: '大一寸', mm: '33×48mm', px: '389×566' },
];

// ---- 底色 ----
const BG_COLORS = [
  { id: 'red', label: '红色', hex: '#CC0000', css: 'bg-[#CC0000]' },
  { id: 'white', label: '白色', hex: '#FFFFFF', css: 'bg-white border border-gray-200' },
  { id: 'blue', label: '蓝色', hex: '#438EDB', css: 'bg-[#438EDB]' },
  { id: 'black', label: '黑色', hex: '#1A1A1A', css: 'bg-[#1A1A1A]' },
];

// ---- 服装预设 ----
const CLOTHING_PRESETS = ['白衬衫', '深色西装+领带', '黑色西装', '学生制服', 'V领毛衣', 'Polo衫'];

export default function IDPhoto() {
  const [mode, setMode] = useState<'upload' | 'generate'>('generate');
  const [selectedSize, setSize] = useState('1cun');
  const [selectedBg, setBg] = useState('red');
  const [clothing, setClothing] = useState('深色西装+领带');
  const [customClothing, setCustomClothing] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [generating, setGenerating] = useState(false);

  // ---- 构建 prompt ----
  const buildPrompt = () => {
    const sizeInfo = SIZE_OPTIONS.find((s) => s.id === selectedSize);
    const bgInfo = BG_COLORS.find((b) => b.id === selectedBg);
    const cloth = customClothing || clothing;
    const genderText = gender === 'male' ? 'male' : 'female';
    return [
      `ID photo, passport photo, ${sizeInfo?.label} size`,
      `${bgInfo?.label} background (#${bgInfo?.hex})`,
      `wearing ${cloth}`,
      `${genderText}, front-facing, neutral expression`,
      `half-body shot, professional studio lighting, high quality`,
    ].join(', ');
  };

  // ---- 生成 ----
  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    setResult(null);
    try {
      const prompt = buildPrompt();
      const data = await generateImage({
        prompt,
        categoryId: 'id-photo',
        subcategoryId: mode === 'upload' ? 'id-upload' : 'id-generate',
        size: '1K',
        outputFormat: 'png',
        referenceImage: mode === 'upload' ? uploadedFile : null,
      });
      setResult(data);
      if (data.success) toast.success('证件照生成成功');
      else toast.error(data.error || '生成失败');
    } catch (e: any) {
      const msg = e?.response?.data?.detail || e?.message || '网络错误';
      setResult({ success: false, error: msg });
      toast.error(msg);
    } finally { setGenerating(false); }
  }, [mode, selectedSize, selectedBg, clothing, customClothing, gender, uploadedFile, buildPrompt]);

  // ---- 上传处理 ----
  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    setUploadedFile(file);
    const r = new FileReader();
    r.onload = (e) => setUploadPreview(e.target?.result as string);
    r.readAsDataURL(file);
  };

  // ---- 下载 ----
  const downloadUrl = result?.success && result?.image_base64
    ? `data:image/png;base64,${result.image_base64}`
    : null;

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-8 pt-20 pb-24">
      <Toaster position="top-center" toastOptions={{
        style: { background: '#13111C', color: '#F5F0E8', border: '1px solid rgba(255,255,255,0.06)',
                 borderRadius: '14px', fontSize: '13px', padding: '12px 20px' }
      }} />

      {/* Page Title */}
      <div className="text-center mb-12">
        <h1 className="font-heading text-3xl font-bold text-text-primary">证件照工坊</h1>
        <p className="text-text-muted mt-2">上传照片或 AI 生成，一键换底换装</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* ======== 左侧：设置面板 ======== */}
        <div className="space-y-5">
          {/* 模式切换 */}
          <div className="card p-5 space-y-4">
            <h3 className="font-heading font-semibold text-sm text-text-secondary uppercase tracking-wider">制作模式</h3>
            <div className="flex gap-2">
              {[
                { id: 'generate' as const, label: 'AI 生成', icon: Zap },
                { id: 'upload' as const, label: '上传照片', icon: Upload },
              ].map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => { setMode(id); setResult(null); }}
                  className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200
                    ${mode === id
                      ? 'bg-amber-500/10 border border-amber-400/30 text-amber-600'
                      : 'bg-white/[0.02] border border-transparent text-text-muted hover:bg-white/[0.04]'}`}
                >
                  <Icon className="w-4 h-4" strokeWidth={2} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* 上传照片区（上传模式） */}
          {mode === 'upload' && (
            <div className="card p-5 space-y-3">
              <h3 className="font-heading font-semibold text-sm text-text-secondary uppercase tracking-wider">上传照片</h3>
              {!uploadedFile ? (
                <label className="flex flex-col items-center gap-3 p-8 rounded-2xl border-2 border-dashed border-border-card
                                cursor-pointer hover:border-amber-400/40 hover:bg-amber-400/[0.02] transition-all duration-200">
                  <Camera className="w-8 h-8 text-text-muted/40" strokeWidth={1.5} />
                  <span className="text-[13px] text-text-muted">点击上传正面免冠照片</span>
                  <input type="file" accept="image/*" className="hidden"
                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                </label>
              ) : (
                <div className="flex items-center gap-4 p-3 rounded-xl bg-white/[0.02] border border-border-card">
                  <img src={uploadPreview!} alt="" className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium truncate">{uploadedFile.name}</p>
                    <p className="text-[11px] text-text-muted">{(uploadedFile.size / 1024).toFixed(0)} KB</p>
                  </div>
                  <button onClick={() => { setUploadedFile(null); setUploadPreview(null); }}
                    className="w-7 h-7 rounded-full bg-error/10 border border-error/20 flex items-center justify-center
                             hover:bg-error/20 transition-colors">
                    <X className="w-3.5 h-3.5 text-error" strokeWidth={2} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* AI 模式：性别选择 */}
          {mode === 'generate' && (
            <div className="card p-5 space-y-3">
              <h3 className="font-heading font-semibold text-sm text-text-secondary uppercase tracking-wider">性别</h3>
              <div className="flex gap-2">
                {[{ id: 'male' as const, label: '男' }, { id: 'female' as const, label: '女' }].map((g) => (
                  <button key={g.id}
                    onClick={() => setGender(g.id)}
                    className={`flex-1 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200
                      ${gender === g.id
                        ? 'bg-amber-500/10 border border-amber-400/30 text-amber-600'
                        : 'bg-white/[0.02] border border-transparent text-text-muted hover:bg-white/[0.04]'}`}>
                    {g.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 尺寸选择 */}
          <div className="card p-5 space-y-3">
            <h3 className="font-heading font-semibold text-sm text-text-secondary uppercase tracking-wider">照片尺寸</h3>
            <div className="grid grid-cols-2 gap-2">
              {SIZE_OPTIONS.map((s) => (
                <button key={s.id}
                  onClick={() => setSize(s.id)}
                  className={`py-3 px-3 rounded-xl text-left transition-all duration-200
                    ${selectedSize === s.id
                      ? 'bg-amber-500/10 border border-amber-400/30'
                      : 'bg-white/[0.02] border border-transparent hover:bg-white/[0.04]'}`}>
                  <div className={`text-[13px] font-semibold ${selectedSize === s.id ? 'text-amber-600' : 'text-text-primary'}`}>
                    {s.label}
                  </div>
                  <div className="text-[10px] text-text-muted mt-0.5">{s.mm}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 底色选择 */}
          <div className="card p-5 space-y-3">
            <h3 className="font-heading font-semibold text-sm text-text-secondary uppercase tracking-wider">背景颜色</h3>
            <div className="flex gap-3">
              {BG_COLORS.map((bg) => (
                <button key={bg.id}
                  onClick={() => setBg(bg.id)}
                  className="flex flex-col items-center gap-2">
                  <div className={`w-10 h-10 rounded-full ${bg.css} transition-all duration-200
                    ${selectedBg === bg.id ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-white' : ''}`}>
                    {selectedBg === bg.id && <Check className="w-4.5 h-4.5 m-auto text-white drop-shadow" strokeWidth={2.5} />}
                  </div>
                  <span className={`text-[11px] font-medium ${selectedBg === bg.id ? 'text-amber-600' : 'text-text-muted'}`}>
                    {bg.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 服装选择 */}
          <div className="card p-5 space-y-3">
            <h3 className="font-heading font-semibold text-sm text-text-secondary uppercase tracking-wider">服装</h3>
            <div className="flex flex-wrap gap-2">
              {CLOTHING_PRESETS.map((c) => (
                <button key={c}
                  onClick={() => { setClothing(c); setCustomClothing(''); }}
                  className={`px-3.5 py-2 rounded-full text-[12px] font-medium transition-all duration-200
                    ${clothing === c && !customClothing
                      ? 'bg-amber-500/10 border border-amber-400/30 text-amber-600'
                      : 'bg-white/[0.02] border border-transparent text-text-muted hover:bg-white/[0.04]'}`}>
                  {c}
                </button>
              ))}
            </div>
            <input
              value={customClothing}
              onChange={(e) => { setCustomClothing(e.target.value); if (e.target.value) setClothing(''); }}
              placeholder="或输入自定义服装..."
              className="w-full bg-white/[0.02] border border-border-card rounded-xl px-4 py-2.5
                         text-[13px] text-text-primary placeholder:text-text-muted/50 outline-none
                         focus:border-amber-400/40 transition-colors"
            />
          </div>

          {/* 生成按钮 */}
          <button onClick={handleGenerate} disabled={generating}
            className="btn-primary w-full !py-3.5">
            {generating ? (
              <><Loader2 className="w-4.5 h-4.5 animate-spin" strokeWidth={2.5} /> 生成中...</>
            ) : (
              <><Zap className="w-4.5 h-4.5" strokeWidth={2.5} /> 生成证件照</>
            )}
          </button>
        </div>

        {/* ======== 右侧：结果预览 ======== */}
        <div className="space-y-4">
          <h3 className="font-heading font-semibold text-sm text-text-secondary uppercase tracking-wider">预览结果</h3>
          {generating ? (
            <div className="card p-6 space-y-4">
              <div className="skeleton w-full aspect-[3/4] rounded-2xl" />
              <div className="skeleton h-4 w-3/4 rounded-lg" />
            </div>
          ) : result?.success && (result.image_base64 || result.filename) ? (
            <div className="card overflow-hidden">
              <div className="relative flex items-center justify-center bg-gray-100 p-4">
                <img
                  src={downloadUrl!}
                  alt="证件照"
                  className="max-h-80 object-contain rounded-lg"
                  style={{ aspectRatio: selectedSize === '2cun' || selectedSize === 'd1cun' ? '3/4' : '3/4' }}
                />
                {/* 尺寸标注水印 */}
                <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur-sm text-white
                                text-[10px] px-2.5 py-1 rounded-full">
                  {SIZE_OPTIONS.find(s => s.id === selectedSize)?.label}
                  {' · '}
                  {BG_COLORS.find(b => b.id === selectedBg)?.label}底
                </div>
              </div>
              <div className="p-4 flex gap-2">
                <a href={downloadUrl!} download={`证件照_${Date.now()}.png`}
                   className="btn-primary flex-1 !py-2.5 !text-[13px] gap-2">
                  <Download className="w-4 h-4" strokeWidth={2} />
                  下载原图
                </a>
                <button onClick={() => setResult(null)}
                        className="btn-ghost !py-2.5 !px-4">
                  <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ) : result && !result.success ? (
            <div className="card p-8 text-center border-error/20">
              <div className="w-12 h-12 mx-auto mb-4 rounded-2xl bg-error/8 border border-error/10 flex items-center justify-center">
                <X className="w-5 h-5 text-error/80" strokeWidth={1.5} />
              </div>
              <p className="font-semibold text-error/90">生成失败</p>
              <p className="text-[12px] text-text-muted mt-2">{result.error}</p>
            </div>
          ) : (
            <div className="card p-10 text-center">
              <Camera className="w-8 h-8 mx-auto mb-3 text-text-muted/25" strokeWidth={1} />
              <p className="text-[14px] text-text-muted/50 font-medium">证件照预览区</p>
              <p className="text-[12px] text-text-muted/35 mt-1">设置参数并点击生成</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
