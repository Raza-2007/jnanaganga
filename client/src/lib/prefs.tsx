import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type FontStep = 'sm' | 'md' | 'lg' | 'xl';
const STEPS: FontStep[] = ['sm', 'md', 'lg', 'xl'];
interface Prefs { dark: boolean; toggleDark: () => void; font: FontStep; bigger: () => void; smaller: () => void; setLevel: (l: string) => void }
const Ctx = createContext<Prefs>(null as any);
export const usePrefs = () => useContext(Ctx);

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(() => localStorage.getItem('jg_theme') === 'dark');
  const [font, setFont] = useState<FontStep>(() => (localStorage.getItem('jg_fs') as FontStep) || 'md');
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('jg_theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => { document.documentElement.dataset.fs = font; localStorage.setItem('jg_fs', font); }, [font]);
  const step = (d: number) => setFont((f) => STEPS[Math.min(3, Math.max(0, STEPS.indexOf(f) + d))]);
  return (
    <Ctx.Provider value={{ dark, toggleDark: () => setDark((d) => !d), font, bigger: () => step(1), smaller: () => step(-1), setLevel: (l) => { document.documentElement.dataset.level = l; } }}>
      {children}
    </Ctx.Provider>
  );
}
