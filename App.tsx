import { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { ServicesView } from './components/ServicesView';
import { AskMitraChat } from './components/AskMitraChat';
import { TermsDictionary } from './components/TermsDictionary';
import { ScamShield } from './components/ScamShield';
import { DocumentExplainer } from './components/DocumentExplainer';
import { PracticeSandbox } from './components/PracticeSandbox';
import { ComplaintBuilder } from './components/ComplaintBuilder';
import { AuthView } from './components/AuthView';
import { Language, ServiceId, AuthUser } from './types';
import { TRANSLATIONS } from './data/translations';
import { speakText, stopSpeech } from './utils/speech';
import { getScreenNarrationText } from './utils/screenNarration';

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('nivara_lang');
    return (saved as Language) || 'hi';
  });

  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const savedUser = localStorage.getItem('nivara_auth_user');
      const savedToken = localStorage.getItem('nivara_auth_token');
      if (savedUser && savedToken) {
        return JSON.parse(savedUser);
      }
    } catch {
      // ignore
    }
    return null;
  });
  const [isCheckingAuth, setIsCheckingAuth] = useState<boolean>(() => {
    // If we don't have a token at all, no need to show initial spinner
    return !!localStorage.getItem('nivara_auth_token');
  });
  const [isLoggingOut, setIsLoggingOut] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<ServiceId | 'home'>('home');
  const [initialMitraQuery, setInitialMitraQuery] = useState<string>('');
  const [isSpeakingScreen, setIsSpeakingScreen] = useState<boolean>(false);

  // Keep a ref to current speaking state for clean listener callbacks
  const isSpeakingRef = useRef(false);
  isSpeakingRef.current = isSpeakingScreen;

  useEffect(() => {
    localStorage.setItem('nivara_lang', language);
  }, [language]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  // Check existing session on mount
  useEffect(() => {
    let isMounted = true;
    const checkSession = async () => {
      const storedToken = localStorage.getItem('nivara_auth_token');
      if (!storedToken) {
        if (isMounted) {
          setIsCheckingAuth(false);
        }
        return;
      }

      try {
        const headers: Record<string, string> = {
          'Authorization': `Bearer ${storedToken}`,
        };

        const res = await fetch('/api/auth/me', {
          credentials: 'include',
          headers,
        });

        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            if (data.authenticated && data.user) {
              setUser(data.user);
              localStorage.setItem('nivara_auth_user', JSON.stringify(data.user));
            } else {
              // Server explicitly told us this token is invalid or expired
              setUser(null);
              localStorage.removeItem('nivara_auth_token');
              localStorage.removeItem('nivara_auth_user');
            }
          }
        } else if (res.status === 401 || res.status === 403) {
          // Explicit unauthenticated status
          if (isMounted) {
            setUser(null);
            localStorage.removeItem('nivara_auth_token');
            localStorage.removeItem('nivara_auth_user');
          }
        }
        // If 500, network error, or server booting up: DO NOT destroy localStorage token, retain session
      } catch (err) {
        console.warn('Session check network glitch (retaining session):', err);
      } finally {
        if (isMounted) {
          setIsCheckingAuth(false);
        }
      }
    };

    checkSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleAuthSuccess = (authenticatedUser: AuthUser, token?: string) => {
    setUser(authenticatedUser);
    localStorage.setItem('nivara_auth_user', JSON.stringify(authenticatedUser));
    if (token) {
      localStorage.setItem('nivara_auth_token', token);
    }
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      const storedToken = localStorage.getItem('nivara_auth_token');
      const headers: Record<string, string> = {};
      if (storedToken) {
        headers['Authorization'] = `Bearer ${storedToken}`;
      }

      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers,
      });
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      localStorage.removeItem('nivara_auth_token');
      localStorage.removeItem('nivara_auth_user');
      setUser(null);
      setIsLoggingOut(false);
    }
  };

  const handleToggleScreenSpeech = () => {
    if (isSpeakingScreen) {
      stopSpeech();
      setIsSpeakingScreen(false);
      return;
    }

    const narration = getScreenNarrationText(activeTab, user, language);
    setIsSpeakingScreen(true);
    speakText(
      narration,
      language,
      () => setIsSpeakingScreen(true),
      () => setIsSpeakingScreen(false)
    );
  };

  const handleLanguageChange = (newLang: Language) => {
    setLanguage(newLang);

    // If currently speaking, immediately sync with toggled language and continue reading
    if (isSpeakingRef.current) {
      stopSpeech();
      const narration = getScreenNarrationText(activeTab, user, newLang);
      setIsSpeakingScreen(true);
      speakText(
        narration,
        newLang,
        () => setIsSpeakingScreen(true),
        () => setIsSpeakingScreen(false)
      );
    }
  };

  const handleSelectService = (service: ServiceId, initialPrompt?: string) => {
    if (isSpeakingRef.current) {
      stopSpeech();
      setIsSpeakingScreen(false);
    }
    if (service === 'mitra' && initialPrompt) {
      setInitialMitraQuery(initialPrompt);
    }
    setActiveTab(service);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskMitra = (query: string) => {
    if (isSpeakingRef.current) {
      stopSpeech();
      setIsSpeakingScreen(false);
    }
    setInitialMitraQuery(query);
    setActiveTab('mitra');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const t = TRANSLATIONS[language];

  // Loading initial session check
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF7EE] flex flex-col items-center justify-center p-4">
        <div className="w-16 h-16 rounded-2xl bg-[#16324F] text-amber-300 flex items-center justify-center shadow-lg mb-4">
          <svg className="w-10 h-10 animate-pulse" viewBox="0 0 48 48" fill="none">
            <rect x="6" y="8" width="36" height="32" rx="4" fill="#0E3D6E" stroke="#FDE68A" strokeWidth="2.5"></rect>
            <circle cx="24" cy="27" r="9" fill="#D97706" stroke="#FEF3C7" strokeWidth="2"></circle>
            <path d="M20 27L23.5 30.5L28 24" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path>
          </svg>
        </div>
        <h1 className="font-serif font-black text-2xl text-[#16324F] tracking-wide mb-2">NIVARA</h1>
        <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
          <div className="w-3.5 h-3.5 border-2 border-[#16324F]/30 border-t-[#16324F] rounded-full animate-spin" />
          <span>Verifying safe session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7EE] text-slate-900 flex flex-col font-sans selection:bg-amber-200">
      {/* Sticky Header with Navigation */}
      <Navbar
        currentLang={language}
        onLanguageChange={handleLanguageChange}
        activeService={activeTab}
        onNavigate={(tab) => {
          if (isSpeakingRef.current) {
            stopSpeech();
            setIsSpeakingScreen(false);
          }
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        user={user}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
        isSpeakingScreen={isSpeakingScreen}
        onToggleScreenSpeech={handleToggleScreenSpeech}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        {!user ? (
          /* Unauthenticated Screen: Login / Signup form */
          <AuthView
            language={language}
            onAuthSuccess={handleAuthSuccess}
          />
        ) : (
          /* Authenticated Experience: Main App Services */
          <>
            {activeTab === 'home' && (
              <ServicesView
                language={language}
                onSelectService={handleSelectService}
              />
            )}

            {activeTab === 'mitra' && (
              <AskMitraChat
                language={language}
                initialQuery={initialMitraQuery}
                onNavigateToTerms={() => setActiveTab('terms')}
                onClearInitialQuery={() => setInitialMitraQuery('')}
              />
            )}

            {activeTab === 'terms' && (
              <TermsDictionary
                language={language}
                onAskMitra={handleAskMitra}
              />
            )}

            {activeTab === 'shield' && (
              <ScamShield
                language={language}
                onAskMitra={handleAskMitra}
              />
            )}

            {activeTab === 'doc' && (
              <DocumentExplainer
                language={language}
                onAskMitra={handleAskMitra}
              />
            )}

            {activeTab === 'drill' && (
              <PracticeSandbox
                language={language}
                onAskMitra={handleAskMitra}
              />
            )}

            {activeTab === 'complaint' && (
              <ComplaintBuilder
                language={language}
                onAskMitra={handleAskMitra}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t-2 border-slate-300 py-6 px-4 mt-auto">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span className="font-serif font-black text-base text-[#16324F]">NIVARA</span>
            <span className="text-xs text-slate-500">• {t.footer}</span>
          </div>

          <div className="flex items-center gap-3 text-xs font-bold text-slate-600">
            {user && (
              <>
                <button
                  onClick={() => {
                    setActiveTab('mitra');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-purple-700 hover:text-purple-900 hover:underline"
                >
                  Ask Mitra AI
                </button>
                <span>•</span>
                <button
                  onClick={() => {
                    setActiveTab('terms');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-slate-900 hover:underline"
                >
                  Dictionary
                </button>
                <span>•</span>
              </>
            )}
            <a href="tel:1930" className="text-[#C83226] hover:underline font-black">
              Cyber Helpline: 1930
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

