import React, { useState } from 'react';
import { PhoneCall, ShieldAlert, Copy, Check, ExternalLink, X, AlertTriangle, Clock, Landmark } from 'lucide-react';
import { Language } from '../types';

interface CyberHelplineModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

export const CyberHelplineModal: React.FC<CyberHelplineModalProps> = ({
  isOpen,
  onClose,
  language
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText('1930');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCall = () => {
    window.location.href = 'tel:1930';
  };

  const isHi = language === 'hi';
  const isHg = language === 'hg';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div 
        className="bg-white rounded-3xl max-w-lg w-full border-4 border-red-600 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
        aria-labelledby="helpline-modal-title"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-red-600 to-red-700 p-5 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-white shadow-inner shrink-0">
              <PhoneCall className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-black text-amber-300 block">
                {isHi ? 'गृह मंत्रालय (MHA) भारत सरकार' : isHg ? 'MHA Govt of India Emergency' : 'MHA Govt of India Emergency'}
              </span>
              <h2 id="helpline-modal-title" className="font-serif font-black text-xl leading-tight">
                {isHi ? 'राष्ट्रीय साइबर वित्तीय हेल्पलाइन 1930' : isHg ? 'National Cyber Financial Helpline 1930' : 'National Cyber Fraud Helpline 1930'}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Main Dialing Box */}
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
            <div>
              <p className="text-xs font-bold text-red-900">
                {isHi ? 'आपातकालीन टोल-फ्री नंबर (24x7)' : isHg ? 'Emergency Toll-Free Number (24x7)' : 'Emergency Toll-Free Number (24x7)'}
              </p>
              <p className="text-3xl sm:text-4xl font-black text-red-600 tracking-wider">
                1930
              </p>
              <p className="text-[11px] text-slate-600 font-semibold mt-0.5">
                {isHi ? 'किसी भी फोन, मोबाइल या लैंडलाइन से कॉल करें' : isHg ? 'Kisi bhi phone ya mobile se direct call karein' : 'Dial from any mobile or landline across India'}
              </p>
            </div>

            <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={handleCall}
                className="flex-1 sm:flex-initial px-4 py-2.5 bg-red-600 text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 hover:bg-red-700 shadow-[0_3px_0_#991b1b] active:translate-y-0.5 transition-all"
              >
                <PhoneCall className="w-4 h-4" />
                <span>{isHi ? 'तुरंत कॉल करें' : isHg ? 'Call 1930' : 'Call 1930'}</span>
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-2 bg-white text-slate-800 border-2 border-slate-300 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-slate-100 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700 font-black">{isHi ? 'कॉपी हो गया' : 'Copied!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-600" />
                    <span>{isHi ? 'नंबर कॉपी करें' : 'Copy Number'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Critical Golden Hour Alert */}
          <div className="bg-amber-50 border border-amber-300 rounded-xl p-3.5 flex items-start gap-3 text-xs text-amber-950">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-black text-amber-900 mb-0.5">
                {isHi ? 'गोल्डन ऑवर (Golden Hour) नियम' : isHg ? 'Golden Hour Rule (Within 2-3 Hours)' : 'The "Golden Hour" Rule (First 2-3 Hours)'}
              </p>
              <p className="leading-relaxed text-slate-700">
                {isHi
                  ? 'धोखाधड़ी होते ही पहले 2 से 3 घंटे के भीतर 1930 पर कॉल करने से पुलिस और बैंक नोडल अफसर ठग के खाते में पैसे को तुरंत फ्रीज (Freeze) कर सकते हैं।'
                  : isHg
                  ? 'Fraud hote hi pehle 2 se 3 ghante ke andar 1930 dial karein. Bank aur police thag ke account me money turant freeze karwa sakti hai.'
                  : 'Reporting within the first 2-3 hours allows the Citizen Financial Cyber Fraud Reporting System to freeze the money in the scammer’s account before withdrawal.'}
              </p>
            </div>
          </div>

          {/* Quick Steps */}
          <div className="space-y-2">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <Landmark className="w-4 h-4 text-blue-700" />
              <span>{isHi ? '1930 पर कॉल करते समय यह विवरण तैयार रखें:' : isHg ? 'Call karte waqt yeh details ready rakhein:' : 'Have these details ready when calling:'}</span>
            </h4>
            <ul className="text-xs text-slate-700 space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                <span>{isHi ? 'बैंक खाता संख्या और ट्रांजेक्शन UTR / Ref नंबर' : isHg ? 'Bank account number aur Transaction UTR / Ref number' : 'Bank account number & transaction UTR / Reference ID'}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                <span>{isHi ? 'कटौती का समय और तारीख (SMS से देखकर)' : isHg ? 'Deduction time aur date (SMS se dekhkar)' : 'Exact time and date of unauthorized deduction'}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                <span>{isHi ? 'ठग का मोबाइल नंबर या UPI ID' : isHg ? 'Scammer ka mobile number ya UPI ID' : 'Suspect’s mobile number, link, or UPI handle'}</span>
              </li>
            </ul>
          </div>

          {/* Online Portal Alternative */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
            <div className="text-slate-600">
              <span className="font-semibold block">{isHi ? 'ऑनलाइन शिकायत दर्ज करें:' : isHg ? 'Online complaint portal:' : 'Official National Portal:'}</span>
              <span className="font-mono text-[11px] text-blue-800 font-bold">cybercrime.gov.in</span>
            </div>
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl font-bold text-slate-800 flex items-center gap-1.5 transition-colors"
            >
              <span>{isHi ? 'वेबसाइट खोलें' : isHg ? 'Open Website' : 'Open Portal'}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
