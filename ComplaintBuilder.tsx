import React, { useState } from 'react';
import { Scale, Copy, Check, Bot, AlertCircle } from 'lucide-react';
import { Language } from '../types';

interface ComplaintBuilderProps {
  language: Language;
  onAskMitra: (query: string) => void;
}

export const ComplaintBuilder: React.FC<ComplaintBuilderProps> = ({
  language,
  onAskMitra
}) => {
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [complaintType, setComplaintType] = useState('unauthorized_debit');
  const [amount, setAmount] = useState('');
  const [incidentDate, setIncidentDate] = useState('');
  const [description, setDescription] = useState('');
  const [generatedLetter, setGeneratedLetter] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const letter = `To,
The Banking Ombudsman,
Reserve Bank of India (RBI)
Online Portal: cms.rbi.org.in / Helpline: 14448

Subject: Formal Complaint against ${bankName || '[Bank Name]'} under RBI Integrated Ombudsman Scheme

Respected Sir/Madam,

I am an account holder maintaining Account No: ${accountNumber || '[Account Number]'} with ${bankName || '[Bank Name]'}.

I am submitting this grievance regarding: ${complaintType.replace(/_/g, ' ').toUpperCase()}.
Details of the dispute:
- Incident Date: ${incidentDate || '[Date]'}
- Disputed Amount: Rs. ${amount || '0.00'}
- Brief Description: ${description || 'Unauthorized deduction occurred without my consent.'}

Prior Grievance with Bank:
I have previously lodged a complaint with the branch/customer care of ${bankName || '[Bank Name]'}. However, more than 30 days have elapsed and the bank has failed to satisfactorily resolve my complaint / has rejected my claim without valid ground under RBI's Charter of Customer Rights.

I request the Hon'ble Ombudsman to kindly intervene, investigate the audit logs, and direct the bank to restore the disputed amount along with appropriate interest/compensation.

Yours faithfully,
Account Holder
Date: ${new Date().toLocaleDateString()}
Contact / Registered Mobile: [Your Phone]`;

    setGeneratedLetter(letter);
  };

  const handleCopy = () => {
    if (!generatedLetter) return;
    navigator.clipboard.writeText(generatedLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-5">
      <div className="bg-white p-5 rounded-2xl border-3 border-[#16324F] shadow-chunky flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-700 text-white flex items-center justify-center text-2xl font-black shadow-md shrink-0">
            ⚖️
          </div>
          <div>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[#16324F]">
              {language === 'hi' ? 'शिकायत पत्र (RBI Complaint Builder)' : 'File an RBI Complaint'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              {language === 'hi'
                ? 'यदि बैंक 30 दिनों में सुनवाई न करे, तो RBI लोकपाल को भेजने हेतु पत्र तैयार करें।'
                : 'Build an official complaint letter for the RBI Integrated Ombudsman (free service).'}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-2xl border-3 border-[#16324F] shadow-chunky flex flex-col gap-4">
        <div className="bg-amber-50 p-3 rounded-xl border border-amber-300 text-xs text-amber-900 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
          <span>
            {language === 'hi'
              ? 'नियम: RBI लोकपाल में जाने से पहले अपने बैंक में लिखित शिकायत दर्ज करना और 30 दिन का इंतज़ार करना अनिवार्य है।'
              : 'Rule: You must first complain to your bank branch or nodal officer and wait 30 days before escalating to the RBI Ombudsman.'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'hi' ? 'बैंक का नाम:' : 'Bank Name:'}
            </label>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="e.g. State Bank of India, HDFC"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'hi' ? 'खाता संख्या (अंतिम 4 अंक):' : 'Account Number (last 4 digits):'}
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="e.g. XX4321"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'hi' ? 'विवादित राशि (₹):' : 'Disputed Amount (INR):'}
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 15000"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {language === 'hi' ? 'घटना की तारीख:' : 'Date of Incident:'}
            </label>
            <input
              type="date"
              value={incidentDate}
              onChange={(e) => setIncidentDate(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">
            {language === 'hi' ? 'समस्या का संक्षिप्त विवरण:' : 'Brief description of what went wrong:'}
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'उदा. एटीएम से पैसे नहीं निकले लेकिन खाते से कट गए, या अनधिकृत UPI ट्रांजेक्शन...'
                : 'e.g. Cash not dispensed at ATM but debited from account...'
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-2">
          <button
            onClick={handleGenerate}
            className="px-5 py-2.5 bg-red-700 hover:bg-red-800 text-white rounded-xl font-black text-xs sm:text-sm shadow-chunky transition-all"
          >
            {language === 'hi' ? 'शिकायत पत्र तैयार करें' : 'Generate Complaint Letter'}
          </button>

          <button
            onClick={() =>
              onAskMitra(
                `How do I file a complaint with the RBI Ombudsman for a bank issue involving ${bankName || 'my bank'}?`
              )
            }
            className="px-4 py-2 bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-300 rounded-xl text-xs font-bold flex items-center gap-1.5"
          >
            <Bot className="w-4 h-4 text-purple-700" />
            <span>{language === 'hi' ? 'मित्र AI से प्रक्रिया पूछें' : 'Ask Mitra for rules'}</span>
          </button>
        </div>

        {generatedLetter && (
          <div className="mt-3 p-4 bg-slate-50 border-2 border-slate-300 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black text-slate-800">
                {language === 'hi' ? 'तैयार शिकायत पत्र (Draft):' : 'Generated Formal Letter:'}
              </span>
              <button
                onClick={handleCopy}
                className="px-3 py-1 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg text-xs font-bold flex items-center gap-1.5 text-slate-700"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Letter'}</span>
              </button>
            </div>
            <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed overflow-x-auto bg-white p-3 rounded-lg border border-slate-200">
              {generatedLetter}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
