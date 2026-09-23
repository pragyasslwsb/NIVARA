import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, Sparkles, Bot, Send, PhoneCall } from 'lucide-react';
import { Language } from '../types';
import { CyberHelplineModal } from './CyberHelplineModal';

interface ScamShieldProps {
  language: Language;
  onAskMitra: (query: string) => void;
}

export const ScamShield: React.FC<ScamShieldProps> = ({ language, onAskMitra }) => {
  const [sender, setSender] = useState('');
  const [message, setMessage] = useState('');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [riskLevel, setRiskLevel] = useState<'safe' | 'caution' | 'danger' | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [helplineModalOpen, setHelplineModalOpen] = useState(false);

  const sampleMessages = [
    {
      title: language === 'hi' ? 'फ़र्ज़ी बिजली / बैंक ब्लॉक SMS' : 'Fake Bank Blocked SMS',
      sender: '+91 98765 43210',
      text: 'Dear customer, your SBI account is blocked today due to pending PAN KYC. Click http://sbi-kyc-update.apk to unblock within 2 hours or your electricity will be disconnected.'
    },
    {
      title: language === 'hi' ? 'असली बैंक लेनदेन अलर्ट' : 'Legitimate Bank Alert',
      sender: 'VM-HDFCBK',
      text: 'Rs 1,500.00 debited from A/c XX1234 on 19-SEP-26 via UPI Ref 623910. If not done by you, forward this SMS to 9223008333 or call 18002583838.'
    },
    {
      title: language === 'hi' ? 'फ़र्ज़ी लॉटरी / कैशबैक लिंक' : 'Fake Lottery / Prize SMS',
      sender: 'NOTICE',
      text: 'Congratulations! You won Rs 25,000 cash reward from PhonePe. Enter your UPI PIN at link http://phonepe-reward.xyz/claim to receive money immediately.'
    }
  ];

  const handleAnalyze = async () => {
    if (!message.trim()) return;
    setIsChecking(true);
    setAnalysis(null);

    // Rule-based heuristic first
    const isDanger =
      /(otp|upi pin|cvv|blocked|immediately|lottery|apk|\.apk|urgent|disconnect|\.xyz|\.top)/i.test(
        message
      ) || /^[6-9]\d{9}$/.test(sender.replace(/\D/g, ''));

    try {
      const res = await fetch('/api/shield/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender,
          message,
          language
        })
      });

      const data = await res.json();
      setAnalysis(data.analysis || 'Analysis completed.');
      setRiskLevel(isDanger ? 'danger' : 'safe');
    } catch {
      setRiskLevel(isDanger ? 'danger' : 'caution');
      setAnalysis(
        language === 'hi'
          ? 'इस संदेश में संदिग्ध तत्व हैं। बैंक कभी भी अनौपचारिक लिंक या एपीके डाउनलोड करने को नहीं कहते।'
          : 'High risk detected. Legitimate banks never send .apk links or threaten sudden account suspension.'
      );
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-5">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border-3 border-[#16324F] shadow-chunky flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white flex items-center justify-center text-2xl font-black shadow-md shrink-0">
            🛡️
          </div>
          <div>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[#16324F]">
              {language === 'hi' ? 'संदेश जाँचें (NIVARA Scam Shield)' : 'Check a Message (Scam Shield)'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {language === 'hi'
                ? 'क्या आपको कोई संदिग्ध बैंक SMS, कॉल या WhatsApp मैसेज मिला है? यहाँ जाँचें।'
                : 'Received a suspicious bank SMS or alert? Paste it below to evaluate cyber fraud risks.'}
            </p>
          </div>
        </div>
      </div>

      {/* Main Analyzer Card */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-3 border-[#16324F] shadow-chunky flex flex-col gap-4">
        {/* Sample chips */}
        <div className="space-y-1.5">
          <span className="text-xs font-bold text-slate-500">
            {language === 'hi' ? 'नमूना मैसेज चुनकर देखें:' : 'Or test with a sample message:'}
          </span>
          <div className="flex flex-wrap gap-2">
            {sampleMessages.map((sample, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSender(sample.sender);
                  setMessage(sample.text);
                }}
                className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-all text-left"
              >
                {sample.title}
              </button>
            ))}
          </div>
        </div>

        {/* Sender Input */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {language === 'hi' ? 'भेजने वाले का नाम / नंबर (Sender Header):' : 'Sender Header or Phone Number:'}
          </label>
          <input
            type="text"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            placeholder={language === 'hi' ? 'उदा. +91 9876543210 या VM-HDFCBK' : 'e.g., +91 9876543210 or VM-HDFCBK'}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#16324F]"
          />
        </div>

        {/* Message Body */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {language === 'hi' ? 'पूरा मैसेज यहाँ पेस्ट करें:' : 'Paste message text here:'}
          </label>
          <textarea
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'मैसेज का पूरा टेक्स्ट यहाँ पेस्ट करें...'
                : 'Paste the exact SMS text here...'
            }
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#16324F]"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            onClick={handleAnalyze}
            disabled={!message.trim() || isChecking}
            className={`px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-2 shadow-chunky transition-all active:translate-y-0.5 ${
              !message.trim() || isChecking
                ? 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
                : 'bg-emerald-700 hover:bg-emerald-800 text-white border-2 border-emerald-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{isChecking ? 'विश्लेषण जारी...' : 'जाँचें (Check Message)'}</span>
          </button>

          <button
            onClick={() =>
              onAskMitra(
                `Someone sent me this message: "${message}". Is this a fraud attempt and how can I protect myself?`
              )
            }
            className="px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Bot className="w-4 h-4 text-purple-700" />
            <span>{language === 'hi' ? 'मित्र AI से राय लें' : 'Consult Mitra AI'}</span>
          </button>
        </div>

        {/* Analysis Output */}
        {analysis && (
          <div
            className={`mt-3 p-4 rounded-xl border-2 text-xs sm:text-sm leading-relaxed ${
              riskLevel === 'danger'
                ? 'bg-red-50 border-red-500 text-red-950'
                : riskLevel === 'caution'
                ? 'bg-amber-50 border-amber-500 text-amber-950'
                : 'bg-emerald-50 border-emerald-500 text-emerald-950'
            }`}
          >
            <div className="flex items-center gap-2 font-bold mb-2">
              {riskLevel === 'danger' ? (
                <>
                  <ShieldAlert className="w-5 h-5 text-red-600" />
                  <span className="text-red-700 text-base font-black">
                    {language === 'hi' ? '⚠️ उच्च जोखिम: संभावित धोखाधड़ी (Scam)' : '⚠️ High Risk: Likely Fraud'}
                  </span>
                </>
              ) : riskLevel === 'caution' ? (
                <>
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <span className="text-amber-800 text-base font-black">
                    {language === 'hi' ? 'सावधानी बरतें (Caution)' : 'Caution Required'}
                  </span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span className="text-emerald-800 text-base font-black">
                    {language === 'hi' ? '✅ सुरक्षित प्रतीत होता है (Safe Format)' : '✅ Appears Legitimate'}
                  </span>
                </>
              )}
            </div>

            <div className="whitespace-pre-wrap">{analysis}</div>

            {riskLevel === 'danger' && (
              <div className="mt-3 p-2.5 bg-red-100/80 rounded-lg text-red-900 font-bold text-xs flex items-center justify-between gap-2">
                <span>{language === 'hi' ? 'पैसे कटने पर तुरंत साइबर हेल्पलाइन 1930 पर कॉल करें।' : 'Money deducted? Call Cyber Helpline 1930 immediately.'}</span>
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
                  className="px-3 py-1.5 bg-[#C83226] text-white rounded font-black text-xs hover:bg-red-700 flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <PhoneCall className="w-3 h-3" />
                  <span>Call 1930</span>
                </button>
              </div>
            )}
          </div>
        )}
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
