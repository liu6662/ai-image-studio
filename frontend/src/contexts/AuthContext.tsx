import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import axios from 'axios';

const authApi = axios.create({ baseURL: '/api/auth' });

interface User {
  id: number;
  username: string;
}

interface SavedAccount {
  token: string;
  username: string;
  userId: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  savedAccounts: SavedAccount[];
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<void>;
  logout: () => void;
  switchAccount: (account: SavedAccount) => Promise<void>;
  /** 标记"添加账号"：保存当前用户，下次登录完成后自动加入切换列表 */
  prepareAddAccount: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const MAX_SAVED_ACCOUNTS = 2;
const PENDING_KEY = 'pending_add_account';

function loadSavedAccounts(): SavedAccount[] {
  try {
    const raw = localStorage.getItem('auth_accounts');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function persistAccounts(accounts: SavedAccount[]) {
  localStorage.setItem('auth_accounts', JSON.stringify(accounts));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [savedAccounts, setSavedAccounts] = useState<SavedAccount[]>(loadSavedAccounts);
  const [isLoading, setIsLoading] = useState(true);

  // 启动时验证当前 token
  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setIsLoading(false);
      return;
    }
    authApi
      .get('/me', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        setUser(r.data);
        setIsLoading(false);
      })
      .catch(() => {
        localStorage.removeItem('auth_token');
        setIsLoading(false);
      });
  }, []);

  // ── 保存 / 移除账号 ────────────────────────────────────
  const addAccount = useCallback((account: SavedAccount) => {
    setSavedAccounts((prev) => {
      const filtered = prev.filter((a) => a.userId !== account.userId);
      const next = [account, ...filtered].slice(0, MAX_SAVED_ACCOUNTS);
      persistAccounts(next);
      return next;
    });
  }, []);

  const removeAccount = useCallback((userId: number) => {
    setSavedAccounts((prev) => {
      const next = prev.filter((a) => a.userId !== userId);
      persistAccounts(next);
      return next;
    });
  }, []);

  // ── 消费"添加账号"标记；返回 true 表示确实是添加账号 ────
  const consumePending = useCallback((): boolean => {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return false;
    localStorage.removeItem(PENDING_KEY);
    try {
      const pending: SavedAccount = JSON.parse(raw);
      addAccount(pending);
      return true;
    } catch {
      return false;
    }
  }, [addAccount]);

  // ── 标记"添加账号"（在跳转登录页之前调用）──────────────
  const prepareAddAccount = useCallback(() => {
    if (!user) return;
    const token = localStorage.getItem('auth_token');
    if (!token) return;
    localStorage.setItem(
      PENDING_KEY,
      JSON.stringify({ token, username: user.username, userId: user.id }),
    );
  }, [user]);

  // ── 登录 ───────────────────────────────────────────────
  const login = useCallback(
    async (username: string, password: string) => {
      // 消费「添加账号」标记；非添加账号则清空旧列表
      const isAddAccount = consumePending();
      if (!isAddAccount) {
        setSavedAccounts([]);
        persistAccounts([]);
      }

      const res = await authApi.post('/login', { username, password });
      const { access_token } = res.data;

      localStorage.setItem('auth_token', access_token);

      const meRes = await authApi.get('/me', {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      setUser(meRes.data);
    },
    [consumePending],
  );

  // ── 注册 ───────────────────────────────────────────────
  const register = useCallback(
    async (username: string, password: string) => {
      // 新注册一定不是添加账号，直接清空
      localStorage.removeItem(PENDING_KEY);
      setSavedAccounts([]);
      persistAccounts([]);

      const res = await authApi.post('/register', { username, password });
      const { access_token } = res.data;

      localStorage.setItem('auth_token', access_token);

      const meRes = await authApi.get('/me', {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      setUser(meRes.data);
    },
    [],
  );

  // ── 退出登录 ──────────────────────────────────────────
  const logout = useCallback(() => {
    localStorage.removeItem('auth_token');
    setUser(null);
  }, []);

  // ── 切换账号（先验证 token 有效性再切换）───────────────
  const switchAccount = useCallback(
    async (account: SavedAccount) => {
      try {
        const meRes = await authApi.get('/me', {
          headers: { Authorization: `Bearer ${account.token}` },
        });
        const userData: User = meRes.data;

        localStorage.setItem('auth_token', account.token);
        setUser(userData);
        addAccount({ ...account, userId: userData.id });
      } catch {
        removeAccount(account.userId);
        if (localStorage.getItem('auth_token') === account.token) {
          localStorage.removeItem('auth_token');
        }
      }
    },
    [addAccount, removeAccount],
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        savedAccounts,
        login,
        register,
        logout,
        switchAccount,
        prepareAddAccount,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
