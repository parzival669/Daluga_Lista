/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Info, Chrome } from 'lucide-react';
import Logo from './Logo';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';
import { signInWithEmailAndPassword, signInWithPopup, sendPasswordResetEmail } from 'firebase/auth';

interface LoginScreenProps {
  onLoginSuccess: (name: string, email: string) => void;
  onNavigateToRegister: () => void;
}

export default function LoginScreen({ onLoginSuccess, onNavigateToRegister }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleForgotPassword = async () => {
    setError('');
    setSuccessMessage('');

    if (!email) {
      setError('Por favor, digite seu e-mail no campo "E-mail" primeiro para enviarmos o link de recuperação.');
      return;
    }

    setLoading(true);

    if (isFirebaseConfigured() && auth) {
      try {
        await sendPasswordResetEmail(auth, email);
        setSuccessMessage('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
      } catch (err: any) {
        console.error("Erro ao enviar e-mail de recuperação:", err);
        let errorMsg = 'Não foi possível enviar o e-mail de recuperação.';
        if (err.code === 'auth/user-not-found') {
          errorMsg = 'Nenhum usuário cadastrado com este e-mail.';
        } else if (err.code === 'auth/invalid-email') {
          errorMsg = 'Formato de e-mail inválido.';
        }
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    } else {
      setTimeout(() => {
        setSuccessMessage(`[Simulação] Link de redefinição de senha enviado para: ${email}`);
        setLoading(false);
      }, 800);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    setLoading(true);

    if (isFirebaseConfigured() && auth) {
      try {
        const credentials = await signInWithEmailAndPassword(auth, email, password);
        if (credentials.user) {
          const userEmail = credentials.user.email || email;
          const userName = credentials.user.displayName || userEmail.split('@')[0];
          onLoginSuccess(userName, userEmail);
        }
      } catch (err: any) {
        console.error("Erro no Firebase Login:", err);
        let errorMsg = 'Falha ao autenticar. Verifique suas credenciais ou conexão.';
        if (
          err.code === 'auth/user-not-found' || 
          err.code === 'auth/wrong-password' || 
          err.code === 'auth/invalid-credential' ||
          err.code === 'auth/invalid-login-credentials'
        ) {
          errorMsg = 'E-mail ou senha incorretos.';
        } else if (err.code === 'auth/invalid-email') {
          errorMsg = 'Formato de e-mail inválido.';
        } else if (err.code === 'auth/too-many-requests') {
          errorMsg = 'Muitas tentativas malsucedidas. A conta foi bloqueada temporariamente.';
        }
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    } else {
      // Simulate authentication processing with localStorage fallback
      setTimeout(() => {
        const emailLower = email.toLowerCase();
        if (emailLower === 'martins_do_grau@hotmail.com' && password === 'grau123') {
          onLoginSuccess('Martins do Grau', email);
        } else if (emailLower === 'teste@daluga.com' && password === 'senha123') {
           onLoginSuccess('Usuário Teste', email);
        } else {
          // Query registered users list in localStorage
          const registeredStr = localStorage.getItem('daluga_registered_users');
          const registeredUsers = registeredStr ? JSON.parse(registeredStr) : [];
          const matched = registeredUsers.find((u: any) => u.email.toLowerCase() === emailLower && u.password === password);
          
          if (matched) {
            onLoginSuccess(matched.name, matched.email);
          } else {
            setError('E-mail ou senha incorretos. Verifique suas credenciais ou crie uma nova conta.');
          }
        }
        setLoading(false);
      }, 1000);
    }
  };

  const fillTestCredentials = () => {
    setEmail('martins_do_grau@hotmail.com');
    setPassword('grau123');
    setError('');
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);

    if (isFirebaseConfigured() && auth && googleProvider) {
      try {
        const result = await signInWithPopup(auth, googleProvider);
        if (result.user) {
          const userEmail = result.user.email || '';
          const userName = result.user.displayName || userEmail.split('@')[0] || 'Usuário Google';
          onLoginSuccess(userName, userEmail);
        }
      } catch (err: any) {
        console.error("Erro no Google Login do Firebase:", err);
        let errorMsg = 'Falha ao autenticar com a conta Google.';
        if (err.code === 'auth/popup-closed-by-user') {
          errorMsg = 'Login cancelado: o pop-up foi fechado antes de concluir.';
        } else if (err.code === 'auth/popup-blocked') {
          errorMsg = 'O pop-up de login foi bloqueado pelo seu navegador. Por favor, permita pop-ups para este site.';
        }
        setError(errorMsg);
      } finally {
        setLoading(false);
      }
    } else {
      // Simulated Google login
      setTimeout(() => {
        onLoginSuccess('Guilherme Google', 'guilherme@gmail.com');
        setLoading(false);
      }, 1200);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto px-4 py-8">
      {/* Login Card */}
      <div className="glass-card shadow-2xl rounded-2xl p-6 md:p-8 flex flex-col items-center border border-slate-200/50 dark:border-slate-800/50 transition-all duration-300">
        
        {/* Logo and Brand Title Header */}
        <div className="mb-6 text-center flex flex-col items-center">
          <Logo textSize="text-4xl" />
          <p className="text-sm font-geist text-slate-550 dark:text-slate-400 mt-2">
            Simplifique sua rotina. Organize suas listas.
          </p>
        </div>

        {/* Firebase status label */}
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

        {/* Error Info Banner */}
        {error && (
          <div className="w-full mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 text-xs font-geist flex items-center gap-2 animate-shake">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
            {error}
          </div>
        )}

        {/* Success Info Banner */}
        {successMessage && (
          <div className="w-full mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-geist flex items-center gap-2 transition-all">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
            {successMessage}
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {/* Email field */}
          <div className="space-y-1 group">
            <label className="text-xs font-semibold font-geist text-slate-600 dark:text-slate-300 transition-colors group-focus-within:text-brand-purple" htmlFor="loginEmail">
              E-mail
            </label>
            <div className="relative flex items-center rounded-xl bg-slate-150/40 dark:bg-slate-950/20 border border-slate-200/80 dark:border-slate-800 focus-within:border-brand-purple focus-within:ring-2 focus-within:ring-brand-purple/20 transition-all">
              <Mail className="absolute left-3 w-5 h-5 text-slate-400 dark:text-slate-500" />
              <input
                id="loginEmail"
                type="email"
                className="w-full py-3 pl-11 pr-4 bg-transparent outline-none border-none text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400"
                placeholder="nome@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          {/* Password field */}
          <div className="space-y-1 group">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold font-geist text-slate-600 dark:text-slate-300 transition-colors group-focus-within:text-brand-purple" htmlFor="loginPassword">
                Senha
              </label>
              <button 
                type="button" 
                className="text-[11px] font-semibold text-brand-purple hover:text-brand-blue hover:underline transition-colors"
                onClick={handleForgotPassword}
              >
                Esqueceu a senha?
              </button>
            </div>
            <div className="relative flex items-center rounded-xl bg-slate-150/40 dark:bg-slate-950/20 border border-slate-200/80 dark:border-slate-800 focus-within:border-brand-purple focus-within:ring-2 focus-within:ring-brand-purple/20 transition-all">
              <Lock className="absolute left-3 w-5 h-5 text-slate-400 dark:text-slate-500" />
              <input
                id="loginPassword"
                type={showPassword ? 'text' : 'password'}
                className="w-full py-3 pl-11 pr-10 bg-transparent outline-none border-none text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="absolute right-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 outline-none"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Primary Action Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-brand-purple to-indigo-600 hover:from-brand-purple/90 hover:to-indigo-600/90 text-white font-medium text-sm rounded-xl shadow-lg shadow-brand-purple/20 hover:shadow-brand-purple/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 disabled:opacity-75 disabled:cursor-wait"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Entrando...
              </span>
            ) : (
              'Entrar'
            )}
          </button>

          {/* Separation Divider */}
          <div className="relative py-2 flex items-center justify-center">
            <div className="absolute w-full border-t border-slate-200 dark:border-slate-800" />
            <span className="relative px-3 bg-white dark:bg-slate-900 rounded-md text-xs font-geist text-slate-400 dark:text-slate-500 uppercase tracking-widest z-10">
              ou continue com
            </span>
          </div>

          {/* Google Sign in Button */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 py-2.5 bg-white dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl font-medium text-sm text-slate-700 dark:text-slate-200 transition-colors active:scale-98"
          >
            <Chrome className="w-5 h-5 text-indigo-500" />
            Google
          </button>
        </form>

        {/* Demo Fast Account Trigger */}
        <div 
          onClick={fillTestCredentials}
          className="mt-6 w-full p-3.5 bg-brand-blue/5 border border-brand-blue/20 rounded-xl flex items-start gap-3 cursor-pointer hover:bg-brand-blue/10 transition-colors group"
        >
          <Info className="w-5 h-5 text-brand-blue shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
          <div className="text-left">
            <p className="text-xs font-semibold font-geist text-slate-600 dark:text-slate-300">
              Clique para usar conta de teste rápida:
            </p>
            <p className="text-xs font-mono font-bold text-slate-800 dark:text-slate-100 mt-1 select-all">
              martins_do_grau@hotmail.com
            </p>
            <p className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400 select-all">
              Senha: grau123
            </p>
          </div>
        </div>

        {/* Form Footer */}
        <div className="mt-8 text-center text-sm text-slate-500 dark:text-slate-400">
          Não tem uma conta?{' '}
          <button
            onClick={onNavigateToRegister}
            className="font-bold text-brand-purple hover:text-brand-blue transition-colors hover:underline outline-none"
          >
            Criar conta
          </button>
        </div>
      </div>
    </div>
  );
}
export { LoginScreen };
