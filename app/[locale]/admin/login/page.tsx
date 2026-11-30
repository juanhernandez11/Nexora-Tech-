'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, LogIn, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [status, setStatus]     = useState<'idle' | 'loading' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      // Cookie emitida → redirigir al panel
      router.replace('/admin/reply');
    } else {
      setStatus('error');
      setPassword('');
      setTimeout(() => setStatus('idle'), 3000);
    }
  };

  return (
    <div className="min-h-dvh bg-slate-950 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600/20 border border-indigo-600/30 rounded-full mb-4">
            <Lock size={12} className="text-indigo-400" />
            <span className="text-xs font-black text-indigo-400 uppercase tracking-widest">Acceso privado</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">Panel Admin</h1>
          <p className="text-slate-400 text-sm mt-1">Nexora Tech</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-8 shadow-2xl space-y-5"
        >
          <div>
            <label htmlFor="password" className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">
              Contraseña *
            </label>
            <div className="relative">
              <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                className="w-full pl-11 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white text-base sm:text-sm placeholder-slate-500 focus:border-indigo-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {status === 'error' && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5">
              <AlertCircle size={14} />
              Contraseña incorrecta.
            </div>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-black uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-2"
          >
            {status === 'loading' ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn size={15} />
                Entrar
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
}
