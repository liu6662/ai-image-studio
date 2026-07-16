import { Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative z-10 bg-[#FAF7F2] border-t border-black/[0.05]">
      {/* Top gradient accent line */}
      <div
        className="absolute top-0 inset-x-0 h-px
                    bg-gradient-to-r from-transparent via-amber-500/25 to-transparent"
      />

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <div
                className="w-7 h-7 rounded-full
                            bg-gradient-to-br from-amber-400 to-amber-600
                            flex items-center justify-center
                            shadow-md shadow-amber-500/15"
              >
                <Sparkles className="w-3.5 h-3.5 text-white" strokeWidth={2} />
              </div>
              <span className="font-heading font-bold text-[14px] text-text-primary">
                Seedream Studio
              </span>
            </div>
            <p className="text-[12px] text-text-muted/55 leading-relaxed max-w-xs">
              AI 驱动的图像生成工作室。将创意转化为令人惊叹的视觉作品。
            </p>
          </div>

          {/* Features */}
          <div>
            <h3
              className="font-heading text-[12px] font-semibold text-text-muted/80
                           uppercase tracking-[0.15em] mb-4"
            >
              功能
            </h3>
            <ul className="space-y-2.5 text-[12px] text-text-muted/55">
              <li className="hover:text-text-muted/80 transition-colors cursor-default">风格迁移</li>
              <li className="hover:text-text-muted/80 transition-colors cursor-default">照片增强</li>
              <li className="hover:text-text-muted/80 transition-colors cursor-default">创意生成</li>
              <li className="hover:text-text-muted/80 transition-colors cursor-default">智能编辑</li>
            </ul>
          </div>

          {/* Tech */}
          <div>
            <h3
              className="font-heading text-[12px] font-semibold text-text-muted/80
                           uppercase tracking-[0.15em] mb-4"
            >
              技术
            </h3>
            <p className="text-[12px] text-text-muted/55 leading-relaxed">
              React 19 · TypeScript
              <br />
              Tailwind CSS 4 · FastAPI
              <br />
              <span className="text-amber-600 font-medium">
                由 Seedream AI 驱动
              </span>
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-10 pt-6 border-t border-black/[0.04]
                      flex flex-col sm:flex-row items-center justify-between gap-3"
        >
          <span className="text-[11px] text-text-muted/35">
            &copy; 2026 Seedream Studio. All rights reserved.
          </span>
          <span className="text-[11px] text-text-muted/35">
            温暖创意工作室
          </span>
        </div>
      </div>
    </footer>
  );
}
