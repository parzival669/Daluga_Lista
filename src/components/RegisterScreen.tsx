/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { User, Mail, Lock, ShieldCheck, ArrowLeft } from 'lucide-react';
import Logo from './Logo';
import { auth, isFirebaseConfigured } from '../firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';

interface RegisterScreenProps {
  onRegisterSuccess: (name: string, email: string) => void;
  onNavigateToLogin: () => void;
}

export default function RegisterScreen({ onRegisterSuccess, onNavigateToLogin }: RegisterScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem. Certifique-se de digitar a mesma senha nos dois campos.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);

    if (isFirebaseConfigured() && auth) {
      try {
        const credentials = await createUserWithEmailAndPassword(auth, email, password);
        if (credentials.user) {
          // Update displayName for the newly created user profile
          await updateProfile(credentials.user, { displayName: name });
          onRegisterSuccess(name, email);
        }
      } catch (err: any) {
        console.error("Erro no Firebase Register:", err);
        let errorMsg = 'Erro ao cadastrar usuário no Firebase.';
        if (err.code === 'auth/email-already-in-use') {
          errorMsg = 'Este e-mail já está sendo utilizado por outra conta.';
        } else if (err.code === 'auth/invalid-email') {
          errorMsg = 'O endereço de e-mail está mal formatado ou é inválido.';
        } else if (err.code === 'auth/weak-password') {
          errorMsg = 'A senha fornecida é fraca. Digite uma senha mais forte.';
        }
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    } else {
      // Simulate database register insertion
      setTimeout(() => {
        // Manage local user accounts database
        const registeredStr = localStorage.getItem('daluga_registered_users');
        const registeredUsers = registeredStr ? JSON.parse(registeredStr) : [];
        
        const emailLower = email.toLowerCase();
        const exists = registeredUsers.some((u: any) => u.email.toLowerCase() === emailLower);
        if (exists) {
          setError('Este e-mail já está cadastrado. Tente outro ou acesse a página de login.');
          setLoading(false);
          return;
        }

        // Add user to database registry
        registeredUsers.push({ name, email: emailLower, password });
        localStorage.setItem('daluga_registered_users', JSON.stringify(registeredUsers));

        // Start lists entirely empty for this new user
        localStorage.setItem(`daluga_lists_${emailLower}`, JSON.stringify([]));

        // Simulate successful registration
        onRegisterSuccess(name, email);
        setLoading(false);
      }, 1200);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-8">
      {/* Registration Card Container */}
      <div className="glass-card shadow-2xl rounded-2xl p-6 md:p-8 flex flex-col border border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
        
        {/* Back and title navigation */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={onNavigateToLogin}
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all outline-none"
            aria-label="Voltar para Login"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <span className="text-xs font-bold font-geist text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Voltar ao início
          </span>
        </div>

        {/* Header Section */}
        <div className="mb-4">
          <h1 className="font-display font-extrabold text-2xl md:text-3xl text-slate-800 dark:text-slate-50">
            Crie sua conta
          </h1>
          <p className="text-sm font-geist text-slate-550 dark:text-slate-400 mt-1">
            Comece sua jornada para uma produtividade calma e energizada.
          </p>
        </div>

        {/* Firebase Config status badge */}
        <div className="mb-6">
          {isFirebaseConfigured() ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-sm animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Firebase Auth Ativo
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              Modo Simulação (Local)
            </span>
          )}
        </div>

        {/* Form Alerts */}
        {error && (
          <div className="w-full mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-geist flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Full Name */}
          <div className="space-y-1 group">
            <label className="text-xs font-semibold font-geist text-slate-600 dark:text-slate-300 transition-colors group-focus-within:text-brand-purple" htmlFor="regName">
              Nome Completo
            </label>
            <div className="relative flex items-center rounded-xl bg-slate-150/40 dark:bg-slate-950/20 border border-slate-200/80 dark:border-slate-800 focus-within:border-brand-purple focus-within:ring-2 focus-within:ring-brand-purple/20 transition-all">
              <User className="absolute left-3 w-5 h-5 text-slate-400 dark:text-slate-500" />
              <input
                id="regName"
                type="text"
                className="w-full py-3 pl-11 pr-4 bg-transparent outline-none border-none text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400"
                placeholder="Como devemos te chamar?"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          </div>

          {/* Email Address */}
          <div className="space-y-1 group">
            <label className="text-xs font-semibold font-geist text-slate-600 dark:text-slate-300 transition-colors group-focus-within:text-brand-purple" htmlFor="regEmail">
              E-mail
            </label>
            <div className="relative flex items-center rounded-xl bg-slate-150/40 dark:bg-slate-950/20 border border-slate-200/80 dark:border-slate-800 focus-within:border-brand-purple focus-within:ring-2 focus-within:ring-brand-purple/20 transition-all">
              <Mail className="absolute left-3 w-5 h-5 text-slate-400 dark:text-slate-500" />
              <input
                id="regEmail"
                type="email"
                className="w-full py-3 pl-11 pr-4 bg-transparent outline-none border-none text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* First Password */}
            <div className="space-y-1 group">
              <label className="text-xs font-semibold font-geist text-slate-600 dark:text-slate-300 transition-colors group-focus-within:text-brand-purple" htmlFor="regPassword">
                Senha
              </label>
              <div className="relative flex items-center rounded-xl bg-slate-150/40 dark:bg-slate-950/20 border border-slate-200/80 dark:border-slate-800 focus-within:border-brand-purple focus-within:ring-2 focus-within:ring-brand-purple/20 transition-all">
                <Lock className="absolute left-3 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <input
                  id="regPassword"
                  type="password"
                  className="w-full py-3 pl-10 pr-4 bg-transparent outline-none border-none text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {/* Password verification */}
            <div className="space-y-1 group">
              <label className="text-xs font-semibold font-geist text-slate-600 dark:text-slate-300 transition-colors group-focus-within:text-brand-purple" htmlFor="regConfirm">
                Confirmar Senha
              </label>
              <div className="relative flex items-center rounded-xl bg-slate-150/40 dark:bg-slate-950/20 border border-slate-200/80 dark:border-slate-800 focus-within:border-brand-purple focus-within:ring-2 focus-within:ring-brand-purple/20 transition-all">
                <ShieldCheck className="absolute left-3 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <input
                  id="regConfirm"
                  type="password"
                  className="w-full py-3 pl-10 pr-4 bg-transparent outline-none border-none text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Password Match Status indicator */}
          {password && confirmPassword && (
            <div className={`p-2.5 rounded-lg text-xs font-geist flex items-center gap-2 transition-all ${
              password === confirmPassword 
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
            }`}>
              <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${password === confirmPassword ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {password === confirmPassword ? 'As senhas combinam!' : 'As senhas ainda são diferentes.'}
            </div>
          )}

          {/* Submit action button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-gradient-to-r from-brand-purple to-brand-blue hover:opacity-95 text-white font-semibold text-sm rounded-xl shadow-lg shadow-brand-purple/20 hover:shadow-brand-purple/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 disabled:opacity-70 disabled:cursor-wait mt-2"
          >
            {loading ? 'Criando Conta...' : 'Cadastrar'}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Já tem uma conta?{' '}
          <button
            onClick={onNavigateToLogin}
            className="font-bold text-brand-purple hover:text-brand-blue hover:underline outline-none"
          >
            Entrar agora
          </button>
        </div>
      </div>
    </div>
  );
}
export { RegisterScreen };
