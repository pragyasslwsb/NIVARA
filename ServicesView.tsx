import React, { useState } from 'react';
import { Bot, ArrowRight, ShieldCheck, Sparkles, PhoneCall } from 'lucide-react';
import { Language, ServiceId } from '../types';
import { SERVICES_LIST } from '../data/servicesData';
import { TRANSLATIONS } from '../data/translations';
import { CyberHelplineModal } from './CyberHelplineModal';

interface ServicesViewProps {
  language: Language;
  onSelectService: (service: ServiceId, initialPrompt?: string) => void;
}

export const ServicesView: React.FC<ServicesViewProps> = ({
  language,
  onSelectService
}) => {
  const [helplineModalOpen, setHelplineModalOpen] = useState(false);
  const t = TRANSLATIONS[language].servicesPage;

  const colorStyles: Record<string, { bg: string; border: string; iconBg: string; text: string; badge: string }> = {
    purple: {
      bg: 'bg-[#F5F0FA]',
      border: 'border-purple-600',
      iconBg: 'bg-purple-100 text-purple-700 border-purple-300',
      text: 'text-purple-900',
      badge: 'bg-purple-200 text-purple-900'
    },
    indigo: {
      bg: 'bg-[#EEF2FF]',
      border: 'border-indigo-600',
      iconBg: 'bg-indigo-100 text-indigo-700 border-indigo-300',
      text: 'text-indigo-900',
      badge: 'bg-indigo-200 text-indigo-900'
    },
    emerald: {
      bg: 'bg-[#E8F5EF]',
      border: 'border-[#0B6E4F]',
      iconBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      text: 'text-[#0B6E4F]',
      badge: 'bg-emerald-200 text-emerald-900'
    },
    amber: {
      bg: 'bg-[#FEF3C7]',
      border: 'border-amber-600',
      iconBg: 'bg-amber-100 text-amber-800 border-amber-300',
      text: 'text-amber-900',
      badge: 'bg-amber-200 text-amber-900'
    },
    orange: {
      bg: 'bg-[#FFEDD5]',
      border: 'border-orange-600',
      iconBg: 'bg-orange-100 text-orange-800 border-orange-300',
      text: 'text-orange-900',
      badge: 'bg-orange-200 text-orange-900'
    },
    red: {
      bg: 'bg-[#FEE2E2]',
      border: 'border-red-600',
      iconBg: 'bg-red-100 text-red-800 border-red-300',
      text: 'text-red-900',
      badge: 'bg-red-200 text-red-900'
    }
  };

  return (
    <div className="max-w-6xl mx-auto w-full flex flex-col gap-6">
      {/* Hero Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-amber-100 text-amber-900 border border-amber-300 shadow-xs">
          <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
          <span>NIVARA • 100% Secure & Trustworthy Banking</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-black text-[#16324F]">
          {t.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-semibold max-w-xl mx-auto">
          {t.subtitle}
        </p>
      </div>

      {/* Featured AI Mitra Banner */}
      <div className="bg-gradient-to-r from-[#16324F] to-[#25466b] text-white p-5 sm:p-7 rounded-2xl border-3 border-[#16324F] shadow-chunky flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-start gap-4 text-left">
          <div className="w-14 h-14 rounded-2xl bg-purple-600 text-amber-300 flex items-center justify-center text-3xl shadow-md shrink-0">
            🗣️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300 bg-amber-900/40 px-2 py-0.5 rounded-md border border-amber-400/40 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" />
                Featured AI Agent
              </span>
              <span className="text-xs bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-500/40 font-bold">
                ● Gemini 3.8 Powered
              </span>
            </div>
            <h2 className="font-serif font-black text-xl sm:text-2xl mt-1 text-white">
              {language === 'hi' ? 'मित्र AI — आपका निजी बैंकिंग सलाहकार' : 'Ask Mitra — Your AI Banking Companion'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-xl leading-relaxed">
              {language === 'hi'
                ? 'रेपो रेट, CIBIL स्कोर, होम लोन EMI, UPI नियम या फ्रॉड रोकथाम — जो भी सवाल हो, मित्र AI से बेझिझक पूछें।'
                : 'Get instantaneous, conversational answers on complex banking terms, RBI norms, and fraud safety in English, Hindi, or Hinglish.'}
            </p>
          </div>
        </div>

        <button
          onClick={() => onSelectService('mitra')}
          className="w-full md:w-auto px-6 py-3.5 bg-amber-400 text-slate-900 rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-[0_4px_0_#b45309] hover:bg-amber-300 transition-all active:translate-y-0.5 shrink-0"
        >
          <Bot className="w-4 h-4 text-slate-900" />
          <span>{language === 'hi' ? 'मित्र AI से बात करें' : 'Launch Ask Mitra AI'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Emergency 1930 Cyber Fraud Action Strip */}
      <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3 text-left">
          <div className="w-12 h-12 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0 shadow-md">
            <PhoneCall className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-black uppercase tracking-wider bg-red-200 text-red-900 px-2 py-0.5 rounded-full">
                {language === 'hi' ? 'आपातकालीन सहायता' : language === 'hg' ? 'Emergency Support' : 'National Emergency'}
              </span>
              <span className="text-xs font-bold text-red-700">
                24x7 Toll-Free
              </span>
            </div>
            <h3 className="font-serif font-black text-base sm:text-lg text-red-950 mt-0.5">
              {language === 'hi'
                ? 'खाते से अचानक पैसे कटे? तुरंत 1930 डायल करें'
                : language === 'hg'
                ? 'Account se paise kate? Turant 1930 dial karein'
                : 'Unauthorized Money Deducted? Dial 1930 Immediately'}
            </h3>
            <p className="text-xs text-slate-600">
              {language === 'hi'
                ? 'MHA साइबर क्राइम रिपोर्टिंग पोर्टल एवं बैंक नोडल अफसर से सीधा संपर्क।'
                : language === 'hg'
                ? 'Direct connect with National Cyber Crime Reporting & Bank Nodal officers.'
                : 'Direct access to Citizen Financial Cyber Fraud Reporting System.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            try {
              const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
              if (isMobile) {
                window.location.href = 'tel:1930';
              }
            } catch (_) {}
            setHelplineModalOpen(true);
          }}
          className="w-full sm:w-auto px-5 py-2.5 bg-red-600 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-[0_3px_0_#991b1b] hover:bg-red-700 transition-all active:translate-y-0.5 shrink-0 cursor-pointer"
        >
          <PhoneCall className="w-4 h-4" />
          <span>{language === 'hi' ? '1930 जानकारी व कॉल' : language === 'hg' ? 'Call 1930 Now' : 'Call 1930 / View Guide'}</span>
        </button>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {SERVICES_LIST.map((svc) => {
          const style = colorStyles[svc.color] || colorStyles.purple;
          const title = svc.title[language] || svc.title.en;
          const sub = svc.sub[language] || svc.sub.en;
          const desc = svc.description[language] || svc.description.en;

          return (
            <div
              key={svc.id}
              className={`tap-scale p-5 rounded-2xl ${style.bg} border-2 ${style.border} shadow-card flex flex-col justify-between gap-4 text-left transition-all hover:shadow-card-hover`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`w-14 h-14 rounded-2xl bg-white border-2 ${style.border} flex items-center justify-center text-3xl shadow-xs`}
                  >
                    {svc.icon}
                  </div>
                  {svc.id === 'mitra' && (
                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-purple-200 text-purple-900 border border-purple-300">
                      LLM Agent
                    </span>
                  )}
                </div>

                <h3 className="font-serif font-black text-lg text-[#16324F] leading-tight">
                  {title}
                </h3>
                <p className={`text-xs font-bold ${style.text} mt-0.5`}>
                  {sub}
                </p>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  {desc}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/60 flex items-center justify-between">
                <button
                  onClick={() => onSelectService(svc.id)}
                  className="text-xs font-black text-[#16324F] hover:text-slate-800 flex items-center gap-1 group"
                >
                  <span>{language === 'hi' ? 'खोलें' : 'Open Tool'}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>

                {svc.id !== 'mitra' && (
                  <button
                    onClick={() =>
                      onSelectService('mitra', `Tell me about ${title} and what safety tips I should know.`)
                    }
                    className="text-[11px] font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1 bg-white px-2 py-0.5 rounded-md border border-purple-200"
                    title="Ask Mitra about this tool"
                  >
                    <Bot className="w-3 h-3 text-purple-600" />
                    <span>Ask Mitra</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Cyber Helpline 1930 Emergency Modal */}
      <CyberHelplineModal
        isOpen={helplineModalOpen}
        onClose={() => setHelplineModalOpen(false)}
        language={language}
      />
    </div>
  );
};
