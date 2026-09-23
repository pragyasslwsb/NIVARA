import React, { useState, useEffect } from 'react';
import { Search, Volume2, VolumeX, ShieldCheck, BookOpen, HelpCircle, Layers, Lightbulb, Bot, ArrowRight } from 'lucide-react';
import { Language, BankingTerm } from '../types';
import { BANKING_TERMS } from '../data/bankingTerms';
import { TRANSLATIONS } from '../data/translations';
import { speakText, stopSpeech, isSpeaking } from '../utils/speech';

interface TermsDictionaryProps {
  language: Language;
  onAskMitra?: (termText: string) => void;
}

export const TermsDictionary: React.FC<TermsDictionaryProps> = ({
  language,
  onAskMitra
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);

  const t = TRANSLATIONS[language].terms;

  useEffect(() => {
    // Stop speaking when language or category changes
    stopSpeech();
    setCurrentlySpeakingId(null);
  }, [language, selectedCategory]);

  const categories = [
    { id: 'all', label: language === 'hi' ? 'सभी शब्द (All)' : language === 'hg' ? 'Sabhi Terms' : 'All Terms', icon: Layers },
    { id: 'payments_security', label: language === 'hi' ? 'डिजिटल व UPI भुगतान' : language === 'hg' ? 'UPI & Payments' : 'Digital & UPI', icon: BookOpen },
    { id: 'loans_policy', label: language === 'hi' ? 'ऋण, ईएमआई व नीति' : language === 'hg' ? 'Loans & Policy' : 'Loans & Policy', icon: BookOpen },
    { id: 'credit_score', label: language === 'hi' ? 'सिबिल व क्रेडिट स्कोर' : language === 'hg' ? 'CIBIL & Credit' : 'CIBIL & Credit', icon: BookOpen },
    { id: 'accounts_deposits', label: language === 'hi' ? 'खाता, जमा व बीमा' : language === 'hg' ? 'Accounts & Deposits' : 'Accounts & Deposits', icon: BookOpen },
    { id: 'complaints_rights', label: language === 'hi' ? 'शिकायत व उपभोक्ता अधिकार' : language === 'hg' ? 'Complaints & Rights' : 'Rights & Ombudsman', icon: ShieldCheck }
  ];

  const filteredTerms = BANKING_TERMS.filter((term) => {
    const matchesCategory = selectedCategory === 'all' || term.category === selectedCategory;
    const termName = (term.term[language] || term.term.en).toLowerCase();
    const def = (term.definition[language] || term.definition.en).toLowerCase();
    const analogy = (term.analogy ? term.analogy[language] || term.analogy.en : '').toLowerCase();
    const query = searchTerm.toLowerCase().trim();

    const matchesSearch =
      !query ||
      termName.includes(query) ||
      def.includes(query) ||
      analogy.includes(query) ||
      term.aliases.some((a) => a.toLowerCase().includes(query));

    return matchesCategory && matchesSearch;
  });

  const handleSpeakTerm = (term: BankingTerm) => {
    if (currentlySpeakingId === term.id) {
      stopSpeech();
      setCurrentlySpeakingId(null);
      return;
    }

    const title = term.term[language] || term.term.en;
    const definition = term.definition[language] || term.definition.en;
    const analogy = term.analogy ? term.analogy[language] || term.analogy.en : '';
    const safety = term.safetyNote ? term.safetyNote[language] || term.safetyNote.en : '';

    const textToRead = `${title}. ${definition}. ${
      analogy ? `${language === 'hi' ? 'सरल उदाहरण:' : 'Simple Analogy:'} ${analogy}.` : ''
    } ${safety ? `${language === 'hi' ? 'सुरक्षा नियम:' : 'Safety Note:'} ${safety}` : ''}`;

    setCurrentlySpeakingId(term.id);
    speakText(
      textToRead,
      language,
      () => setCurrentlySpeakingId(term.id),
      () => setCurrentlySpeakingId(null)
    );
  };

  return (
    <div id="terms-dictionary-view" className="max-w-5xl mx-auto w-full flex flex-col gap-5">
      {/* Glossary Header */}
      <div className="bg-white p-5 rounded-2xl border-3 border-[#16324F] shadow-chunky flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#16324F] text-amber-300 flex items-center justify-center text-2xl font-black shadow-md shrink-0">
            📖
          </div>
          <div>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[#16324F]">
              {language === 'hi' ? 'बैंकिंग शब्दावली व सरल उदाहरण' : language === 'hg' ? 'Banking Glossary with Simple Analogies' : 'Banking Terms & Everyday Analogies'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 font-medium">
              {language === 'hi'
                ? 'जटिल वित्तीय शब्दों को आसान दैनिक उदाहरणों के साथ समझें — बिना किसी तकनीकी उलझन के।'
                : language === 'hg'
                ? 'Complex banking terms ko simple real-life analogies se samjhein.'
                : 'Understand complex financial terms through simple everyday analogies.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-300 shrink-0">
          <BookOpen className="w-4 h-4 text-[#16324F]" />
          <span>{filteredTerms.length} {language === 'hi' ? 'शब्द उपलब्ध' : 'Terms available'}</span>
        </div>
      </div>

      {/* Search Bar & Subheading Filter Tabs */}
      <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            id="terms-search-input"
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'शब्द खोजें (जैसे: Repo Rate, UPI PIN, CIBIL, Foreclosure, Ombudsman...)'
                : language === 'hg'
                ? 'Search banking term (e.g. Repo Rate, UPI PIN, CIBIL, Foreclosure...)'
                : 'Search terms (e.g. Repo Rate, UPI PIN, CIBIL, Foreclosure, Ombudsman...)'
            }
            className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm text-slate-800 focus:outline-none focus:border-[#16324F] bg-slate-50/70"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-700 bg-slate-200 rounded-full w-5 h-5 flex items-center justify-center font-bold"
            >
              ✕
            </button>
          )}
        </div>

        {/* Subheadings / Categories */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin text-xs">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`terms-cat-${cat.id}`}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#16324F] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                }`}
              >
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Terms Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTerms.length === 0 ? (
          <div className="col-span-full bg-white p-8 rounded-2xl border-2 border-slate-200 text-center text-slate-500">
            <HelpCircle className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="font-bold text-sm">
              {language === 'hi'
                ? `"${searchTerm}" से संबंधित कोई शब्द नहीं मिला।`
                : `No terms match "${searchTerm}".`}
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {language === 'hi' ? 'कृपया स्पेलिंग जांचें या कोई अन्य शब्द खोजें।' : 'Please check spelling or try another keyword.'}
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('all');
              }}
              className="mt-3 px-4 py-1.5 bg-[#16324F] text-white rounded-xl text-xs font-bold hover:bg-slate-800"
            >
              {language === 'hi' ? 'सभी शब्द देखें' : 'View All Terms'}
            </button>
          </div>
        ) : (
          filteredTerms.map((term) => {
            const title = term.term[language] || term.term.en;
            const definition = term.definition[language] || term.definition.en;
            const analogy = term.analogy ? term.analogy[language] || term.analogy.en : null;
            const safety = term.safetyNote ? term.safetyNote[language] || term.safetyNote.en : null;
            const isSpeakingThis = currentlySpeakingId === term.id;

            return (
              <div
                key={term.id}
                id={`term-card-${term.id}`}
                className={`bg-white p-4 sm:p-5 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 text-left shadow-xs ${
                  isSpeakingThis ? 'border-amber-400 ring-2 ring-amber-200 bg-amber-50/20' : 'border-slate-300 hover:border-[#16324F]'
                }`}
              >
                <div>
                  {/* Title Bar with Speaker */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-serif font-black text-base sm:text-lg text-[#16324F] leading-tight">
                        {title}
                      </h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 inline-block mt-1">
                        {term.category.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Speaker Button for term */}
                    <button
                      id={`term-speak-btn-${term.id}`}
                      onClick={() => handleSpeakTerm(term)}
                      className={`p-2 rounded-xl border transition-all shrink-0 flex items-center gap-1 text-xs font-bold ${
                        isSpeakingThis
                          ? 'bg-amber-300 text-[#16324F] border-amber-400 animate-pulse'
                          : 'bg-slate-50 hover:bg-amber-50 text-slate-700 border-slate-200'
                      }`}
                      title={isSpeakingThis ? 'Stop audio' : 'Listen to this term & analogy'}
                      aria-label={isSpeakingThis ? 'Stop audio' : 'Listen to this term & analogy'}
                    >
                      {isSpeakingThis ? (
                        <>
                          <VolumeX className="w-3.5 h-3.5 text-red-700" />
                          <span className="text-[10px] font-black text-red-800">
                            {language === 'hi' ? 'रोकें' : 'Stop'}
                          </span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3.5 h-3.5 text-indigo-700" />
                          <span className="text-[10px] font-bold text-slate-600 hidden sm:inline">
                            {language === 'hi' ? 'सुनें' : 'Listen'}
                          </span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Definition */}
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-medium">
                    {definition}
                  </p>

                  {/* Simple Analogy (सरल उदाहरण) */}
                  {analogy && (
                    <div className="mt-3 p-3 rounded-xl bg-amber-50/90 border border-amber-200 text-xs text-amber-950 leading-relaxed">
                      <div className="flex items-center gap-1.5 font-black text-amber-800 mb-1">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                        <span>{language === 'hi' ? 'सरल दैनिक उदाहरण (Simple Analogy):' : language === 'hg' ? 'Simple Analogy (Dainik Udaharan):' : 'Everyday Analogy:'}</span>
                      </div>
                      <p className="font-medium text-amber-900">{analogy}</p>
                    </div>
                  )}

                  {/* Safety Note / Golden Rule */}
                  {safety && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-emerald-50/90 border border-emerald-200 text-[11px] sm:text-xs text-emerald-900 flex items-start gap-1.5 leading-relaxed font-medium">
                      <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{safety}</span>
                    </div>
                  )}
                </div>

                {/* Footer Action: Ask Mitra AI */}
                {onAskMitra && (
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onAskMitra(
                          language === 'hi'
                            ? `कृपया मुझे "${title}" के बारे में विस्तार से, इसके व्यावहारिक नियम और सुरक्षा टिप्स समझाएं।`
                            : language === 'hg'
                            ? `Please explain "${title}" in detail with real-world examples and rules.`
                            : `Could you explain "${title}" in detail with practical real-world examples and safety tips?`
                        )
                      }
                      className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-all active:scale-95"
                    >
                      <Bot className="w-3.5 h-3.5 text-purple-600" />
                      <span>
                        {language === 'hi'
                          ? 'मित्र AI से पूछें'
                          : language === 'hg'
                          ? 'Mitra AI se poochein'
                          : 'Ask Mitra AI'}
                      </span>
                      <ArrowRight className="w-3 h-3 text-purple-600 opacity-60" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
