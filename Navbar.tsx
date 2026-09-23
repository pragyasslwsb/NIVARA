import React from 'react';
import { Shield, Bot, BookOpen, FileText, CheckCircle2, Scale, Menu, X, LogOut, Volume2, VolumeX } from 'lucide-react';
import { Language, ServiceId, AuthUser } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface NavbarProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  activeService: ServiceId | 'home';
  onNavigate: (service: ServiceId | 'home') => void;
  user: AuthUser | null;
  onLogout: () => void;
  isLoggingOut?: boolean;
  isSpeakingScreen?: boolean;
  onToggleScreenSpeech?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentLang,
  onLanguageChange,
  activeService,
  onNavigate,
  user,
  onLogout,
  isLoggingOut = false,
  isSpeakingScreen = false,
  onToggleScreenSpeech
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const t = TRANSLATIONS[currentLang];
  const authT = t.auth;

  const navItems = [
    { id: 'home' as const, label: currentLang === 'hi' ? 'सेवाएँ' : currentLang === 'hg' ? 'Services' : 'Services', icon: Shield },
    { id: 'mitra' as const, label: currentLang === 'hi' ? 'मित्र AI' : currentLang === 'hg' ? 'Mitra AI' : 'Ask Mitra AI', icon: Bot, isSpecial: true },
    { id: 'terms' as const, label: currentLang === 'hi' ? 'शब्दकोश' : currentLang === 'hg' ? 'Dictionary' : 'Dictionary', icon: BookOpen },
    { id: 'shield' as const, label: currentLang === 'hi' ? 'संदेश जाँचें' : currentLang === 'hg' ? 'Check SMS' : 'Scam Shield', icon: Shield },
    { id: 'doc' as const, label: currentLang === 'hi' ? 'कागज़ात' : currentLang === 'hg' ? 'Document' : 'Explain Doc', icon: FileText },
    { id: 'drill' as const, label: currentLang === 'hi' ? 'अभ्यास' : currentLang === 'hg' ? 'Practice' : 'Practice', icon: CheckCircle2 },
    { id: 'complaint' as const, label: currentLang === 'hi' ? 'शिकायत' : currentLang === 'hg' ? 'Complaint' : 'Complaint', icon: Scale },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b-4 border-[#16324F] shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Brand */}
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 shrink-0 text-left focus:outline-none"
        >
          <div className="w-10 h-10 rounded-xl bg-[#16324F] text-amber-300 flex items-center justify-center shrink-0 shadow-inner">
            <svg className="w-6 h-6" viewBox="0 0 48 48" fill="none">
              <rect x="6" y="8" width="36" height="32" rx="4" fill="#0E3D6E" stroke="#FDE68A" strokeWidth="2.5"></rect>
              <circle cx="24" cy="27" r="9" fill="#D97706" stroke="#FEF3C7" strokeWidth="2"></circle>
              <path d="M20 27L23.5 30.5L28 24" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <div>
            <span className="font-serif font-black text-xl text-[#16324F] tracking-wide block leading-none">NIVARA</span>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mt-0.5">निवारण • Bank Safety</span>
          </div>
        </button>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1.5 text-sm font-bold text-slate-700">
          {navItems.map((item) => {
            const isActive = activeService === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 text-xs font-bold ${
                  isActive
                    ? 'bg-[#16324F] text-white shadow-sm'
                    : item.isSpecial
                    ? 'bg-purple-100 text-purple-900 border border-purple-300 hover:bg-purple-200'
                    : 'hover:bg-slate-100 text-slate-700'
                }`}
              >
                <item.icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : item.isSpecial ? 'text-purple-700' : 'text-slate-500'}`} />
                <span>{item.label}</span>
                {item.isSpecial && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-0.5" title="Online AI" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Section: User profile (if logged in), Language switcher & Helpline */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* User Profile & Logout (Desktop) */}
          {user && (
            <div className="hidden sm:flex items-center gap-2 pl-1 pr-1.5 py-1 bg-slate-100 rounded-xl border border-slate-300">
              <div
                className="w-7 h-7 rounded-lg bg-[#16324F] text-amber-300 flex items-center justify-center font-black text-xs shadow-xs"
                title={user.email}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
              <span className="text-xs font-bold text-slate-800 max-w-[110px] truncate" title={user.name}>
                {user.name.split(' ')[0]}
              </span>
              <button
                id="navbar-logout-btn"
                onClick={onLogout}
                disabled={isLoggingOut}
                className="p-1 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors ml-0.5"
                title={authT.userProfile.logout}
                aria-label={authT.userProfile.logout}
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Language Toggle Pills */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-300 text-xs font-bold">
            <button
              onClick={() => onLanguageChange('en')}
              className={`px-2 py-1 rounded-lg transition-all ${
                currentLang === 'en' ? 'bg-[#16324F] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => onLanguageChange('hi')}
              className={`px-2 py-1 rounded-lg transition-all ${
                currentLang === 'hi' ? 'bg-[#16324F] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => onLanguageChange('hg')}
              className={`px-2 py-1 rounded-lg transition-all ${
                currentLang === 'hg' ? 'bg-[#16324F] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Hinglish
            </button>
          </div>

          {/* Screen Speaker / Narration Button (Synced with selected language) */}
          {onToggleScreenSpeech && (
            <button
              id="navbar-screen-speaker-btn"
              onClick={onToggleScreenSpeech}
              className={`px-2.5 py-1.5 rounded-xl border flex items-center gap-1 text-xs font-black transition-all ${
                isSpeakingScreen
                  ? 'bg-amber-300 text-[#16324F] border-amber-400 ring-2 ring-amber-200 animate-pulse shadow-sm'
                  : 'bg-slate-50 hover:bg-amber-50 text-slate-700 border-slate-300 shadow-xs'
              }`}
              title={
                isSpeakingScreen
                  ? currentLang === 'hi' ? 'आवाज़ बंद करें' : 'Stop screen narration'
                  : currentLang === 'hi' ? 'स्क्रीन को हिन्दी में सुनें' : currentLang === 'hg' ? 'Screen ko Hinglish me sunen' : 'Listen to screen in English'
              }
              aria-label={isSpeakingScreen ? 'Stop screen audio' : 'Listen to screen audio'}
            >
              {isSpeakingScreen ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-red-700" />
                  <span className="text-[11px] font-black text-red-800">
                    {currentLang === 'hi' ? 'रोकें' : 'Stop'}
                  </span>
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-indigo-700" />
                  <span className="text-[11px] font-bold text-slate-700 hidden sm:inline">
                    {currentLang === 'hi' ? 'स्क्रीन सुनें' : currentLang === 'hg' ? 'Sunen' : 'Listen'}
                  </span>
                </>
              )}
            </button>
          )}

          {/* Mobile menu trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 shadow-lg flex flex-col gap-2">
          {/* User Profile in Mobile Drawer */}
          {user && (
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 mb-1 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#16324F] text-amber-300 flex items-center justify-center font-black text-sm">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-xs font-black text-slate-900 leading-tight">{user.name}</p>
                  <p className="text-[11px] text-slate-500 truncate max-w-[180px]">{user.email}</p>
                </div>
              </div>
              <button
                id="mobile-drawer-logout-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onLogout();
                }}
                disabled={isLoggingOut}
                className="px-2.5 py-1.5 bg-red-50 text-red-700 border border-red-200 rounded-xl font-bold text-xs flex items-center gap-1.5 hover:bg-red-100 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{authT.userProfile.logout}</span>
              </button>
            </div>
          )}
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between ${
                activeService === item.id
                  ? 'bg-[#16324F] text-white'
                  : item.isSpecial
                  ? 'bg-purple-50 text-purple-900 border border-purple-200'
                  : 'hover:bg-slate-50 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2">
                <item.icon className="w-4 h-4" />
                <span>{item.label}</span>
              </div>
              {item.isSpecial && (
                <span className="text-[10px] bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full font-bold">
                  AI Live
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
