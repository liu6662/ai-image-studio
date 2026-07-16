import { useState, useRef, DragEvent } from 'react';
import { Upload, X } from 'lucide-react';

interface Props {
  onImageSelect: (f: File) => void;
  onClear: () => void;
  selectedFile: File | null;
  supportsImage: boolean;
}

export default function ImageUploader({
  onImageSelect,
  onClear,
  selectedFile,
  supportsImage,
}: Props) {
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  if (!supportsImage) return null;

  const handle = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    onImageSelect(file);
    const r = new FileReader();
    r.onload = (e) => setPreview(e.target?.result as string);
    r.readAsDataURL(file);
  };

  const clear = () => {
    setPreview(null);
    onClear();
    if (ref.current) ref.current.value = '';
  };

  if (!selectedFile) {
    return (
      <div
        className={`drop-zone p-5 text-center select-none ${
          dragging ? 'dragover' : ''
        }`}
        onDrop={(e: DragEvent) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files[0];
          if (f) handle(f);
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onClick={() => ref.current?.click()}
      >
        <Upload
          className={`drop-icon w-5 h-5 mx-auto mb-2 ${
            dragging ? 'text-amber-400/60' : 'text-text-muted/40'
          }`}
          strokeWidth={1.5}
        />
        <p className="text-[12px] text-text-muted/50 font-medium">
          点击或拖拽上传参考图
        </p>
        <p className="text-[10px] text-text-muted/30 mt-1">
          支持 JPG、PNG、WebP
        </p>
        <input
          ref={ref}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handle(f);
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative inline-block group">
      {/* Inner shadow ring for depth */}
      <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/[0.06] pointer-events-none z-10" />
      <img
        src={preview!}
        alt="ref"
        className="max-h-32 rounded-xl border border-border-card object-contain bg-bg-deep"
      />
      <button
        onClick={clear}
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full
                   bg-bg-card/80 backdrop-blur-md border border-white/[0.08]
                   flex items-center justify-center
                   opacity-0 group-hover:opacity-100 transition-all duration-200
                   hover:bg-error/20 hover:border-error/30"
      >
        <X className="w-3 h-3 text-text-secondary" strokeWidth={2} />
      </button>
    </div>
  );
}
