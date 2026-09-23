import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Volume2, VolumeX, RotateCcw, Copy, Check, Sparkles, ShieldAlert, ArrowRight, BookOpen, AlertCircle } from 'lucide-react';
import { Language, ChatMessage } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface AskMitraChatProps {
  language: Language;
  initialQuery?: string;
  onNavigateToTerms?: () => void;
  onClearInitialQuery?: () => void;
}

export const AskMitraChat: React.FC<AskMitraChatProps> = ({
  language,
  initialQuery = '',
  onNavigateToTerms,
  onClearInitialQuery
}) => {
  const t = TRANSLATIONS[language].mitra;

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    return [
      {
        id: 'msg-init',
        sender: 'mitra',
        text: t.initialGreeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: t.quickPrompts.slice(0, 3)
      }
    ];
  });

  const [inputValue, setInputValue] = useState(initialQuery);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeVoiceError, setActiveVoiceError] = useState<string | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const speechRecognitionRef = useRef<any>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle incoming initialQuery
  useEffect(() => {
    if (initialQuery && initialQuery.trim()) {
      setInputValue(initialQuery);
      handleSendMessage(initialQuery);
      onClearInitialQuery?.();
    }
  }, [initialQuery]);

  // Reset initial greeting if language changes
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'msg-init') {
        return [
          {
            id: 'msg-init',
            sender: 'mitra',
            text: t.initialGreeting,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            suggestedFollowUps: t.quickPrompts.slice(0, 3)
          }
        ];
      }
      return prev;
    });
  }, [language]);

  // Speech Recognition Setup
  const toggleVoiceInput = () => {
    setActiveVoiceError(null);

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setActiveVoiceError(
        language === 'hi'
          ? 'आपके ब्राउज़र में आवाज़ पहचान (Mic) समर्थित नहीं है। कृपया टाइप करें।'
          : 'Speech recognition is not supported in this browser. Please type your query.'
      );
      return;
    }

    if (isListening) {
      speechRecognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'en' ? 'en-IN' : 'hi-IN';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputValue(transcript);
        setIsListening(false);
        // Automatically ask
        handleSendMessage(transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        setActiveVoiceError(
          language === 'hi'
            ? 'माइक से आवाज़ नहीं सुनी जा सकी। कृपया दोबारा कोशिश करें या टाइप करें।'
            : 'Could not capture speech. Please try again or type.'
        );
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      speechRecognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error(err);
      setIsListening(false);
    }
  };

  // Text-to-Speech (TTS)
  const handleSpeak = (text: string, msgId: string) => {
    if (!('speechSynthesis' in window)) return;

    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown symbols for cleaner speech
    const cleanText = text
      .replace(/[#*_`\[\]]/g, '')
      .replace(/\(https?:\/\/[^\)]+\)/g, '')
      .replace(/\[SUGGESTIONS:.*?\]/gis, '')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === 'en' ? 'en-IN' : 'hi-IN';
    utterance.rate = 0.95;

    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);

    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  };

  // Copy to clipboard
  const handleCopy = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Send message to Gemini-backed Express backend
  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? inputValue).trim();
    if (!query || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setActiveVoiceError(null);

    try {
      const response = await fetch('/api/mitra/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: messages.slice(-6).map((m) => ({ sender: m.sender, text: m.text })),
          language,
          context: 'Banking literacy, Indian banking terminology, RBI guidelines, and fraud prevention.'
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      const botMessage: ChatMessage = {
        id: `mitra-${Date.now()}`,
        sender: 'mitra',
        text: data.reply || 'Apologies, I could not process that request.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: data.suggestedFollowUps || [],
        isFallback: data.isFallback
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorMessage: ChatMessage = {
        id: `error-${Date.now()}`,
        sender: 'mitra',
        text:
          language === 'hi'
            ? 'माफ़ कीजिए, उत्तर प्राप्त करने में समस्या आई। लेकिन ध्यान रहे: कभी भी किसी के साथ अपना OTP, UPI PIN या बैंक पासवर्ड साझा न करें। आपातकालीन सहायता के लिए 1930 पर कॉल करें।'
            : 'Sorry, I encountered an issue connecting to the AI agent. Always remember: Never share your OTP, UPI PIN, or passwords. For immediate cyber fraud assistance, dial 1930.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: t.quickPrompts.slice(0, 3)
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setSpeakingMsgId(null);
    setMessages([
      {
        id: `msg-reset-${Date.now()}`,
        sender: 'mitra',
        text: t.initialGreeting,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedFollowUps: t.quickPrompts.slice(0, 3)
      }
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Helper to format bot markdown text simply with paragraphs and lists
  const renderFormattedText = (raw: string) => {
    const lines = raw.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();
      if (!trimmed) {
        return <div key={idx} className="h-2" />;
      }

      // Headers
      if (trimmed.startsWith('### ')) {
        return (
          <h4 key={idx} className="font-serif font-black text-slate-900 text-sm sm:text-base mt-2 mb-1">
            {trimmed.replace('### ', '')}
          </h4>
        );
      }
      if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
        return (
          <h3 key={idx} className="font-serif font-black text-[#16324F] text-base sm:text-lg mt-3 mb-1.5 pb-1 border-b border-slate-200">
            {trimmed.replace(/^#+\s*/, '')}
          </h3>
        );
      }

      // Bullet points
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        return (
          <li key={idx} className="ml-4 list-disc text-xs sm:text-sm text-slate-800 leading-relaxed my-0.5">
            <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.substring(2)) }} />
          </li>
        );
      }

      // Numbered lists
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
        return (
          <div key={idx} className="flex items-start gap-2 my-1 text-xs sm:text-sm text-slate-800">
            <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-900 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
              {numMatch[1]}
            </span>
            <div className="flex-1" dangerouslySetInnerHTML={{ __html: formatInline(numMatch[2]) }} />
          </div>
        );
      }

      // Caution / Warning callout
      if (trimmed.toLowerCase().includes('never share') || trimmed.toLowerCase().includes('कभी साझा न करें') || trimmed.toLowerCase().includes('fraud') || trimmed.toLowerCase().includes('धोखाधड़ी')) {
        return (
          <div key={idx} className="my-2 p-2.5 rounded-xl bg-amber-50 border-l-4 border-amber-600 text-xs sm:text-sm text-amber-900 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }} />
          </div>
        );
      }

      // Standard paragraph
      return (
        <p key={idx} className="text-xs sm:text-sm text-slate-800 leading-relaxed my-1" dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }} />
      );
    });
  };

  const formatInline = (str: string) => {
    return str
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
      .replace(/`([^`]+)`/g, '<code class="bg-slate-100 px-1 py-0.5 rounded text-purple-800 text-[11px] font-mono">$1</code>');
  };

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-4">
      {/* Top Header Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border-3 border-[#16324F] shadow-chunky flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-700 text-white flex items-center justify-center text-2xl font-black shadow-md shrink-0">
            🗣️
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif font-black text-xl sm:text-2xl text-[#16324F]">{t.heading}</h2>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                {t.badge}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5 max-w-xl">{t.subheading}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          {onNavigateToTerms && (
            <button
              onClick={onNavigateToTerms}
              className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
              <span>{language === 'hi' ? 'शब्दकोश देखें' : 'Dictionary'}</span>
            </button>
          )}

          <button
            onClick={handleResetChat}
            className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-600 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95"
            title="Reset conversation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{t.clearBtn}</span>
          </button>
        </div>
      </div>

      {/* Safety Alert Reminder */}
      <div className="bg-[#FEF3C7] border-2 border-amber-500 rounded-xl px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-amber-900 shadow-xs">
        <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
        <span>{t.disclaimer}</span>
      </div>

      {/* Main Chat Container */}
      <div className="bg-white rounded-2xl border-3 border-[#16324F] shadow-chunky flex flex-col h-[540px] sm:h-[580px] overflow-hidden">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 bg-slate-50/50">
          {messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const isSpeaking = speakingMsgId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-9 h-9 rounded-full bg-purple-700 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm mt-1">
                    M
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[80%] rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm shadow-sm transition-all ${
                    isUser
                      ? 'bg-[#16324F] text-white rounded-tr-none'
                      : 'bg-white text-slate-800 border-2 border-slate-200 rounded-tl-none'
                  }`}
                >
                  {/* Tag on bot bubble */}
                  {!isUser && (
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5 mb-2">
                      <span className="text-[10px] font-black uppercase tracking-wider text-purple-700 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-purple-600" />
                        NIVARA Mitra AI
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleSpeak(msg.text, msg.id)}
                          className={`p-1 rounded-md text-[11px] transition-all flex items-center gap-1 ${
                            isSpeaking
                              ? 'bg-purple-100 text-purple-700 font-bold'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
                          }`}
                          title={isSpeaking ? t.audioStop : t.audioPlay}
                        >
                          {isSpeaking ? (
                            <>
                              <VolumeX className="w-3.5 h-3.5 animate-pulse text-purple-600" />
                              <span className="text-[10px] text-purple-600 font-bold">{t.audioStop}</span>
                            </>
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <button
                          onClick={() => handleCopy(msg.text, msg.id)}
                          className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all"
                          title="Copy text"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Body Text */}
                  <div className={isUser ? 'text-white' : 'text-slate-800'}>
                    {isUser ? (
                      <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                    ) : (
                      renderFormattedText(msg.text)
                    )}
                  </div>

                  {/* Follow-up suggestions */}
                  {!isUser && msg.suggestedFollowUps && msg.suggestedFollowUps.length > 0 && (
                    <div className="mt-3.5 pt-2.5 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-slate-500 mb-1.5 flex items-center gap-1">
                        <ArrowRight className="w-3 h-3 text-purple-600" />
                        {language === 'hi' ? 'अगला सवाल पूछें:' : 'Suggested follow-ups:'}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedFollowUps.map((sug, i) => (
                          <button
                            key={i}
                            onClick={() => handleSendMessage(sug)}
                            className="text-left text-[11px] bg-purple-50 hover:bg-purple-100 text-purple-900 px-2.5 py-1 rounded-lg border border-purple-200 transition-all font-medium active:scale-95"
                          >
                            {sug}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Timestamp */}
                  <div
                    className={`text-[9px] mt-2 text-right ${
                      isUser ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Loading Indicator */}
          {isLoading && (
            <div className="flex items-start gap-2.5 justify-start">
              <div className="w-9 h-9 rounded-full bg-purple-700 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-sm mt-1 animate-pulse">
                M
              </div>
              <div className="bg-white rounded-2xl p-4 border-2 border-slate-200 text-xs shadow-sm flex items-center gap-3 text-slate-500">
                <div className="flex space-x-1.5">
                  <div className="w-2.5 h-2.5 bg-purple-600 rounded-full animate-bounce"></div>
                  <div className="w-2.5 h-2.5 bg-purple-600 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-2.5 h-2.5 bg-purple-600 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <span className="font-semibold text-slate-600">
                  {language === 'hi'
                    ? 'मित्र AI उत्तर तैयार कर रहा है...'
                    : language === 'hg'
                    ? 'Mitra AI jawab soch raha hai...'
                    : 'Mitra AI is formulating context-aware banking advice...'}
                </span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Quick Suggestion Chips (bottom of chat) */}
        <div className="bg-white border-t border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto text-xs whitespace-nowrap scrollbar-thin">
          <span className="text-[11px] font-bold text-slate-500 shrink-0">
            {t.suggestedHeader}
          </span>
          {t.quickPrompts.slice(0, 4).map((prompt: string, i: number) => (
            <button
              key={i}
              onClick={() => handleSendMessage(prompt)}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-purple-100 text-slate-700 hover:text-purple-900 border border-slate-300 text-xs font-semibold transition-all shrink-0 active:scale-95"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Voice Error notice */}
        {activeVoiceError && (
          <div className="bg-red-50 text-red-700 text-xs px-4 py-1.5 border-t border-red-200 flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{activeVoiceError}</span>
          </div>
        )}

        {/* Input Bar */}
        <div className="bg-white p-3 border-t-2 border-[#16324F] flex items-end gap-2">
          {/* Voice Input Button */}
          <button
            onClick={toggleVoiceInput}
            className={`p-3 rounded-xl border-2 transition-all shrink-0 flex items-center justify-center ${
              isListening
                ? 'bg-red-500 text-white border-red-600 animate-pulse shadow-md'
                : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
            }`}
            title={isListening ? t.listening : t.voiceBtn}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-purple-700" />}
          </button>

          {/* Textarea */}
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? t.listening : t.placeholder}
              className="w-full resize-none rounded-xl border-2 border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#16324F] transition-all bg-slate-50/70"
            />
          </div>

          {/* Send Button */}
          <button
            onClick={() => handleSendMessage()}
            disabled={!inputValue.trim() || isLoading}
            className={`px-4 py-2.5 rounded-xl font-black text-xs sm:text-sm flex items-center gap-1.5 transition-all shrink-0 shadow-chunky active:translate-y-0.5 ${
              !inputValue.trim() || isLoading
                ? 'bg-slate-200 text-slate-400 border-2 border-slate-300 cursor-not-allowed shadow-none'
                : 'bg-[#16324F] text-amber-300 border-2 border-[#16324F] hover:bg-slate-800'
            }`}
          >
            <span>{t.sendBtn}</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
