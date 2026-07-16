import { useState, FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, Eye, EyeOff, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  // 密码强度检查
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const isLongEnough = password.length >= 8;
  const strength = [hasUpper, hasLower, hasDigit, isLongEnough].filter(Boolean).length;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      toast.error('请填写用户名和密码');
      return;
    }
    if (strength < 4) {
      toast.error('密码不满足要求');
      return;
    }
    setLoading(true);
    try {
      await register(username.trim(), password);
      toast.success('注册成功');
      navigate('/studio');
    } catch (err: any) {
      toast.error(err.message || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  const strengthLabel = ['', '弱', '较弱', '中等', '强'][strength];
  const strengthColor = ['', 'text-red-500', 'text-orange-500', 'text-yellow-500', 'text-green-500'][strength];

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-5">
      <div className="card p-8 sm:p-10 w-full max-w-sm space-y-6 animate-in" style={{ animationDelay: '0ms' }}>
        {/* Logo */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600
                          flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Sparkles className="w-6 h-6 text-white" strokeWidth={1.8} />
          </div>
          <h1 className="font-heading text-xl font-bold text-text-primary">创建账号</h1>
          <p className="text-[13px] text-text-muted">注册后开始 AI 创作之旅</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[11px] font-semibold text-text-muted/70 uppercase tracking-wider">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="3-30 位字母、数字、下划线"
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
                onChange={(e) => setPassword(e.target.value)}
                placeholder="至少 8 位，包含大小写字母和数字"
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
            {/* Password strength indicator */}
            {password && (
              <div className="mt-2 space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${
                      i <= strength ? 'bg-green-500' : 'bg-gray-200'
                    }`} />
                  ))}
                </div>
                <p className={`text-[10px] font-medium ${strengthColor}`}>密码强度：{strengthLabel}</p>
                <div className="flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-text-muted/60">
                  <span className="flex items-center gap-0.5">
                    {hasUpper ? <Check className="w-3 h-3 text-green-500" /> : <X className="w-3 h-3 text-red-400" />}
                    大写字母
                  </span>
                  <span className="flex items-center gap-0.5">
                    {hasLower ? <Check className="w-3 h-3 text-green-500" /> : <X className="w-3 h-3 text-red-400" />}
                    小写字母
                  </span>
                  <span className="flex items-center gap-0.5">
                    {hasDigit ? <Check className="w-3 h-3 text-green-500" /> : <X className="w-3 h-3 text-red-400" />}
                    数字
                  </span>
                  <span className="flex items-center gap-0.5">
                    {isLongEnough ? <Check className="w-3 h-3 text-green-500" /> : <X className="w-3 h-3 text-red-400" />}
                    ≥8位
                  </span>
                </div>
              </div>
            )}
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full !py-2.5">
            {loading ? <Loader2 className="w-4.5 h-4.5 animate-spin" strokeWidth={2.5} /> : '注册'}
          </button>
        </form>

        <p className="text-center text-[12px] text-text-muted/60">
          已有账号？{' '}
          <Link to="/login" className="text-amber-600 font-medium hover:underline">立即登录</Link>
        </p>
      </div>
    </div>
  );
}
