import React, {useState} from 'react';
import {ArrowRight, Eye, EyeOff, Globe, ShieldCheck} from 'lucide-react';
import {ASSETS} from '../data/content';
import {useApp} from './AppContext';
import {BrandMark} from './BrandMark';
import {PWAInstallButton} from './PWAInstallButton';
import {t} from '../i18n';
import type {Gender} from '../types';

export const AuthScreen: React.FC = () => {
  const {lang, setLang, login, registerClient, notify} = useApp();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Login form state
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // Registration form state
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [age, setAge] = useState('30');
  const [gender, setGender] = useState<Gender>('female');
  const [heightCm, setHeightCm] = useState('165');
  const [weightKg, setWeightKg] = useState('65');
  const [targetWeightKg, setTargetWeightKg] = useState('60');
  const [goal, setGoal] = useState('');
  const [city, setCity] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError(t(lang, 'કૃપા કરીને મોબાઇલ/ઇમેઇલ અને પાસવર્ડ દાખલ કરો.', 'Please enter your mobile/email and password.'));
      return;
    }
    setSubmitting(true);
    const res = await login(identifier, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || t(lang, 'લોગિન નિષ્ફળ રહ્યું.', 'Login failed.'));
      return;
    }
    notify(t(lang, 'RR Wellness Team માં આપનું સ્વાગત છે.', 'Welcome back to RR Wellness Team.'));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !mobile.trim() || regPassword.length < 6) {
      setError(
        t(
          lang,
          'કૃપા કરીને નામ, 10 અંકનો મોબાઇલ નંબર અને ઓછામાં ઓછો 6 અક્ષરનો પાસવર્ડ દાખલ કરો.',
          'Please enter your name, 10-digit mobile number, and a password of at least 6 characters.'
        )
      );
      return;
    }
    setSubmitting(true);
    const res = await registerClient({
      name,
      mobile,
      email,
      password: regPassword,
      age: Number(age) || 30,
      gender,
      heightCm: Number(heightCm) || 165,
      weightKg: Number(weightKg) || 65,
      targetWeightKg: Number(targetWeightKg) || Number(weightKg) || 65,
      goal: goal || t(lang, 'સ્વસ્થ જીવનશૈલી', 'Healthy Lifestyle'),
      city,
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || t(lang, 'નોંધણી નિષ્ફળ રહી.', 'Registration failed.'));
      return;
    }
    notify(t(lang, 'તમારું Health Profile સફળતાપૂર્વક બની ગયું છે.', 'Your Health Profile has been created.'));
  };

  const fillCredentials = (role: 'admin' | 'client') => {
    setMode('login');
    setError('');
    if (role === 'admin') {
      setIdentifier('admin@rrwellnessteam.com');
      setPassword('admin123');
    } else {
      setIdentifier('9825011223');
      setPassword('client123');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] grid grid-cols-1 lg:grid-cols-12">
      {/* Left Editorial Hero Panel */}
      <div className="relative lg:col-span-6 min-h-[280px] lg:min-h-screen bg-[#0E3B2E] overflow-hidden flex flex-col justify-between p-6 sm:p-10 lg:p-12">
        {!heroImgFailed && (
          <img
            src={ASSETS.heroSanctuary}
            alt="RR Wellness Team studio"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-55"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#09261E] via-[#0E3B2E]/70 to-[#0E3B2E]/45" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <BrandMark variant="light" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'gu' ? 'en' : 'gu')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 backdrop-blur-sm px-3 py-2 text-xs font-medium text-white hover:bg-white/20 transition-colors min-h-[40px] whitespace-nowrap cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#C6A15B]" />
              {lang === 'gu' ? 'EN' : 'ગુજરાતી'}
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-10 lg:mt-0 max-w-lg">
          <p className="text-xs font-medium text-[#E5C98E] tracking-wide">
            {t(lang, 'સ્વાસ્થ્ય જાગૃતિ · પોષણ માર્ગદર્શન · રેકોર્ડ વ્યવસ્થાપન', 'Health Awareness · Nutrition Guidance · Record Management')}
          </p>
          <h1 className="mt-3 font-[var(--font-display)] text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.15] font-semibold text-white">
            {t(lang, 'RR Wellness Team માં આપનું સ્વાગત છે', 'Welcome to RR Wellness Team')}
          </h1>
          <p className="mt-4 text-sm sm:text-base text-white/85 leading-relaxed">
            {t(
              lang,
              'તમારું વ્યક્તિગત Health Profile બનાવો, BMI ઇતિહાસ સાચવો, દૈનિક પાણી-ઊંઘ-પ્રવૃત્તિ નોંધો અને સાપ્તાહિક થી વાર્ષિક રિપોર્ટ્સ સરળતાથી જુઓ.',
              'Build your personal Health Profile, preserve date-wise BMI records, track daily habits, and review weekly through yearly wellness reports in one calm workspace.'
            )}
          </p>
        </div>

        <div className="relative z-10 mt-8 hidden lg:flex items-center gap-3 text-xs text-white/80">
          <ShieldCheck className="w-4 h-4 text-[#C6A15B] shrink-0" />
          <span>
            {t(
              lang,
              'માત્ર સ્વાસ્થ્ય જાગૃતિ અને વેલનેસ રેકોર્ડ માટે — કોઈ તબીબી નિદાન અથવા સારવાર નથી.',
              'Strictly for health awareness and wellness records — not medical diagnosis or treatment.'
            )}
          </span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:col-span-6 flex flex-col justify-center px-5 py-8 sm:px-10 lg:px-14 bg-white">
        <div className="w-full max-w-md mx-auto">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#F6F8F6] border border-[#E0E7E3]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap min-h-[40px] cursor-pointer ${
                  mode === 'login' ? 'bg-[#0E3B2E] text-white' : 'text-[#4C6158] hover:text-[#0E3B2E]'
                }`}
              >
                {t(lang, 'લોગિન', 'Login')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap min-h-[40px] cursor-pointer ${
                  mode === 'register' ? 'bg-[#0E3B2E] text-white' : 'text-[#4C6158] hover:text-[#0E3B2E]'
                }`}
              >
                {t(lang, 'નવી નોંધણી', 'Register')}
              </button>
            </div>
            <PWAInstallButton variant="header" />
          </div>

          <h2 className="font-[var(--font-display)] text-2xl font-semibold text-[#0E3B2E]">
            {mode === 'login'
              ? t(lang, 'તમારા એકાઉન્ટમાં પ્રવેશો', 'Sign in to your account')
              : t(lang, 'નવું Health Profile બનાવો', 'Create your Health Profile')}
          </h2>
          <p className="mt-1.5 text-sm text-[#4C6158]">
            {mode === 'login'
              ? t(lang, 'Admin અથવા Client મોબાઇલ નંબર / ઇમેઇલ દ્વારા લોગિન કરો.', 'Enter your Admin or Client mobile number or email.')
              : t(lang, 'તમારા BMI અને દૈનિક સ્વાસ્થ્ય રેકોર્ડની શરૂઆત કરો.', 'Start tracking your BMI and daily wellness habits.')}
          </p>

          {error && (
            <div className="mt-4 rounded-xl bg-[#FDF2F0] border border-[#EBC4BE] px-4 py-3 text-sm text-[#9F2D20]">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
                  {t(lang, 'મોબાઇલ નંબર અથવા ઇમેઇલ', 'Mobile Number or Email')}
                </label>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="9825011223 / admin@rrwellnessteam.com"
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-4 py-3 text-sm text-[#11241D] focus:border-[#0E3B2E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E3B2E]/10 min-h-[46px]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
                  {t(lang, 'પાસવર્ડ', 'Password')}
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-4 py-3 pr-12 text-sm text-[#11241D] focus:border-[#0E3B2E] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0E3B2E]/10 min-h-[46px]"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#4C6158] hover:text-[#0E3B2E] cursor-pointer"
                    aria-label={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-3 text-sm font-medium text-white hover:bg-[#165241] disabled:opacity-60 transition-colors min-h-[48px] cursor-pointer"
              >
                {submitting ? t(lang, 'ચકાસી રહ્યું છે...', 'Signing in...') : t(lang, 'લોગિન કરો', 'Sign In')}
                <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
              </button>

              {/* Quick Access Demo Helper */}
              <div className="pt-5 border-t border-[#E0E7E3]">
                <p className="text-xs font-medium text-[#4C6158] mb-2.5">
                  {t(lang, 'ઝડપી પ્રવેશ (ટેસ્ટિંગ માટે)', 'Quick access accounts')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fillCredentials('admin')}
                    className="rounded-xl border border-[#C6A15B]/50 bg-[#F7F1E3] px-3.5 py-2.5 text-left hover:bg-[#EFE4CC] transition-colors min-h-[48px] cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#0E3B2E]">Admin Dashboard</p>
                    <p className="text-[11px] text-[#4C6158] font-mono tabular-nums mt-0.5">admin@rrwellnessteam.com</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillCredentials('client')}
                    className="rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-left hover:bg-[#EBF1EE] transition-colors min-h-[48px] cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-[#0E3B2E]">Client Profile</p>
                    <p className="text-[11px] text-[#4C6158] font-mono tabular-nums mt-0.5">9825011223 · client123</p>
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-5 space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'પૂરું નામ *', 'Full Name *')}
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t(lang, 'દા.ત. આશા પટેલ', 'e.g. Asha Patel')}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'મોબાઇલ નંબર *', 'Mobile Number *')}
                  </label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'પાસવર્ડ *', 'Password *')}
                  </label>
                  <input
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder={t(lang, 'ઓછામાં ઓછા 6 અક્ષર', 'Min 6 characters')}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'ઇમેઇલ (વૈકલ્પિક)', 'Email (optional)')}
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'શહેર', 'City')}
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder={t(lang, 'રાજકોટ / અમદાવાદ', 'Rajkot / Ahmedabad')}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'ઉંમર', 'Age')}
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={110}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'લિંગ', 'Gender')}
                  </label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value as Gender)}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                  >
                    <option value="female">{t(lang, 'મહિલા', 'Female')}</option>
                    <option value="male">{t(lang, 'પુરુષ', 'Male')}</option>
                    <option value="other">{t(lang, 'અન્ય', 'Other')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'ઊંચાઈ (cm)', 'Height (cm)')}
                  </label>
                  <input
                    type="number"
                    min={80}
                    max={240}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'વજન (kg)', 'Weight (kg)')}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={20}
                    max={250}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'લક્ષ્ય વજન (kg)', 'Target Weight (kg)')}
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min={20}
                    max={250}
                    value={targetWeightKg}
                    onChange={(e) => setTargetWeightKg(e.target.value)}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#4C6158] mb-1">
                    {t(lang, 'સ્વાસ્થ્ય લક્ષ્ય', 'Wellness Goal')}
                  </label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder={t(lang, 'દા.ત. સંતુલિત વજન', 'e.g. Balanced Energy')}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-3 text-sm font-medium text-white hover:bg-[#165241] disabled:opacity-60 transition-colors min-h-[48px] cursor-pointer"
              >
                {submitting ? t(lang, 'બની રહ્યું છે...', 'Creating...') : t(lang, 'રજિસ્ટર કરો', 'Create Health Profile')}
                <ArrowRight className="w-4 h-4 text-[#C6A15B]" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
