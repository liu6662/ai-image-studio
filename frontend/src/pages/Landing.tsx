import { Link } from 'react-router-dom';
import { Sparkles, Camera, ArrowRight, Zap, Wand2, Palette, Layers } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* ================================================================
           HERO
           ================================================================ */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 pb-16 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full
                        bg-amber-500/8 border border-amber-400/20 mb-8">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-amber-400" />
          </span>
          <span className="text-[12px] font-semibold text-amber-600 tracking-wide">
            Powered by Seedream 5.0 Pro
          </span>
        </div>

        {/* Headline */}
        <h1 className="font-heading text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight
                       text-text-primary leading-[1.05]">
          用 AI 创造
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600">
            每一张图像
          </span>
        </h1>

        <p className="mt-6 text-[17px] text-text-secondary max-w-xl mx-auto leading-relaxed">
          Seedream Studio 基于火山方舟引擎，将你的想象力变为现实。
          无论创意设计还是实用证件照，描述即可生成。
        </p>

        {/* Feature highlights */}
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          {[
            { icon: Zap, text: '秒级生成' },
            { icon: Wand2, text: '风格随心' },
            { icon: Layers, text: '高清画质' },
            { icon: Palette, text: '一键下载' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full
                                        bg-white/[0.03] border border-border-subtle text-[12px] text-text-muted">
              <Icon className="w-3.5 h-3.5 text-amber-500/60" strokeWidth={1.8} />
              {text}
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
           FEATURE CARDS
           ================================================================ */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 pb-24">
        <div className="grid sm:grid-cols-2 gap-6">
          {/* Card 1: 创意工坊 */}
          <Link to="/studio"
            className="card group relative overflow-hidden p-8 sm:p-10 transition-all duration-400
                       hover:shadow-[0_24px_64px_rgba(0,0,0,0.12),0_0_100px_rgba(212,135,42,0.10)]
                       hover:-translate-y-1">
            {/* Background glow on hover */}
            <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full
                            bg-amber-500/[0.04] blur-3xl group-hover:bg-amber-500/[0.10]
                            transition-colors duration-500" />

            <div className="relative">
              {/* Icon */}
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500
                              flex items-center justify-center shadow-xl shadow-amber-500/20 mb-6
                              group-hover:scale-105 transition-transform duration-300">
                <Sparkles className="w-7 h-7 text-white" strokeWidth={1.8} />
              </div>

              {/* Title */}
              <h2 className="font-heading text-[22px] font-bold text-text-primary mb-3">
                创意工坊
              </h2>

              {/* Description */}
              <p className="text-[14px] text-text-secondary leading-relaxed mb-6">
                文生图 · 风格转换 · 照片增强 · 智能编辑。
                四大模式二十余种风格，自由创作。
              </p>

              {/* Mini feature grid */}
              <div className="flex flex-wrap gap-1.5 mb-6">
                {['动漫风', '油画风', '水彩', '赛博朋克', '海报', '插画', '老照片修复', '背景替换'].map((t) => (
                  <span key={t} className="px-2.5 py-1 rounded-lg text-[11px] font-medium
                                          bg-white/[0.03] border border-border-subtle text-text-muted">
                    {t}
                  </span>
                ))}
              </div>

              {/* CTA */}
              <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-amber-600
                              group-hover:gap-3 transition-all duration-200">
                进入工坊
                <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
              </div>
            </div>
          </Link>

          {/* Card 2: 证件照 */}
          <Link to="/id-photo"
            className="card group relative overflow-hidden p-8 sm:p-10 transition-all duration-400
                       hover:shadow-[0_24px_64px_rgba(0,0,0,0.12),0_0_100px_rgba(212,135,42,0.10)]
                       hover:-translate-y-1">
            {/* Background glow on hover */}
            <div className="absolute -bottom-20 -left-20 w-48 h-48 rounded-full
                            bg-amber-500/[0.04] blur-3xl group-hover:bg-amber-500/[0.10]
                            transition-colors duration-500" />

            <div className="relative">
              {/* Icon */}
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700
                              flex items-center justify-center shadow-xl shadow-amber-500/20 mb-6
                              group-hover:scale-105 transition-transform duration-300">
                <Camera className="w-7 h-7 text-white" strokeWidth={1.8} />
              </div>

              {/* Title */}
              <h2 className="font-heading text-[22px] font-bold text-text-primary mb-3">
                证件照工坊
              </h2>

              {/* Description */}
              <p className="text-[14px] text-text-secondary leading-relaxed mb-6">
                上传照片或 AI 生成。自定义尺寸、底色、服装，专业证件照即刻输出。
              </p>

              {/* Feature list */}
              <div className="space-y-2 mb-6">
                {[
                  '一寸 / 二寸 / 小一寸 / 大一寸',
                  '红底 · 白底 · 蓝底 · 黑底',
                  '服装自由搭配 · AI 换装',
                  '支持上传本人照片或纯 AI 生成',
                ].map((f) => (
                  <div key={f} className="flex items-center gap-2 text-[12px] text-text-muted">
                    <div className="w-1 h-1 rounded-full bg-amber-500/40 shrink-0" />
                    {f}
                  </div>
                ))}
              </div>

              {/* CTA */}
              <div className="inline-flex items-center gap-2 text-[14px] font-semibold text-amber-600
                              group-hover:gap-3 transition-all duration-200">
                制作证件照
                <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
              </div>
            </div>
          </Link>
        </div>
      </section>
    </div>
  );
}
