import React, { useState } from 'react';
import { Shield, Lock, Mail, User, Eye, EyeOff, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Language, AuthUser } from '../types';
import { TRANSLATIONS } from '../data/translations';

interface AuthViewProps {
  language: Language;
  onAuthSuccess: (user: AuthUser, token?: string) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ language, onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(() => {
    return localStorage.getItem('nivara_last_email') || '';
  });
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Field-level and general inline errors
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    general?: string;
  }>({});

  const t = TRANSLATIONS[language];
  const authT = t.auth;

  const validateForm = (): boolean => {
    const newErrors: { name?: string; email?: string; password?: string; general?: string } = {};

    if (mode === 'signup') {
      if (!name.trim() || name.trim().length < 2) {
        newErrors.name = authT.errors.nameRequired;
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      newErrors.email = authT.errors.emailInvalid;
    }

    if (!password || password.length < 6) {
      newErrors.password = authT.errors.passwordLength;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const endpoint = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload = mode === 'signup' ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.error === 'INVALID_CREDENTIALS') {
          setErrors({ general: authT.errors.invalidCredentials });
        } else if (data.error === 'USER_EXISTS') {
          setErrors({ email: authT.errors.emailExists });
        } else if (data.error === 'INVALID_NAME') {
          setErrors({ name: authT.errors.nameRequired });
        } else if (data.error === 'INVALID_EMAIL') {
          setErrors({ email: authT.errors.emailInvalid });
        } else if (data.error === 'INVALID_PASSWORD') {
          setErrors({ password: authT.errors.passwordLength });
        } else {
          setErrors({ general: data.message || authT.errors.invalidCredentials });
        }
        setIsLoading(false);
        return;
      }

      if (data.success && data.user) {
        localStorage.setItem('nivara_last_email', (data.user.email || email.trim()).toLowerCase());
        if (data.token) {
          localStorage.setItem('nivara_auth_token', data.token);
        }
        onAuthSuccess(data.user, data.token);
      } else {
        setErrors({ general: authT.errors.networkError });
      }
    } catch (err) {
      console.error('Auth request failed:', err);
      setErrors({ general: authT.errors.networkError });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchMode = (newMode: 'login' | 'signup') => {
    setMode(newMode);
    setErrors({});
  };

  return (
    <div id="nivara-auth-container" className="flex-1 flex flex-col items-center justify-center py-6 px-4 sm:px-6">
      <div className="w-full max-w-md">
        {/* Brand Card Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#16324F] text-amber-300 shadow-md mb-3">
            <svg className="w-8 h-8" viewBox="0 0 48 48" fill="none">
              <rect x="6" y="8" width="36" height="32" rx="4" fill="#0E3D6E" stroke="#FDE68A" strokeWidth="2.5"></rect>
              <circle cx="24" cy="27" r="9" fill="#D97706" stroke="#FEF3C7" strokeWidth="2"></circle>
              <path d="M20 27L23.5 30.5L28 24" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
          </div>
          <h1 className="font-serif font-black text-3xl text-[#16324F] tracking-wide">
            {t.brand}
          </h1>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-0.5">
            {t.tagline}
          </p>
        </div>

        {/* Auth Main Card */}
        <div className="bg-white rounded-3xl border-2 border-slate-300 shadow-xl p-6 sm:p-8">
          {/* Toggle Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl mb-6 border border-slate-200">
            <button
              id="auth-tab-login"
              type="button"
              onClick={() => handleSwitchMode('login')}
              className={`py-2 text-xs font-bold rounded-xl transition-all ${
                mode === 'login'
                  ? 'bg-[#16324F] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {authT.loginButton}
            </button>
            <button
              id="auth-tab-signup"
              type="button"
              onClick={() => handleSwitchMode('signup')}
              className={`py-2 text-xs font-bold rounded-xl transition-all ${
                mode === 'signup'
                  ? 'bg-[#16324F] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {authT.signupButton}
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-black text-[#16324F]">
              {mode === 'login' ? authT.loginTitle : authT.signupTitle}
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              {mode === 'login' ? authT.loginSubtitle : authT.signupSubtitle}
            </p>
          </div>

          {/* General Error Banner */}
          {errors.general && (
            <div id="auth-error-banner" className="mb-5 p-3.5 rounded-2xl bg-red-50 border-2 border-red-300 flex items-start gap-2.5 text-red-800 text-xs font-semibold animate-shake">
              <AlertCircle className="w-4 h-4 text-[#C83226] shrink-0 mt-0.5" />
              <span>{errors.general}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {/* Full Name Field (Signup only) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-black text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#16324F]" />
                  {authT.fullName}
                </label>
                <div className="relative">
                  <input
                    id="signup-name-input"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder={authT.fullNamePlaceholder}
                    className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none transition-colors ${
                      errors.name
                        ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                        : 'border-slate-300 bg-white focus:border-[#16324F]'
                    }`}
                  />
                </div>
                {errors.name && (
                  <p id="auth-error-name" className="text-red-600 text-[11px] font-bold mt-1.5 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    {errors.name}
                  </p>
                )}
              </div>
            )}

            {/* Email Field */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#16324F]" />
                {authT.email}
              </label>
              <div className="relative">
                <input
                  id="auth-email-input"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                  }}
                  placeholder={authT.emailPlaceholder}
                  autoComplete="email"
                  className={`w-full px-3.5 py-2.5 rounded-xl border-2 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none transition-colors ${
                    errors.email
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                      : 'border-slate-300 bg-white focus:border-[#16324F]'
                  }`}
                />
              </div>
              {errors.email && (
                <p id="auth-error-email" className="text-red-600 text-[11px] font-bold mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-xs font-black text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#16324F]" />
                {authT.password}
              </label>
              <div className="relative">
                <input
                  id="auth-password-input"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  }}
                  placeholder={authT.passwordPlaceholder}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  className={`w-full px-3.5 py-2.5 pr-10 rounded-xl border-2 text-sm text-slate-900 font-medium placeholder-slate-400 focus:outline-none transition-colors ${
                    errors.password
                      ? 'border-red-400 bg-red-50/40 focus:border-red-500'
                      : 'border-slate-300 bg-white focus:border-[#16324F]'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="auth-error-password" className="text-red-600 text-[11px] font-bold mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  {errors.password}
                </p>
              )}

              {/* Password Strength Meter (Shown during Signup) */}
              {mode === 'signup' && password.length > 0 && (() => {
                const hasMinLength = password.length >= 8;
                const hasUpperAndLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
                const hasNumber = /\d/.test(password);
                const hasSpecial = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);

                const passedRules = [hasMinLength, hasUpperAndLower, hasNumber, hasSpecial].filter(Boolean).length;

                let strengthLabel = language === 'hi' ? 'कमज़ोर (Weak)' : language === 'hg' ? 'Kamzor (Weak)' : 'Weak';
                let strengthColor = 'bg-red-500 text-red-700';
                let barColor = 'bg-red-500';

                if (passedRules === 2 || passedRules === 3) {
                  strengthLabel = language === 'hi' ? 'मध्यम (Fair)' : language === 'hg' ? 'Theek-thaak (Fair)' : 'Fair';
                  strengthColor = 'bg-amber-500 text-amber-700';
                  barColor = 'bg-amber-500';
                } else if (passedRules === 4) {
                  strengthLabel = language === 'hi' ? 'बैंक-ग्रेड सुरक्षित (Bank-Grade Strong)' : language === 'hg' ? 'Bank-Grade Mazboot' : 'Bank-Grade Strong';
                  strengthColor = 'bg-emerald-600 text-emerald-700';
                  barColor = 'bg-emerald-600';
                }

                return (
                  <div id="password-strength-container" className="mt-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
                      <span className="text-slate-600">
                        {language === 'hi' ? 'पासवर्ड सुरक्षा स्तर:' : language === 'hg' ? 'Password Strength:' : 'Password Strength:'}
                      </span>
                      <span className={`font-black ${strengthColor.split(' ')[1]}`}>
                        {strengthLabel}
                      </span>
                    </div>

                    {/* Progress 4 Bars */}
                    <div className="grid grid-cols-4 gap-1.5 h-1.5 mb-2">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-full rounded-full transition-all ${
                            step <= passedRules ? barColor : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Criteria checklist */}
                    <div className="grid grid-cols-2 gap-1 text-[10px] font-medium text-slate-600">
                      <div className={`flex items-center gap-1 ${hasMinLength ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                        <span>{hasMinLength ? '✓' : '○'}</span>
                        <span>{language === 'hi' ? '8+ अक्षर' : '8+ characters'}</span>
                      </div>
                      <div className={`flex items-center gap-1 ${hasUpperAndLower ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                        <span>{hasUpperAndLower ? '✓' : '○'}</span>
                        <span>{language === 'hi' ? 'बड़ा व छोटा अक्षर (A-z)' : 'Upper & lowercase'}</span>
                      </div>
                      <div className={`flex items-center gap-1 ${hasNumber ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                        <span>{hasNumber ? '✓' : '○'}</span>
                        <span>{language === 'hi' ? 'अंक (0-9)' : 'Number (0-9)'}</span>
                      </div>
                      <div className={`flex items-center gap-1 ${hasSpecial ? 'text-emerald-700 font-bold' : 'text-slate-500'}`}>
                        <span>{hasSpecial ? '✓' : '○'}</span>
                        <span>{language === 'hi' ? 'विशेष चिह्न (!@#$)' : 'Special symbol (!@#$)'}</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Submit Button */}
            <button
              id="auth-submit-button"
              type="submit"
              disabled={isLoading}
              className="mt-2 w-full py-3 bg-[#16324F] hover:bg-[#0E2236] text-white rounded-xl font-black text-sm flex items-center justify-center gap-2 shadow-[0_3px_0_#0E2236] hover:shadow-[0_1px_0_#0E2236] hover:translate-y-0.5 active:translate-y-1 transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>{mode === 'login' ? authT.loggingIn : authT.signingUp}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? authT.loginButton : authT.signupButton}</span>
                  <ArrowRight className="w-4 h-4 text-amber-300" />
                </>
              )}
            </button>
          </form>

          {/* Switch mode footer */}
          <div className="mt-6 pt-4 border-t border-slate-200 text-center text-xs">
            <span className="text-slate-500 font-medium">
              {mode === 'login' ? authT.dontHaveAccount : authT.alreadyHaveAccount}{' '}
            </span>
            <button
              id="auth-toggle-mode-button"
              type="button"
              onClick={() => handleSwitchMode(mode === 'login' ? 'signup' : 'login')}
              className="font-black text-[#16324F] hover:text-amber-700 hover:underline ml-1"
            >
              {mode === 'login' ? authT.switchToSignup : authT.switchToLogin}
            </button>
          </div>
        </div>

        {/* Security / RBI Trust Banner */}
        <div className="mt-6 flex items-center justify-center gap-2 text-center text-xs text-slate-500 font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{authT.securityBadge}</span>
        </div>
      </div>
    </div>
  );
};
