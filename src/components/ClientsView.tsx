import React, {useMemo, useState} from 'react';
import {Download, MessageCircle, Search, ShieldAlert, Trash2, UserPlus, X} from 'lucide-react';
import {CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {useApp} from './AppContext';
import {bmiCategoryLabels, t} from '../i18n';
import type {Gender, UserProfile} from '../types';
import {buildWhatsAppUrl, calculateBMI, formatDateDisplay, getBMICategory, getDaysAgoISO} from '../utils/bmi';
import {downloadCSV} from '../utils/export';

export const ClientsView: React.FC = () => {
  const {db, currentUser, lang, registerClient, deleteClient, notify} = useApp();
  const [search, setSearch] = useState('');
  const [bmiFilter, setBmiFilter] = useState<'all' | 'underweight' | 'normal' | 'overweight' | 'obese'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedClient, setSelectedClient] = useState<UserProfile | null>(null);

  // Add client form
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('client123');
  const [age, setAge] = useState('32');
  const [gender, setGender] = useState<Gender>('female');
  const [heightCm, setHeightCm] = useState('164');
  const [weightKg, setWeightKg] = useState('68');
  const [targetWeightKg, setTargetWeightKg] = useState('62');
  const [city, setCity] = useState('');
  const [goal, setGoal] = useState('');
  const [notes, setNotes] = useState('');

  const clients = useMemo(() => (db ? db.users.filter((u) => u.role === 'client') : []), [db]);
  const thirtyDaysAgo = getDaysAgoISO(30);

  const enrichedClients = useMemo(() => {
    if (!db) return [];
    return clients.map((c) => {
      const latestBmi = db.bmiRecords
        .filter((r) => r.userId === c.id)
        .sort((a, b) => b.date.localeCompare(a.date))[0];
      const bmi = latestBmi?.bmi ?? calculateBMI(c.heightCm, c.weightKg);
      const category = getBMICategory(bmi);
      const dailyCount = db.dailyRecords.filter((d) => d.userId === c.id).length;
      return {user: c, bmi, category, dailyCount};
    });
  }, [db, clients]);

  const filtered = enrichedClients.filter(({user, category}) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      user.name.toLowerCase().includes(q) ||
      user.mobile.includes(q) ||
      user.city.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q);
    const matchesCat = bmiFilter === 'all' || category === bmiFilter;
    return matchesSearch && matchesCat;
  });

  if (!db || !currentUser) return null;

  if (currentUser.role !== 'admin') {
    return (
      <div className="rounded-2xl bg-white border border-[#E0E7E3] p-10 text-center max-w-lg mx-auto my-8">
        <ShieldAlert className="w-8 h-8 text-[#8F6E2E] mx-auto mb-3" />
        <h2 className="text-lg font-semibold text-[#0E3B2E]">
          {t(lang, 'માત્ર એડમિન માટે ઉપલબ્ધ', 'Admin Access Only')}
        </h2>
        <p className="mt-2 text-sm text-[#4C6158]">
          {t(
            lang,
            'ક્લાયન્ટ મેનેજમેન્ટ ડેશબોર્ડ માત્ર RR Wellness Team એડમિન એકાઉન્ટ માટે સુરક્ષિત છે.',
            'Client management is restricted to RR Wellness Team administrators.'
          )}
        </p>
      </div>
    );
  }

  const avgBmi =
    enrichedClients.length > 0
      ? (enrichedClients.reduce((s, x) => s + x.bmi, 0) / enrichedClients.length).toFixed(1)
      : '0.0';
  const newThisMonth = clients.filter((c) => c.joinedDate >= thirtyDaysAgo).length;

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await registerClient(
      {
        name,
        mobile,
        email,
        password: password || 'client123',
        age: Number(age) || 30,
        gender,
        heightCm: Number(heightCm) || 165,
        weightKg: Number(weightKg) || 65,
        targetWeightKg: Number(targetWeightKg) || 62,
        city,
        goal: goal || 'Balanced Wellness',
        notes,
      },
      false
    );
    if (!res.ok) {
      notify(res.error || 'Failed to register client', 'error');
      return;
    }
    notify(t(lang, 'નવો ક્લાયન્ટ સફળતાપૂર્વક ઉમેરાયો.', 'New client registered successfully.'));
    setShowAddModal(false);
    setName('');
    setMobile('');
    setEmail('');
    setCity('');
    setGoal('');
    setNotes('');
  };

  const handleExportClients = () => {
    downloadCSV(
      'rr-wellness-clients.csv',
      ['Name', 'Mobile', 'Email', 'Age', 'Gender', 'City', 'Height (cm)', 'Weight (kg)', 'BMI', 'Category', 'Goal', 'Joined Date'],
      enrichedClients.map(({user, bmi, category}) => [
        user.name,
        user.mobile,
        user.email,
        user.age,
        user.gender,
        user.city,
        user.heightCm,
        user.weightKg,
        bmi,
        bmiCategoryLabels[category].label.en,
        user.goal,
        user.joinedDate,
      ])
    );
    notify(t(lang, 'ક્લાયન્ટ લિસ્ટ CSV ડાઉનલોડ થયું.', 'Clients exported to CSV.'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[#0E3B2E]">
            {t(lang, 'ક્લાયન્ટ મેનેજમેન્ટ', 'Client Management')}
          </h1>
          <p className="text-sm text-[#4C6158] mt-1">
            {t(
              lang,
              'બધા ક્લાયન્ટ્સની વિગતો, BMI રેકોર્ડ અને દૈનિક પ્રગતિ એક જગ્યાએ મેનેજ કરો.',
              'Manage client profiles, BMI progress, daily health logs, and direct follow-ups.'
            )}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportClients}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E0E7E3] bg-white px-4 py-2.5 text-xs font-medium text-[#0E3B2E] hover:bg-[#F6F8F6] min-h-[44px] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#165241] min-h-[44px] whitespace-nowrap cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#C6A15B]" />
            {t(lang, 'નવો ક્લાયન્ટ ઉમેરો', 'Add Client')}
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'કુલ ક્લાયન્ટ્સ', 'Total Clients')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">{clients.length}</p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'છેલ્લા 30 દિવસમાં નવા', 'New (30 Days)')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">{newThisMonth}</p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'સરેરાશ BMI', 'Average BMI')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#8F6E2E]">{avgBmi}</p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'કુલ દૈનિક નોંધો', 'Total Daily Logs')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">{db.dailyRecords.length}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#4C6158] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t(lang, 'નામ, મોબાઇલ અથવા શહેરથી શોધો...', 'Search by name, mobile, or city...')}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] pl-10 pr-4 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
            />
          </div>
          <select
            value={bmiFilter}
            onChange={(e) => setBmiFilter(e.target.value as typeof bmiFilter)}
            className="rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm text-[#0E3B2E] min-h-[44px] sm:w-56"
          >
            <option value="all">{t(lang, 'બધી BMI શ્રેણીઓ', 'All BMI Categories')}</option>
            <option value="underweight">{bmiCategoryLabels.underweight.label[lang]}</option>
            <option value="normal">{bmiCategoryLabels.normal.label[lang]}</option>
            <option value="overweight">{bmiCategoryLabels.overweight.label[lang]}</option>
            <option value="obese">{bmiCategoryLabels.obese.label[lang]}</option>
          </select>
        </div>

        {/* Clients Table */}
        {filtered.length === 0 ? (
          <div className="py-10 text-center bg-[#F6F8F6] rounded-xl text-sm text-[#4C6158]">
            {t(lang, 'કોઈ ક્લાયન્ટ મળ્યા નથી.', 'No matching clients found.')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E0E7E3] text-xs font-medium text-[#4C6158]">
                  <th className="py-2.5 pr-4">{t(lang, 'ક્લાયન્ટ', 'Client')}</th>
                  <th className="py-2.5 px-3">{t(lang, 'મોબાઇલ', 'Mobile')}</th>
                  <th className="py-2.5 px-3">{t(lang, 'શહેર', 'City')}</th>
                  <th className="py-2.5 px-3 text-right">{t(lang, 'વજન', 'Weight')}</th>
                  <th className="py-2.5 px-3 text-right">BMI</th>
                  <th className="py-2.5 px-3">{t(lang, 'શ્રેણી', 'Status')}</th>
                  <th className="py-2.5 px-3 text-right">{t(lang, 'નોંધો', 'Logs')}</th>
                  <th className="py-2.5 pl-3 text-right">{t(lang, 'કાર્યવાહી', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEEA]">
                {filtered.map(({user, bmi, category, dailyCount}) => (
                  <tr key={user.id} className="hover:bg-[#F6F8F6]/70">
                    <td className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => setSelectedClient(user)}
                        className="text-left group cursor-pointer"
                      >
                        <p className="font-semibold text-[#0E3B2E] group-hover:underline">{user.name}</p>
                        <p className="text-xs text-[#4C6158]">{user.goal}</p>
                      </button>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-xs text-[#4C6158] whitespace-nowrap">
                      {user.mobile}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#4C6158] whitespace-nowrap">{user.city || '—'}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {user.weightKg} kg
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#0E3B2E]">
                      {bmi.toFixed(1)}
                    </td>
                    <td className={`py-3 px-3 text-xs font-medium whitespace-nowrap ${bmiCategoryLabels[category].colorClass}`}>
                      {bmiCategoryLabels[category].label[lang]}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-xs text-[#4C6158]">
                      {dailyCount}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <a
                          href={buildWhatsAppUrl(user.mobile, `નમસ્તે ${user.name}, RR Wellness Team તરફથી સંપર્ક.`)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg text-[#0E3B2E] hover:bg-[#EBF1EE]"
                          title="WhatsApp"
                        >
                          <MessageCircle className="w-4 h-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setSelectedClient(user)}
                          className="px-2.5 py-1.5 rounded-lg border border-[#E0E7E3] text-xs font-medium text-[#0E3B2E] hover:bg-[#EBF1EE] cursor-pointer"
                        >
                          {t(lang, 'વિગત', 'View')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            deleteClient(user.id);
                            notify(t(lang, 'ક્લાયન્ટ રેકોર્ડ દૂર કરવામાં આવ્યો.', 'Client removed.'));
                          }}
                          className="p-2 rounded-lg text-[#4C6158] hover:text-[#9F2D20] hover:bg-[#FDF2F0] cursor-pointer"
                          aria-label="Delete client"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[#09261E]/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddClient}
            className="w-full max-w-lg rounded-2xl bg-white p-6 border border-[#E0E7E3] max-h-[90vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-[#0E3B2E]">
                {t(lang, 'નવો ક્લાયન્ટ રજિસ્ટર કરો', 'New Client Registration')}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-lg hover:bg-[#F6F8F6] cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'પૂરું નામ *', 'Full Name *')}</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'મોબાઇલ *', 'Mobile *')}</label>
                <input
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'પાસવર્ડ', 'Default Password')}</label>
                <input
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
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
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'શહેર', 'City')}</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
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
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'ઊંચાઈ (cm)', 'Height (cm)')}</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm tabular-nums min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'વજન (kg)', 'Weight (kg)')}</label>
                <input
                  type="number"
                  step="0.1"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm tabular-nums min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'લક્ષ્ય વજન (kg)', 'Target (kg)')}</label>
                <input
                  type="number"
                  step="0.1"
                  value={targetWeightKg}
                  onChange={(e) => setTargetWeightKg(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm tabular-nums min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'લક્ષ્ય', 'Goal')}</label>
                <input
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4C6158] mb-1">{t(lang, 'નોંધો', 'Notes')}</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2.5 rounded-xl border border-[#E0E7E3] text-sm font-medium text-[#4C6158] min-h-[44px] cursor-pointer"
              >
                {t(lang, 'રદ કરો', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#0E3B2E] text-sm font-medium text-white hover:bg-[#165241] min-h-[44px] cursor-pointer"
              >
                {t(lang, 'સેવ કરો', 'Register Client')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Client Detail Drawer */}
      {selectedClient && (
        <ClientDetailDrawer
          client={selectedClient}
          onClose={() => setSelectedClient(null)}
        />
      )}
    </div>
  );
};

const ClientDetailDrawer: React.FC<{client: UserProfile; onClose: () => void}> = ({client, onClose}) => {
  const {db, lang} = useApp();
  if (!db) return null;

  const bmiHistory = db.bmiRecords
    .filter((r) => r.userId === client.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const dailyHistory = db.dailyRecords
    .filter((r) => r.userId === client.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const chartData = bmiHistory
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((r) => ({date: r.date.slice(5), bmi: r.bmi, weight: r.weightKg}));

  const currentBmi = bmiHistory[0]?.bmi ?? calculateBMI(client.heightCm, client.weightKg);

  return (
    <div className="fixed inset-0 z-50 bg-[#09261E]/60 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-xl bg-white h-full overflow-y-auto p-6 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#E0E7E3] pb-4">
          <div>
            <h3 className="font-[var(--font-display)] text-xl font-semibold text-[#0E3B2E]">{client.name}</h3>
            <p className="text-xs text-[#4C6158] mt-1 font-mono tabular-nums">
              {client.mobile} · {client.city || '—'} · {t(lang, 'જોડાયા', 'Joined')}: {formatDateDisplay(client.joinedDate, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#F6F8F6] cursor-pointer"
            aria-label="Close detail"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-[#F6F8F6] p-3">
            <p className="text-[11px] text-[#4C6158]">BMI</p>
            <p className="text-lg font-mono font-semibold text-[#0E3B2E]">{currentBmi.toFixed(1)}</p>
          </div>
          <div className="rounded-xl bg-[#F6F8F6] p-3">
            <p className="text-[11px] text-[#4C6158]">{t(lang, 'વજન', 'Weight')}</p>
            <p className="text-lg font-mono font-semibold text-[#0E3B2E]">{client.weightKg} kg</p>
          </div>
          <div className="rounded-xl bg-[#F6F8F6] p-3">
            <p className="text-[11px] text-[#4C6158]">{t(lang, 'લક્ષ્ય', 'Target')}</p>
            <p className="text-lg font-mono font-semibold text-[#8F6E2E]">{client.targetWeightKg} kg</p>
          </div>
        </div>

        <a
          href={buildWhatsAppUrl(client.mobile, `નમસ્તે ${client.name}, RR Wellness Team તરફથી સંપર્ક.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] py-3 text-sm font-medium text-white min-h-[44px]"
        >
          <MessageCircle className="w-4 h-4 text-[#C6A15B]" />
          {t(lang, 'WhatsApp પર સંદેશ મોકલો', 'Message on WhatsApp')}
        </a>

        {chartData.length >= 2 && (
          <div>
            <h4 className="text-sm font-semibold text-[#0E3B2E] mb-3">
              {t(lang, 'પ્રગતિ આલેખ', 'Progress History')}
            </h4>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEA" vertical={false} />
                <XAxis dataKey="date" tick={{fontSize: 11, fill: '#4C6158'}} />
                <YAxis domain={['auto', 'auto']} tick={{fontSize: 11, fill: '#4C6158'}} />
                <Tooltip />
                <Line type="monotone" dataKey="weight" name="Weight (kg)" stroke="#0E3B2E" strokeWidth={2} />
                <Line type="monotone" dataKey="bmi" name="BMI" stroke="#C6A15B" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div>
          <h4 className="text-sm font-semibold text-[#0E3B2E] mb-2.5">
            {t(lang, 'BMI રેકોર્ડ્સ', 'BMI Records')} ({bmiHistory.length})
          </h4>
          {bmiHistory.length === 0 ? (
            <p className="text-xs text-[#4C6158]">{t(lang, 'કોઈ BMI રેકોર્ડ નથી.', 'No BMI records.')}</p>
          ) : (
            <div className="divide-y divide-[#E8EEEA] text-xs">
              {bmiHistory.slice(0, 6).map((b) => (
                <div key={b.id} className="py-2 flex items-center justify-between gap-2">
                  <span className="tabular-nums text-[#4C6158]">{formatDateDisplay(b.date, lang)}</span>
                  <span className="font-mono tabular-nums font-medium text-[#0E3B2E]">
                    {b.weightKg} kg · BMI {b.bmi.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#0E3B2E] mb-2.5">
            {t(lang, 'દૈનિક રેકોર્ડ્સ', 'Daily Health Records')} ({dailyHistory.length})
          </h4>
          {dailyHistory.length === 0 ? (
            <p className="text-xs text-[#4C6158]">{t(lang, 'કોઈ દૈનિક નોંધ નથી.', 'No daily logs.')}</p>
          ) : (
            <div className="divide-y divide-[#E8EEEA] text-xs">
              {dailyHistory.slice(0, 6).map((d) => (
                <div key={d.id} className="py-2 space-y-0.5">
                  <div className="flex justify-between font-mono tabular-nums text-[#0E3B2E]">
                    <span>{formatDateDisplay(d.date, lang)}</span>
                    <span>{d.waterLiters}L · {d.sleepHours}h · {d.dailyProgress}%</span>
                  </div>
                  <p className="text-[#4C6158]">{d.foodHabits || d.awarenessNotes || d.activityType}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
