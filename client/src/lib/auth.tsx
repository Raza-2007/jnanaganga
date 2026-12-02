import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, refreshSession, setAccessToken, setAuthLostHandler } from './api';
import { applyLanguage, hasStoredLanguage, type Lang } from './i18n';
import { usePrefs } from './prefs';

export type Role = 'student' | 'teacher' | 'school_admin' | 'platform_admin';
export interface User {
  id: number; role: Role; username: string; full_name: string; email: string | null; preferred_language: Lang;
  must_change_password: boolean; school_id: number | null; school_name: string | null; class_id: number | null; grade: number | null; section: string | null;
}
interface AuthCtx {
  user: User | null; loading: boolean;
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  reload: () => Promise<void>;
  setLanguage: (l: Lang) => Promise<void>;
}
const Ctx = createContext<AuthCtx>(null as any);
export const useAuth = () => useContext(Ctx);

export const homeFor = (r: Role) => ({ student: '/home', teacher: '/teacher', school_admin: '/school', platform_admin: '/platform' })[r];
export const levelFor = (u: User | null) => (!u || u.grade === null ? 'middle' : u.grade <= 4 ? 'primary' : u.grade <= 7 ? 'middle' : 'secondary');

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const qc = useQueryClient();
  const { setLevel } = usePrefs();

  const adopt = useCallback((u: User | null) => {
    setUser(u);
    setLevel(levelFor(u));
    // first-time users get Kannada; people who chose a language keep it
    if (u && !hasStoredLanguage()) applyLanguage(u.preferred_language);
  }, [setLevel]);

  useEffect(() => {
    setAuthLostHandler(() => { setAccessToken(null); adopt(null); });
    refreshSession().then((d) => adopt(d?.user ?? null)).finally(() => setLoading(false));
  }, [adopt]);

  const login = async (username: string, password: string) => {
    const d = await api.post('/auth/login', { username, password });
    setAccessToken(d.accessToken);
    qc.clear();
    adopt(d.user);
    return d.user as User;
  };
  const logout = async () => {
    await api.post('/auth/logout').catch(() => {});
    setAccessToken(null);
    qc.clear();
    if ('caches' in window) await caches.delete('jg-api'); // do not leave one child's data cached on a shared device
    adopt(null);
  };
  const reload = async () => { const d = await api.get('/auth/me'); adopt(d.user); };
  const setLanguage = async (l: Lang) => {
    await applyLanguage(l);
    if (user) { await api.patch('/auth/me', { preferred_language: l }).catch(() => {}); setUser({ ...user, preferred_language: l }); }
    qc.invalidateQueries();
  };
  return <Ctx.Provider value={{ user, loading, login, logout, reload, setLanguage }}>{children}</Ctx.Provider>;
}
