import React, { useState } from 'react';
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import { ArrowLeft, Loader2, Lock, LogOut, ShieldAlert } from 'lucide-react';
import { auth, googleProvider } from '../../lib/firebase';
import { AdSettings } from '../../types';
import { AdminAdManager } from './AdminAdManager';

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  adSettings: AdSettings;
  onExitAdmin: () => void;
  onAdSettingsSaved: (updated: AdSettings) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, description?: string) => void;
}

export function AdminPanel({
  user,
  authReady,
  isAdmin,
  adSettings,
  onExitAdmin,
  onAdSettingsSaved,
  onNotify,
}: AdminPanelProps) {
  const [authMode, setAuthMode] = useState<'google' | 'email'>('google');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      onNotify(
        'error',
        'Sign-in failed',
        err instanceof Error ? err.message : 'Please allow popups and try again.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !passwordInput) return;
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, emailInput.trim(), passwordInput);
    } catch (err) {
      onNotify(
        'error',
        'Sign-in failed',
        err instanceof Error ? err.message : 'Invalid credentials.'
      );
    } finally {
      setSigningIn(false);
    }
  };

  if (!authReady) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-[#e50914]" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Compact Admin Header */}
      <div className="px-3.5 py-3 border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0 bg-[#0e1017]">
        <button
          type="button"
          onClick={onExitAdmin}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#cbd2df] hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Ad Slots</span>
        </button>

        {user && (
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="inline-flex items-center gap-1.5 text-xs text-[#9ca3af] hover:text-white transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        )}
      </div>

      {/* Scrollable Inner Body */}
      <div className="flex-1 overflow-y-auto p-3.5">
        {!user ? (
          <div className="rounded-xl bg-[#12141d] border border-white/[0.08] p-5 space-y-4 mt-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-[#e50914]/15 text-[#e50914] flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h1 className="font-display text-base font-bold text-white">
                  Ad Manager Login
                </h1>
                <p className="text-xs text-[#8b92a5]">
                  Sign in as admin to edit ad slot codes.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 p-1 rounded-lg bg-[#0b0c10] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => setAuthMode('google')}
                className={`py-1.5 rounded-md text-xs font-semibold ${
                  authMode === 'google' ? 'bg-[#1c202e] text-white' : 'text-[#8b92a5]'
                }`}
              >
                Google
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('email')}
                className={`py-1.5 rounded-md text-xs font-semibold ${
                  authMode === 'email' ? 'bg-[#1c202e] text-white' : 'text-[#8b92a5]'
                }`}
              >
                Email
              </button>
            </div>

            {authMode === 'google' ? (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="w-full min-h-[44px] rounded-xl bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center"
              >
                {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Continue with Google'}
              </button>
            ) : (
              <form onSubmit={handleEmailSignIn} className="space-y-3">
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Admin email"
                  className="w-full bg-[#0b0c10] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Password"
                  className="w-full bg-[#0b0c10] border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={signingIn}
                  className="w-full min-h-[42px] rounded-xl bg-[#e50914] hover:bg-[#f6121d] text-white text-xs font-semibold"
                >
                  {signingIn ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}
          </div>
        ) : !isAdmin ? (
          <div className="rounded-xl bg-[#12141d] border border-white/[0.08] p-5 text-center space-y-3 mt-4">
            <ShieldAlert className="w-7 h-7 text-amber-400 mx-auto" />
            <p className="text-sm font-semibold text-white">Access Restricted</p>
            <p className="text-xs text-[#9ca3af]">{user.email} is not an authorized admin.</p>
          </div>
        ) : (
          <AdminAdManager
            settings={adSettings}
            adminUid={user.uid}
            onSettingsSaved={onAdSettingsSaved}
            onNotify={onNotify}
          />
        )}
      </div>
    </div>
  );
}
