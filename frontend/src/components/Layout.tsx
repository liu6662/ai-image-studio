import { ReactNode } from 'react';
import { Sparkles, Camera } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Footer from './Footer';
import AmbientBackground from './AmbientBackground';
import MouseParallaxDecor from './MouseParallaxDecor';
import UserMenu from './UserMenu';

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <div className="bg-studio min-h-screen relative">
      {/* Ambient floating orbs — behind everything */}
      <AmbientBackground />

      {/* 侧边鼠标视差几何装饰 */}
      <MouseParallaxDecor />

      {/* Header — glass-morphism bar */}
      <header
        className="fixed top-0 inset-x-0 z-30 h-16
                   bg-white/60 backdrop-blur-2xl"
      >
        {/* 极细暖色底线 */}
        <div className="absolute inset-x-0 bottom-0 h-[0.5px]
                        bg-gradient-to-r from-transparent via-amber-400/15 to-transparent" />

        <div className="h-full max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">
          {/* Left: Logo + Brand */}
          <Link to="/" className="flex items-center gap-3">
            <div className="relative">
              {/* Animated glow ring behind logo */}
              <div
                className="absolute inset-0 rounded-full bg-amber-500/40 blur-md"
                style={{ animation: 'logo-glow 3s ease-in-out infinite' }}
              />
              <div
                className="relative w-9 h-9 rounded-full
                            bg-gradient-to-br from-amber-400 to-amber-600
                            flex items-center justify-center
                            shadow-lg shadow-amber-500/25"
              >
                <Sparkles className="w-[18px] h-[18px] text-white" strokeWidth={2} />
              </div>
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-heading font-bold text-[15px] tracking-tight text-text-primary">
                Seedream Studio
              </span>
              <span className="text-[10px] text-text-muted/60 tracking-[0.15em] uppercase font-medium">
                AI Image Lab
              </span>
            </div>
          </Link>

          {/* Right: Nav + Status */}
          <div className="flex items-center gap-4">
            {/* Nav links */}
            <nav className="flex items-center gap-1">
              <Link
                to="/studio"
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-200
                  ${location.pathname === '/studio'
                    ? 'bg-amber-500/10 text-amber-600'
                    : 'text-text-muted hover:text-text-primary hover:bg-white/[0.04]'}`}
              >
                创意工坊
              </Link>
              <Link
                to="/id-photo"
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all duration-200
                  ${location.pathname === '/id-photo'
                    ? 'bg-amber-500/10 text-amber-600'
                    : 'text-text-muted hover:text-text-primary hover:bg-white/[0.04]'}`}
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={2} />
                证件照
              </Link>
            </nav>

            {/* User menu */}
            <UserMenu />
          </div>
        </div>
      </header>

      {/* Main content — offset for fixed header */}
      <main className="relative z-10 pt-16">{children}</main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
