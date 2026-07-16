import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<'not_found' | 'wrong_pwd' | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error('请填写用户名和密码');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await login(username.trim(), password);
      toast.success('登录成功');
      navigate('/studio');
    } catch (err: any) {
      const status = err?.response?.status;
      if (status === 404) {
        setError('not_found');
      } else if (status === 401) {
        setError('wrong_pwd');
      } else {
        toast.error(err?.response?.data?.detail || err.message || '登录失败');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-5">
      <div className="card p-8 sm:p-10 w-full max-w-sm space-y-6 animate-in" style={{ animationDelay: '0ms' }}>
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600
                          flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Sparkles className="w-6 h-6 text-white" strokeWidth={1.8} />
          </div>
          <h1 className="font-heading text-xl font-bold text-text-primary">欢迎回来</h1>
          <p className="text-[13px] text-text-muted">登录你的账号继续创作</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-text-muted/70 uppercase tracking-wider">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => { setUsername(e.target.value); setError(null); }}
              placeholder="输入用户名"
              className="w-full mt-1.5 px-4 py-2.5 rounded-xl bg-white/[0.02] border border-border-card
                         text-[14px] text-text-primary placeholder:text-text-muted/40 outline-none
                         focus:border-amber-400/40 transition-colors"
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold text-text-muted/70 uppercase tracking-wider">密码</label>
            <div className="relative mt-1.5">
              <input
                type={showPwd ? 'text' : 'password'}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(null); }}
                placeholder="输入密码"
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.02] border border-border-card
                           text-[14px] text-text-primary placeholder:text-text-muted/40 outline-none
                           focus:border-amber-400/40 transition-colors pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted/40 hover:text-text-muted/70"
              >
                {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* 错误提示 */}
          {error === 'not_found' && (
            <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/[0.06] border border-amber-400/15">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" strokeWidth={1.8} />
              <div>
                <p className="text-[13px] text-amber-700 font-medium">该账号不存在</p>
                <p className="text-[12px] text-text-muted mt-0.5">
                  是否前往{' '}
                  <Link to="/register" className="text-amber-600 font-medium hover:underline">
                    注册
                  </Link>
                  ？
                </p>
              </div>
            </div>
          )}

          {error === 'wrong_pwd' && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/[0.06] border border-red-400/15">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" strokeWidth={1.8} />
              <p className="text-[13px] text-red-600 font-medium">密码错误，请重新输入</p>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full !py-2.5">
            {loading ? <Loader2 className="w-4.5 h-4.5 animate-spin" strokeWidth={2.5} /> : '登录'}
          </button>
        </form>

        <p className="text-center text-[12px] text-text-muted/60">
          还没有账号？{' '}
          <Link to="/register" className="text-amber-600 font-medium hover:underline">立即注册</Link>
        </p>
      </div>
    </div>
  );
}
