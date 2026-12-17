import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Settings2 } from 'lucide-react';
import { AdBannerSlot } from './components/AdBannerSlot';
import { AdminPanel } from './components/admin/AdminPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlobalScriptInjector } from './components/GlobalScriptInjector';
import { MobileDirectLinkSlot } from './components/MobileDirectLinkSlot';
import { ToastContainer } from './components/ToastContainer';
import { DEFAULT_AD_SETTINGS } from './lib/catalog';
import { auth } from './lib/firebase';
import {
  checkIsAdminUser,
  fetchAdSettings,
  incrementAdUnlockClick,
  incrementBannerImpression,
} from './services/firestoreService';
import { AdSettings, ToastMessage } from './types';

function isAdminHash(hash: string): boolean {
  return hash.replace(/^#/, '').startsWith('/admin');
}

function MobileAdFrameApp() {
  const [inAdmin, setInAdmin] = useState<boolean>(() =>
    isAdminHash(window.location.hash)
  );
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adSettings, setAdSettings] = useState<AdSettings>(DEFAULT_AD_SETTINGS);
  const [mobileAnchorDismissed, setMobileAnchorDismissed] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback(
    (type: ToastMessage['type'], title: string, description?: string) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const onHashChange = () => setInAdmin(isAdminHash(window.location.hash));
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const status = await checkIsAdminUser(
          nextUser.uid,
          nextUser.email,
          nextUser.emailVerified
        );
        setIsAdmin(status);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    void fetchAdSettings()
      .then((settings) => setAdSettings(settings))
      .catch((err) => console.error('Ad settings load warning:', err));
  }, []);

  const handleBannerImpression = useCallback(() => {
    void incrementBannerImpression();
  }, []);

  const handleDirectLinkClick = useCallback(() => {
    void incrementAdUnlockClick();
  }, []);

  const openAdmin = () => {
    window.location.hash = '#/admin';
    setInAdmin(true);
  };

  const exitAdmin = () => {
    window.location.hash = '#/';
    setInAdmin(false);
  };

  return (
    <div className="min-h-screen w-full bg-[#06070a] text-[#f4f5f7] sm:py-6 sm:px-4 flex items-stretch sm:items-center justify-center">
      {/* Site-Wide Global Head/Body Ad Scripts (paused while editing in Admin) */}
      <GlobalScriptInjector settings={adSettings} disabled={inAdmin} />

      {/* Mobile Frame Shell (full viewport on mobile phones, sleek phone bezel frame on desktop) */}
      <div className="relative w-full sm:max-w-[412px] min-h-screen sm:min-h-[780px] sm:h-[calc(100vh-3rem)] sm:max-h-[860px] bg-[#0b0c10] sm:rounded-[40px] sm:border-[7px] sm:border-[#1c202c] sm:shadow-[0_24px_80px_rgba(0,0,0,0.85)] flex flex-col overflow-hidden">
        {/* Desktop Phone Speaker Notch Bar (hidden on actual mobile phones) */}
        <div
          aria-hidden="true"
          className="hidden sm:flex items-center justify-center h-7 bg-[#0b0c10] shrink-0"
        >
          <div className="w-24 h-4 rounded-full bg-[#151822]" />
        </div>

        {inAdmin ? (
          <AdminPanel
            user={user}
            authReady={authReady}
            isAdmin={isAdmin}
            adSettings={adSettings}
            onExitAdmin={exitAdmin}
            onAdSettingsSaved={(updated) => setAdSettings(updated)}
            onNotify={notify}
          />
        ) : (
          <>
            {/* Scrollable Mobile Viewport: ONLY Ad Slots */}
            <main className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3.5">
              {/* Slot 1: Top Banner Ad */}
              <AdBannerSlot
                variant="leaderboard"
                enabled={adSettings.topLeaderboardEnabled}
                htmlCode={adSettings.topLeaderboardHtml}
                onImpression={handleBannerImpression}
              />

              {/* Slot 2: Direct Link / Video Pre-Roll Ad */}
              <MobileDirectLinkSlot
                settings={adSettings}
                onUnlockClickTracked={handleDirectLinkClick}
              />

              {/* Slot 3: Native / Rectangle Ad */}
              <AdBannerSlot
                variant="in-feed"
                enabled={adSettings.inFeedNativeEnabled}
                htmlCode={adSettings.inFeedNativeHtml}
                onImpression={handleBannerImpression}
              />

              {/* Slot 4: Mid Banner Ad */}
              <AdBannerSlot
                variant="above-player"
                enabled={adSettings.abovePlayerEnabled}
                htmlCode={adSettings.abovePlayerHtml}
                onImpression={handleBannerImpression}
              />

              {/* Slot 5: Bottom Native Banner Ad */}
              <AdBannerSlot
                variant="below-player"
                enabled={adSettings.belowPlayerEnabled}
                htmlCode={adSettings.belowPlayerHtml}
                onImpression={handleBannerImpression}
              />

              {/* Minimal Admin Trigger for Pasting Ad Codes */}
              <div className="pt-1 pb-2 flex justify-end">
                <button
                  type="button"
                  onClick={openAdmin}
                  aria-label="Open Ad Manager"
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg text-[11px] text-[#6b7280] hover:text-[#e5e7eb] hover:bg-white/[0.05] transition-colors"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>Ad Manager</span>
                </button>
              </div>
            </main>

            {/* Slot 6: Sticky Bottom Mobile Anchor Ad (Pinned inside the mobile frame) */}
            {!mobileAnchorDismissed && (
              <AdBannerSlot
                variant="mobile-anchor"
                enabled={adSettings.mobileAnchorEnabled}
                htmlCode={adSettings.mobileAnchorHtml}
                onImpression={handleBannerImpression}
                onCloseMobileAnchor={() => setMobileAnchorDismissed(true)}
              />
            )}
          </>
        )}

        {/* Desktop Phone Home Indicator Bar */}
        <div
          aria-hidden="true"
          className="hidden sm:flex items-center justify-center h-5 bg-[#0b0c10] shrink-0"
        >
          <div className="w-28 h-1 rounded-full bg-white/20" />
        </div>
      </div>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MobileAdFrameApp />
    </ErrorBoundary>
  );
}
