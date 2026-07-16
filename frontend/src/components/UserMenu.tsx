import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { User, LogOut, ChevronDown, SwitchCamera, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const MAX_ACCOUNTS = 2;

export default function UserMenu() {
  const { user, isAuthenticated, savedAccounts, logout, switchAccount, prepareAddAccount } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  if (!isAuthenticated || !user) {
    return (
      <Link
        to="/login"
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[12px] font-semibold
                   text-text-muted hover:text-text-primary hover:bg-white/[0.04] transition-all duration-200"
      >
        <User className="w-3.5 h-3.5" strokeWidth={2} />
        登录
      </Link>
    );
  }

  const otherAccounts = savedAccounts.filter((a) => a.userId !== user.id);
  const canAdd = savedAccounts.length < MAX_ACCOUNTS;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full
                   bg-white/[0.02] border border-border-subtle
                   hover:border-amber-400/20 hover:bg-white/[0.04]
                   transition-all duration-200"
      >
        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-amber-600
                        flex items-center justify-center text-white text-[10px] font-bold">
          {user.username.charAt(0).toUpperCase()}
        </div>
        <span className="text-[12px] font-medium text-text-primary max-w-[80px] truncate">
          {user.username}
        </span>
        <ChevronDown className={`w-3.5 h-3.5 text-text-muted/50 transition-transform duration-200 ${
          open ? 'rotate-180' : ''
        }`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 rounded-2xl
                        bg-white border border-black/[0.06]
                        shadow-[0_12px_40px_rgba(0,0,0,0.10)]
                        overflow-hidden animate-in z-50"
             style={{ animationDelay: '0ms' }}>
          <div className="px-4 py-3 border-b border-black/[0.04]">
            <p className="text-[13px] font-semibold text-text-primary">{user.username}</p>
            <p className="text-[11px] text-text-muted/60">当前账号</p>
          </div>

          {otherAccounts.length > 0 && (
            <div className="px-2 py-2 border-b border-black/[0.04]">
              <p className="px-2 text-[10px] font-semibold text-text-muted/40 uppercase tracking-wider mb-1">
                切换账号
              </p>
              {otherAccounts.map((account) => (
                <button
                  key={account.userId}
                  onClick={async () => {
                    setOpen(false);
                    await switchAccount(account);
                  }}
                  className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg
                             text-[12px] text-text-muted hover:bg-amber-500/[0.04]
                             hover:text-text-primary transition-colors"
                >
                  <div className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-300 to-amber-500
                                  flex items-center justify-center text-white text-[9px] font-bold shrink-0">
                    {account.username.charAt(0).toUpperCase()}
                  </div>
                  <span className="flex-1 text-left">{account.username}</span>
                  <SwitchCamera className="w-3 h-3 shrink-0" />
                </button>
              ))}
            </div>
          )}

          {canAdd && (
            <div className="px-2 py-2 border-b border-black/[0.04]">
              <Link
                to="/login"
                onClick={() => {
                  prepareAddAccount();
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg
                           text-[12px] text-text-muted hover:bg-amber-500/[0.04]
                           hover:text-text-primary transition-colors"
              >
                <UserPlus className="w-3.5 h-3.5" />
                添加账号
                <span className="ml-auto text-[10px] text-text-muted/40">
                  {savedAccounts.length}/{MAX_ACCOUNTS}
                </span>
              </Link>
            </div>
          )}

          <div className="px-2 py-2">
            <button
              onClick={() => {
                logout();
                setOpen(false);
              }}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-lg
                         text-[12px] text-error/80 hover:bg-error/[0.04]
                         hover:text-error transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              退出登录
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
