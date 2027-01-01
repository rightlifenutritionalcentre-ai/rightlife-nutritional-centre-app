import React, {useRef, useState} from 'react';
import {Download, KeyRound, RotateCcw, Save, Upload} from 'lucide-react';
import {useApp} from './AppContext';
import {PWAInstallButton} from './PWAInstallButton';
import {t} from '../i18n';
import type {Gender} from '../types';
import {downloadJSONBackup, validateImportedBackup} from '../utils/export';

export const ProfileSettingsView: React.FC = () => {
  const {
    db,
    currentUser,
    lang,
    updateProfile,
    changePassword,
    updateSettings,
    importDatabase,
    resetDemoData,
    notify,
  } = useApp();

  const fileRef = useRef<HTMLInputElement | null>(null);
  const isAdmin = currentUser?.role === 'admin';

  const [name, setName] = useState(currentUser?.name || '');
  const [mobile, setMobile] = useState(currentUser?.mobile || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [age, setAge] = useState(String(currentUser?.age || 30));
  const [gender, setGender] = useState<Gender>(currentUser?.gender || 'female');
  const [heightCm, setHeightCm] = useState(String(currentUser?.heightCm || 165));
  const [weightKg, setWeightKg] = useState(String(currentUser?.weightKg || 65));
  const [targetWeightKg, setTargetWeightKg] = useState(String(currentUser?.targetWeightKg || 60));
  const [goal, setGoal] = useState(currentUser?.goal || '');
  const [city, setCity] = useState(currentUser?.city || '');

  const [newPassword, setNewPassword] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState(db?.settings.whatsappNumber || '');
  const [whatsappMessage, setWhatsappMessage] = useState(db?.settings.whatsappMessage || '');

  if (!db || !currentUser) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(currentUser.id, {
      name: name.trim(),
      mobile: mobile.trim(),
      email: email.trim(),
      age: Number(age) || 30,
      gender,
      heightCm: Number(heightCm) || 165,
      weightKg: Number(weightKg) || 65,
      targetWeightKg: Number(targetWeightKg) || 60,
      goal: goal.trim(),
      city: city.trim(),
    });
    notify(t(lang, 'તમારું પ્રોફાઇલ અપડેટ થઈ ગયું.', 'Profile updated successfully.'));
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      notify(t(lang, 'પાસવર્ડ ઓછામાં ઓછો 6 અક્ષરનો હોવો જોઈએ.', 'Password must be at least 6 characters.'), 'error');
      return;
    }
    await changePassword(currentUser.id, newPassword);
    setNewPassword('');
    notify(t(lang, 'પાસવર્ડ સફળતાપૂર્વક બદલાયો.', 'Password updated securely.'));
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      whatsappNumber: whatsappNumber.trim(),
      whatsappMessage: whatsappMessage.trim(),
    });
    notify(t(lang, 'WhatsApp સંપર્ક વિગતો સેવ થઈ.', 'WhatsApp contact settings saved.'));
  };

  const handleRestore = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const valid = validateImportedBackup(parsed);
        if (!valid) {
          notify(t(lang, 'અમાન્ય બેકઅપ ફાઇલ.', 'Invalid JSON backup.'), 'error');
          return;
        }
        importDatabase(valid);
        notify(t(lang, 'બેકઅપ રીસ્ટોર થઈ ગયો.', 'Backup restored successfully.'));
      } catch {
        notify(t(lang, 'બેકઅપ વાંચવામાં ભૂલ.', 'Failed to read file.'), 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[#0E3B2E]">
          {t(lang, 'પ્રોફાઇલ અને સેટિંગ્સ', 'Profile & Settings')}
        </h1>
        <p className="text-sm text-[#4C6158] mt-1">
          {t(
            lang,
            'તમારી મૂળભૂત માહિતી, પાસવર્ડ, મોબાઇલ ઇન્સ્ટોલ અને ડેટા બેકઅપ મેનેજ કરો.',
            'Manage your personal health profile, password, mobile installation, and backups.'
          )}
        </p>
      </div>

      {/* Personal Profile Form */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 space-y-4"
      >
        <h3 className="text-base font-semibold text-[#0E3B2E]">
          {t(lang, 'મૂળભૂત પ્રોફાઇલ વિગતો', 'Health Profile Details')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="sm:col-span-2 lg:col-span-1">
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'નામ', 'Full Name')}</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'મોબાઇલ નંબર', 'Mobile Number')}</label>
            <input
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'ઇમેઇલ', 'Email')}</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'ઉંમર', 'Age')}</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm tabular-nums min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'લિંગ', 'Gender')}</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as Gender)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
            >
              <option value="female">{t(lang, 'મહિલા', 'Female')}</option>
              <option value="male">{t(lang, 'પુરુષ', 'Male')}</option>
              <option value="other">{t(lang, 'અન્ય', 'Other')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'શહેર', 'City')}</label>
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'ઊંચાઈ (cm)', 'Height (cm)')}</label>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'વજન (kg)', 'Weight (kg)')}</label>
            <input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'લક્ષ્ય વજન (kg)', 'Target Weight (kg)')}</label>
            <input
              type="number"
              step="0.1"
              value={targetWeightKg}
              onChange={(e) => setTargetWeightKg(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'સ્વાસ્થ્ય લક્ષ્ય', 'Wellness Goal')}</label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#165241] min-h-[44px] cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#C6A15B]" />
            {t(lang, 'પ્રોફાઇલ સેવ કરો', 'Save Profile')}
          </button>
        </div>
      </form>

      {/* Password Update */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end gap-4"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
            {t(lang, 'નવો પાસવર્ડ બદલો (ઓછામાં ઓછા 6 અક્ષર)', 'Update Password (min 6 characters)')}
          </label>
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-5 py-2.5 text-sm font-medium text-[#0E3B2E] hover:bg-[#EBF1EE] min-h-[44px] cursor-pointer whitespace-nowrap"
        >
          <KeyRound className="w-4 h-4 text-[#8F6E2E]" />
          {t(lang, 'પાસવર્ડ અપડેટ', 'Update Password')}
        </button>
      </form>

      {/* Mobile Install Card */}
      <div className="rounded-2xl bg-[#F7F1E3] border border-[#C6A15B]/35 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-[#0E3B2E]">
            {t(lang, 'મોબાઇલમાં App તરીકે Install કરો', 'Install on Mobile Phone')}
          </h3>
          <p className="mt-1 text-sm text-[#4C6158]">
            {t(
              lang,
              'Android અથવા iPhone પર સીધી હોમ સ્ક્રીન એપ તરીકે વાપરો (ઓફલાઇન સપોર્ટ સાથે).',
              'Use RR Wellness Team as a standalone mobile app with offline access on Android & iOS.'
            )}
          </p>
        </div>
        <PWAInstallButton variant="card" />
      </div>

      {/* Admin WhatsApp & Backup Controls */}
      {isAdmin && (
        <>
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 space-y-4"
          >
            <h3 className="text-base font-semibold text-[#0E3B2E]">
              {t(lang, 'WhatsApp સંપર્ક સેટિંગ્સ (Admin)', 'WhatsApp Contact Settings (Admin)')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1">
                  {t(lang, 'WhatsApp નંબર (દેશ કોડ સાથે)', 'WhatsApp Number (with country code)')}
                </label>
                <input
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="919876543210"
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1">
                  {t(lang, 'ડિફોલ્ટ સંદેશ', 'Default Greeting Message')}
                </label>
                <input
                  value={whatsappMessage}
                  onChange={(e) => setWhatsappMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#165241] min-h-[44px] cursor-pointer"
              >
                <Save className="w-4 h-4 text-[#C6A15B]" />
                {t(lang, 'સેટિંગ્સ સેવ કરો', 'Save Settings')}
              </button>
            </div>
          </form>

          <div className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#0E3B2E]">
                {t(lang, 'ડેટા બેકઅપ અને રીસ્ટોર', 'Data Backup & Restore')}
              </h3>
              <p className="mt-1 text-xs text-[#4C6158]">
                {t(
                  lang,
                  'તમારા બધા ક્લાયન્ટ, BMI, દૈનિક રેકોર્ડ અને એપોઇન્ટમેન્ટ JSON ફાઇલમાં સુરક્ષિત ડાઉનલોડ કરો.',
                  'Export all clients, BMI logs, daily records, and appointments to a portable JSON backup file.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  downloadJSONBackup(db);
                  notify(t(lang, 'બેકઅપ ડાઉનલોડ થઈ ગયો.', 'Backup downloaded.'));
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#165241] min-h-[42px] cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#C6A15B]" />
                {t(lang, 'સંપૂર્ણ બેકઅપ ડાઉનલોડ કરો', 'Download Full Backup')}
              </button>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C6A15B]/50 bg-[#F7F1E3] px-4 py-2.5 text-xs font-medium text-[#0E3B2E] hover:bg-[#EFE4CC] min-h-[42px] cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#8F6E2E]" />
                {t(lang, 'બેકઅપ રીસ્ટોર કરો', 'Restore from Backup')}
              </button>
              <input ref={fileRef} type="file" accept=".json,application/json" onChange={handleRestore} className="hidden" />
              <button
                type="button"
                onClick={async () => {
                  await resetDemoData();
                  notify(t(lang, 'મૂળભૂત ડેટા રીસેટ થયો.', 'Sample data restored.'));
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E0E7E3] px-4 py-2.5 text-xs font-medium text-[#4C6158] hover:text-[#9F2D20] hover:border-[#EBC4BE] min-h-[42px] cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {t(lang, 'ડેટા રીસેટ', 'Reset Sample Data')}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
