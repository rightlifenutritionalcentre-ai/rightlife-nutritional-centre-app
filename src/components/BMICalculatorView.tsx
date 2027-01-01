import React, {useMemo, useState} from 'react';
import {Download, Plus, Trash2} from 'lucide-react';
import {CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {useApp} from './AppContext';
import {bmiCategoryLabels, t} from '../i18n';
import {
  calculateBMI,
  cmToFeetInches,
  feetInchesToCm,
  formatDateDisplay,
  getBMICategory,
  getHealthyWeightRange,
  getTodayISO,
  kgToLbs,
  lbsToKg,
} from '../utils/bmi';
import {downloadCSV} from '../utils/export';

export const BMICalculatorView: React.FC = () => {
  const {db, currentUser, lang, addBMIRecord, deleteBMIRecord, notify} = useApp();
  const isAdmin = currentUser?.role === 'admin';

  const clients = useMemo(
    () => (db ? db.users.filter((u) => u.role === 'client') : []),
    [db]
  );

  const [selectedUserId, setSelectedUserId] = useState<string>(() => {
    if (isAdmin && clients[0]) return clients[0].id;
    return currentUser?.id || '';
  });

  const targetUser = db?.users.find((u) => u.id === selectedUserId) || currentUser;

  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  const [heightCm, setHeightCm] = useState<number>(targetUser?.heightCm || 165);
  const [feet, setFeet] = useState<number>(() => cmToFeetInches(targetUser?.heightCm || 165).feet);
  const [inches, setInches] = useState<number>(() => cmToFeetInches(targetUser?.heightCm || 165).inches);
  const [weightKg, setWeightKg] = useState<number>(targetUser?.weightKg || 65);
  const [weightLb, setWeightLb] = useState<number>(() => kgToLbs(targetUser?.weightKg || 65));
  const [date, setDate] = useState<string>(getTodayISO());
  const [note, setNote] = useState<string>('');
  const [searchDate, setSearchDate] = useState<string>('');

  const handleClientSwitch = (id: string) => {
    setSelectedUserId(id);
    const u = db?.users.find((x) => x.id === id);
    if (u) {
      setHeightCm(u.heightCm);
      const fi = cmToFeetInches(u.heightCm);
      setFeet(fi.feet);
      setInches(fi.inches);
      setWeightKg(u.weightKg);
      setWeightLb(kgToLbs(u.weightKg));
    }
  };

  const resolvedHeightCm = heightUnit === 'cm' ? heightCm : feetInchesToCm(feet, inches);
  const resolvedWeightKg = weightUnit === 'kg' ? weightKg : lbsToKg(weightLb);

  const bmiValue = calculateBMI(resolvedHeightCm, resolvedWeightKg);
  const bmiCat = getBMICategory(bmiValue);
  const range = getHealthyWeightRange(resolvedHeightCm);

  // Position marker on BMI scale bar (14 to 40)
  const scalePercent = Math.min(100, Math.max(0, ((bmiValue - 14) / 26) * 100));

  const userHistory = useMemo(() => {
    if (!db || !targetUser) return [];
    return db.bmiRecords
      .filter((r) => r.userId === targetUser.id)
      .filter((r) => (!searchDate ? true : r.date.includes(searchDate) || r.note.toLowerCase().includes(searchDate.toLowerCase())))
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [db, targetUser, searchDate]);

  const chartData = useMemo(
    () =>
      userHistory
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((r) => ({date: r.date.slice(5), bmi: r.bmi, weight: r.weightKg})),
    [userHistory]
  );

  if (!db || !currentUser || !targetUser) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (resolvedHeightCm < 80 || resolvedHeightCm > 250 || resolvedWeightKg < 20 || resolvedWeightKg > 260) {
      notify(t(lang, 'કૃપા કરીને માન્ય ઊંચાઈ અને વજન દાખલ કરો.', 'Please enter valid height and weight values.'), 'error');
      return;
    }
    addBMIRecord({
      userId: targetUser.id,
      date,
      heightCm: Number(resolvedHeightCm.toFixed(1)),
      weightKg: Number(resolvedWeightKg.toFixed(1)),
      note,
    });
    setNote('');
    notify(t(lang, 'BMI રેકોર્ડ સફળતાપૂર્વક સેવ થઈ ગયો.', 'BMI record saved to history.'));
  };

  const handleExportCsv = () => {
    downloadCSV(
      `bmi-history-${targetUser.name.toLowerCase().replace(/\s+/g, '-')}.csv`,
      ['Date', 'Client', 'Height (cm)', 'Weight (kg)', 'BMI', 'Category', 'Note'],
      userHistory.map((r) => [
        r.date,
        targetUser.name,
        r.heightCm,
        r.weightKg,
        r.bmi,
        bmiCategoryLabels[r.category].label.en,
        r.note,
      ])
    );
    notify(t(lang, 'BMI CSV રિપોર્ટ ડાઉનલોડ થયો.', 'BMI history exported to CSV.'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[#0E3B2E]">
            {t(lang, 'BMI કેલ્ક્યુલેટર અને ઇતિહાસ', 'BMI Calculator & History')}
          </h1>
          <p className="text-sm text-[#4C6158] mt-1">
            {t(
              lang,
              'ઊંચાઈ અને વજન દાખલ કરી ઓટોમેટિક BMI ગણો અને તારીખ મુજબ રેકોર્ડ સાચવો.',
              'Calculate BMI automatically and keep organized date-wise wellness records.'
            )}
          </p>
        </div>

        {isAdmin && clients.length > 0 && (
          <div className="shrink-0">
            <label className="sr-only">Select client</label>
            <select
              value={targetUser.id}
              onChange={(e) => handleClientSwitch(e.target.value)}
              className="w-full sm:w-56 rounded-xl border border-[#E0E7E3] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0E3B2E] focus:border-[#0E3B2E] focus:outline-none min-h-[44px]"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
              <option value={currentUser.id}>{currentUser.name} (Admin)</option>
            </select>
          </div>
        )}
      </div>

      {/* Calculator + Live Result Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <form
          onSubmit={handleSave}
          className="lg:col-span-6 rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 space-y-5"
        >
          {/* Height Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-[#4C6158]">
                {t(lang, 'ઊંચાઈ (Height)', 'Height')}
              </label>
              <div className="inline-flex rounded-lg bg-[#F6F8F6] p-0.5 border border-[#E0E7E3]">
                {(['cm', 'ft'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => {
                      if (unit === 'ft' && heightUnit === 'cm') {
                        const fi = cmToFeetInches(heightCm);
                        setFeet(fi.feet);
                        setInches(fi.inches);
                      } else if (unit === 'cm' && heightUnit === 'ft') {
                        setHeightCm(feetInchesToCm(feet, inches));
                      }
                      setHeightUnit(unit);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                      heightUnit === unit ? 'bg-[#0E3B2E] text-white' : 'text-[#4C6158]'
                    }`}
                  >
                    {unit === 'cm' ? 'cm' : 'ft / in'}
                  </button>
                ))}
              </div>
            </div>

            {heightUnit === 'cm' ? (
              <input
                type="number"
                step="0.1"
                min={80}
                max={250}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-4 py-3 text-base font-mono tabular-nums text-[#0E3B2E] focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[48px]"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <input
                    type="number"
                    min={3}
                    max={8}
                    value={feet}
                    onChange={(e) => setFeet(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-4 py-3 pr-10 text-base font-mono tabular-nums text-[#0E3B2E] focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[48px]"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#4C6158]">ft</span>
                </div>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    max={11}
                    value={inches}
                    onChange={(e) => setInches(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-4 py-3 pr-10 text-base font-mono tabular-nums text-[#0E3B2E] focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[48px]"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-[#4C6158]">in</span>
                </div>
              </div>
            )}
          </div>

          {/* Weight Input */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-[#4C6158]">
                {t(lang, 'વજન (Weight)', 'Weight')}
              </label>
              <div className="inline-flex rounded-lg bg-[#F6F8F6] p-0.5 border border-[#E0E7E3]">
                {(['kg', 'lb'] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() => {
                      if (unit === 'lb' && weightUnit === 'kg') {
                        setWeightLb(kgToLbs(weightKg));
                      } else if (unit === 'kg' && weightUnit === 'lb') {
                        setWeightKg(lbsToKg(weightLb));
                      }
                      setWeightUnit(unit);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                      weightUnit === unit ? 'bg-[#0E3B2E] text-white' : 'text-[#4C6158]'
                    }`}
                  >
                    {unit}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="number"
              step="0.1"
              min={20}
              max={550}
              value={weightUnit === 'kg' ? weightKg : weightLb}
              onChange={(e) =>
                weightUnit === 'kg'
                  ? setWeightKg(Number(e.target.value))
                  : setWeightLb(Number(e.target.value))
              }
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-4 py-3 text-base font-mono tabular-nums text-[#0E3B2E] focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[48px]"
            />
          </div>

          {/* Date & Note */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
                {t(lang, 'તારીખ', 'Date')}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[46px]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
                {t(lang, 'નોંધ (વૈકલ્પિક)', 'Note (optional)')}
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t(lang, 'દા.ત. સવારનું વજન', 'e.g. Morning check-in')}
                className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[46px]"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-3 text-sm font-medium text-white hover:bg-[#165241] transition-colors min-h-[48px] cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#C6A15B]" />
            {t(lang, 'BMI રેકોર્ડ સેવ કરો', 'Save BMI Record')}
          </button>
        </form>

        {/* Automatic BMI Result Card */}
        <div className="lg:col-span-6 rounded-2xl bg-[#0E3B2E] text-white p-6 sm:p-7 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#E5C98E]">
              {t(lang, 'ઓટોમેટિક BMI પરિણામ', 'Calculated BMI Result')} · {targetUser.name}
            </p>
            <div className="mt-4 flex items-baseline gap-4">
              <span className="font-mono tabular-nums text-5xl sm:text-6xl font-semibold text-white">
                {bmiValue > 0 ? bmiValue.toFixed(1) : '—'}
              </span>
              <span className="text-sm text-[#E5C98E] font-medium">
                {bmiValue > 0 ? bmiCategoryLabels[bmiCat].label[lang] : ''}
              </span>
            </div>

            {/* Clean Visual Range Bar */}
            <div className="mt-6">
              <div className="relative h-3 w-full rounded-full overflow-hidden flex bg-white/15">
                <div className="h-full bg-[#C6A15B]/70" style={{width: '17.3%'}} />
                <div className="h-full bg-[#3D9970]" style={{width: '25%'}} />
                <div className="h-full bg-[#D99B26]" style={{width: '19.2%'}} />
                <div className="h-full bg-[#C95B48]" style={{width: '38.5%'}} />
                {bmiValue > 0 && (
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white shadow"
                    style={{left: `${scalePercent}%`, transform: 'translateX(-50%)'}}
                  />
                )}
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-white/70 font-mono tabular-nums">
                <span>14</span>
                <span>18.5</span>
                <span>25</span>
                <span>30</span>
                <span>40+</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/80">
                <span>{t(lang, 'ઓછું વજન (<18.5)', 'Underweight (<18.5)')}</span>
                <span>{t(lang, 'સંતુલિત (18.5–24.9)', 'Healthy (18.5–24.9)')}</span>
                <span>{t(lang, 'વધુ (25–29.9)', 'Overweight (25–29.9)')}</span>
                <span>{t(lang, 'કાળજી (30+)', 'Obesity (30+)')}</span>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/15 space-y-2.5 text-sm">
              <p className="text-white/90 leading-relaxed">
                {bmiValue > 0 ? bmiCategoryLabels[bmiCat].guidance[lang] : ''}
              </p>
              <p className="text-xs text-[#E5C98E] font-mono tabular-nums">
                {t(
                  lang,
                  `સંતુલિત વજન અંદાજ: ${range.minKg} kg – ${range.maxKg} kg (${resolvedHeightCm.toFixed(0)} cm ઊંચાઈ માટે)`,
                  `Healthy reference range: ${range.minKg} kg – ${range.maxKg} kg at ${resolvedHeightCm.toFixed(0)} cm`
                )}
              </p>
            </div>
          </div>

          <p className="mt-5 text-[11px] text-white/65">
            {t(
              lang,
              'નોંધ: BMI માત્ર સામાન્ય સ્વાસ્થ્ય જાગૃતિ માટેનો સૂચક છે — તબીબી નિદાન નથી.',
              'Note: BMI is an awareness guideline only and not a medical diagnosis.'
            )}
          </p>
        </div>
      </div>

      {/* BMI History Trend Chart */}
      {chartData.length >= 2 && (
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6">
          <h3 className="text-base font-semibold text-[#0E3B2E] mb-4">
            {t(lang, 'BMI અને વજન ટ્રેન્ડ', 'BMI & Weight Trend')}
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={chartData} margin={{top: 8, right: 16, left: -16, bottom: 0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEA" vertical={false} />
              <XAxis dataKey="date" tick={{fontSize: 11, fill: '#4C6158'}} axisLine={false} tickLine={false} />
              <YAxis domain={['auto', 'auto']} tick={{fontSize: 11, fill: '#4C6158'}} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{backgroundColor: '#FFFFFF', borderColor: '#E0E7E3', borderRadius: '12px', fontSize: '12px'}}
              />
              <Line type="monotone" dataKey="bmi" name="BMI" stroke="#0E3B2E" strokeWidth={2.5} dot={{r: 4, fill: '#0E3B2E'}} />
              <Line type="monotone" dataKey="weight" name="Weight (kg)" stroke="#C6A15B" strokeWidth={2} dot={{r: 3.5, fill: '#C6A15B'}} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Date-Wise BMI History Table */}
      <div className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
          <h3 className="text-base font-semibold text-[#0E3B2E]">
            {t(lang, 'તારીખ મુજબ BMI ઇતિહાસ', 'Date-Wise BMI Records')} ({userHistory.length})
          </h3>
          <div className="flex items-center gap-2.5">
            <input
              type="text"
              value={searchDate}
              onChange={(e) => setSearchDate(e.target.value)}
              placeholder={t(lang, 'તારીખ / નોંધ શોધો...', 'Filter date or note...')}
              className="rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3 py-2 text-xs focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[40px] w-44 sm:w-52"
            />
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={userHistory.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E0E7E3] px-3.5 py-2 text-xs font-medium text-[#0E3B2E] hover:bg-[#F6F8F6] disabled:opacity-50 min-h-[40px] whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
          </div>
        </div>

        {userHistory.length === 0 ? (
          <div className="py-10 text-center bg-[#F6F8F6] rounded-xl text-sm text-[#4C6158]">
            {t(lang, 'હજુ કોઈ BMI રેકોર્ડ સેવ થયેલ નથી.', 'No BMI records logged yet.')}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E0E7E3] text-xs font-medium text-[#4C6158]">
                  <th className="py-2.5 pr-4">{t(lang, 'તારીખ', 'Date')}</th>
                  <th className="py-2.5 px-3 text-right">{t(lang, 'ઊંચાઈ', 'Height')}</th>
                  <th className="py-2.5 px-3 text-right">{t(lang, 'વજન', 'Weight')}</th>
                  <th className="py-2.5 px-3 text-right">BMI</th>
                  <th className="py-2.5 px-3">{t(lang, 'શ્રેણી', 'Category')}</th>
                  <th className="py-2.5 px-3">{t(lang, 'નોંધ', 'Note')}</th>
                  <th className="py-2.5 pl-3 text-right">{t(lang, 'કાઢો', 'Action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEEA]">
                {userHistory.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#F6F8F6]/60">
                    <td className="py-3 pr-4 whitespace-nowrap text-[#11241D] tabular-nums">
                      {formatDateDisplay(rec.date, lang)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#4C6158] whitespace-nowrap">
                      {rec.heightCm} cm
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-[#11241D] whitespace-nowrap">
                      {rec.weightKg} kg
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#0E3B2E]">
                      {rec.bmi.toFixed(1)}
                    </td>
                    <td className={`py-3 px-3 text-xs font-medium whitespace-nowrap ${bmiCategoryLabels[rec.category].colorClass}`}>
                      {bmiCategoryLabels[rec.category].label[lang]}
                    </td>
                    <td className="py-3 px-3 text-xs text-[#4C6158] max-w-[220px] truncate">
                      {rec.note || '—'}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          deleteBMIRecord(rec.id);
                          notify(t(lang, 'રેકોર્ડ કાઢી નાખવામાં આવ્યો.', 'Record removed.'));
                        }}
                        className="p-2 rounded-lg text-[#4C6158] hover:text-[#9F2D20] hover:bg-[#FDF2F0] transition-colors cursor-pointer"
                        aria-label="Delete record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
