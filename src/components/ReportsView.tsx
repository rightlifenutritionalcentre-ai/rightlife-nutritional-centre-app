import React, {useMemo, useRef, useState} from 'react';
import {Download, Printer, Upload} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {useApp} from './AppContext';
import {bmiCategoryLabels, periodLabels, t} from '../i18n';
import type {ReportPeriod} from '../types';
import {formatDateDisplay, getDateRangeForPeriod, getDaysAgoISO, getTodayISO} from '../utils/bmi';
import {downloadCSV, downloadJSONBackup, validateImportedBackup} from '../utils/export';

const PERIODS: ReportPeriod[] = ['daily', 'weekly', 'monthly', 'quarterly', 'yearly', 'custom'];

export const ReportsView: React.FC = () => {
  const {db, currentUser, lang, importDatabase, notify} = useApp();
  const isAdmin = currentUser?.role === 'admin';
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [period, setPeriod] = useState<ReportPeriod>('monthly');
  const [reportTab, setReportTab] = useState<'overview' | 'bmi' | 'daily'>('overview');
  const [clientFilter, setClientFilter] = useState<string>(isAdmin ? 'all' : currentUser?.id || '');
  const [customFrom, setCustomFrom] = useState<string>(getDaysAgoISO(30));
  const [customTo, setCustomTo] = useState<string>(getTodayISO());

  const clients = useMemo(() => (db ? db.users.filter((u) => u.role === 'client') : []), [db]);
  const range = getDateRangeForPeriod(period, customFrom, customTo);

  const scopedData = useMemo(() => {
    if (!db || !currentUser) return {bmi: [], daily: [], appts: []};
    const matchUser = (uid: string) =>
      isAdmin ? clientFilter === 'all' || uid === clientFilter : uid === currentUser.id;
    const matchDate = (d: string) => d >= range.from && d <= range.to;

    return {
      bmi: db.bmiRecords
        .filter((r) => matchUser(r.userId) && matchDate(r.date))
        .sort((a, b) => a.date.localeCompare(b.date)),
      daily: db.dailyRecords
        .filter((r) => matchUser(r.userId) && matchDate(r.date))
        .sort((a, b) => a.date.localeCompare(b.date)),
      appts: db.appointments
        .filter((a) => matchUser(a.userId) && matchDate(a.date))
        .sort((a, b) => b.date.localeCompare(a.date)),
    };
  }, [db, currentUser, isAdmin, clientFilter, range.from, range.to]);

  if (!db || !currentUser) return null;

  const userNameMap = new Map(db.users.map((u) => [u.id, u.name]));

  const avgBmi =
    scopedData.bmi.length > 0
      ? (scopedData.bmi.reduce((s, r) => s + r.bmi, 0) / scopedData.bmi.length).toFixed(1)
      : '—';
  const avgWater =
    scopedData.daily.length > 0
      ? (scopedData.daily.reduce((s, r) => s + r.waterLiters, 0) / scopedData.daily.length).toFixed(1)
      : '—';
  const avgSleep =
    scopedData.daily.length > 0
      ? (scopedData.daily.reduce((s, r) => s + r.sleepHours, 0) / scopedData.daily.length).toFixed(1)
      : '—';
  const totalActivityMin = scopedData.daily.reduce((s, r) => s + r.activityMinutes, 0);

  const bmiChart = scopedData.bmi.map((r) => ({
    date: r.date.slice(5),
    bmi: r.bmi,
    weight: r.weightKg,
  }));

  const habitChart = scopedData.daily.map((r) => ({
    date: r.date.slice(5),
    water: r.waterLiters,
    sleep: r.sleepHours,
  }));

  const handleExportReportCsv = () => {
    if (reportTab === 'bmi') {
      downloadCSV(
        `rr-bmi-report-${period}.csv`,
        ['Date', 'Client', 'Height (cm)', 'Weight (kg)', 'BMI', 'Category', 'Note'],
        scopedData.bmi.map((r) => [
          r.date,
          userNameMap.get(r.userId) || 'Client',
          r.heightCm,
          r.weightKg,
          r.bmi,
          bmiCategoryLabels[r.category].label.en,
          r.note,
        ])
      );
    } else {
      downloadCSV(
        `rr-wellness-report-${period}.csv`,
        ['Date', 'Client', 'Water (L)', 'Sleep (hrs)', 'Activity', 'Minutes', 'Progress (%)', 'Food Habits', 'Notes'],
        scopedData.daily.map((r) => [
          r.date,
          userNameMap.get(r.userId) || 'Client',
          r.waterLiters,
          r.sleepHours,
          r.activityType,
          r.activityMinutes,
          r.dailyProgress,
          r.foodHabits,
          r.awarenessNotes,
        ])
      );
    }
    notify(t(lang, 'રિપોર્ટ CSV ડાઉનલોડ થયો.', 'Filtered report exported to CSV.'));
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const validated = validateImportedBackup(parsed);
        if (!validated) {
          notify(t(lang, 'અમાન્ય બેકઅપ ફાઇલ.', 'Invalid backup JSON file.'), 'error');
          return;
        }
        importDatabase(validated);
        notify(t(lang, 'બેકઅપ સફળતાપૂર્વક રીસ્ટોર થયો.', 'Backup restored successfully.'));
      } catch {
        notify(t(lang, 'ફાઇલ વાંચી શકાઈ નથી.', 'Could not read backup file.'), 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[#0E3B2E]">
            {t(lang, 'રિપોર્ટ્સ અને વિશ્લેષણ', 'Reports & Analytics')}
          </h1>
          <p className="text-sm text-[#4C6158] mt-1 tabular-nums">
            {formatDateDisplay(range.from, lang)} — {formatDateDisplay(range.to, lang)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E0E7E3] bg-white px-3.5 py-2 text-xs font-medium text-[#0E3B2E] hover:bg-[#F6F8F6] min-h-[40px] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            {t(lang, 'પ્રિન્ટ / PDF', 'Print / PDF')}
          </button>
          <button
            type="button"
            onClick={handleExportReportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E0E7E3] bg-white px-3.5 py-2 text-xs font-medium text-[#0E3B2E] hover:bg-[#F6F8F6] min-h-[40px] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          {isAdmin && (
            <>
              <button
                type="button"
                onClick={() => {
                  downloadJSONBackup(db);
                  notify(t(lang, 'સંપૂર્ણ JSON બેકઅપ ડાઉનલોડ થયો.', 'Full JSON backup downloaded.'));
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0E3B2E] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#165241] min-h-[40px] cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#C6A15B]" />
                {t(lang, 'JSON બેકઅપ', 'Backup JSON')}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6A15B]/50 bg-[#F7F1E3] px-3.5 py-2 text-xs font-medium text-[#0E3B2E] hover:bg-[#EFE4CC] min-h-[40px] cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 text-[#8F6E2E]" />
                {t(lang, 'રીસ્ટોર', 'Restore')}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </>
          )}
        </div>
      </div>

      {/* Period Filter & Client Filter */}
      <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4 space-y-3.5 print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          {PERIODS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-colors min-h-[38px] cursor-pointer ${
                period === p
                  ? 'bg-[#0E3B2E] text-white'
                  : 'bg-[#F6F8F6] text-[#4C6158] hover:text-[#0E3B2E]'
              }`}
            >
              {periodLabels[p][lang]}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {period === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3 py-2 text-xs font-mono tabular-nums min-h-[40px]"
              />
              <span className="text-xs text-[#4C6158]">→</span>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3 py-2 text-xs font-mono tabular-nums min-h-[40px]"
              />
            </div>
          )}

          {isAdmin && (
            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value)}
              className="rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2 text-xs font-medium text-[#0E3B2E] min-h-[40px] sm:w-56"
            >
              <option value="all">{t(lang, 'બધા ક્લાયન્ટ્સ', 'All Clients')}</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex items-center p-1 rounded-xl bg-[#F6F8F6] border border-[#E0E7E3] sm:ml-auto">
            {(['overview', 'bmi', 'daily'] as const).map((rt) => (
              <button
                key={rt}
                type="button"
                onClick={() => setReportTab(rt)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer ${
                  reportTab === rt ? 'bg-white text-[#0E3B2E] shadow-xs' : 'text-[#4C6158]'
                }`}
              >
                {rt === 'overview'
                  ? t(lang, 'સારાંશ', 'Overview')
                  : rt === 'bmi'
                  ? t(lang, 'BMI રિપોર્ટ', 'BMI History')
                  : t(lang, 'દૈનિક રિપોર્ટ', 'Daily Health')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'સરેરાશ BMI', 'Avg BMI')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">{avgBmi}</p>
          <p className="text-[11px] text-[#4C6158]">{scopedData.bmi.length} {t(lang, 'નોંધો', 'entries')}</p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'સરેરાશ પાણી', 'Avg Water')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">
            {avgWater === '—' ? '—' : `${avgWater} L`}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'સરેરાશ ઊંઘ', 'Avg Sleep')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">
            {avgSleep === '—' ? '—' : `${avgSleep} h`}
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'કુલ પ્રવૃત્તિ સમય', 'Total Activity')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#8F6E2E]">
            {totalActivityMin} m
          </p>
        </div>
      </div>

      {/* Charts */}
      {reportTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-white border border-[#E0E7E3] p-5">
            <h3 className="text-sm font-semibold text-[#0E3B2E] mb-4">
              {t(lang, 'BMI અને વજન ટ્રેન્ડ', 'BMI & Weight Trend')}
            </h3>
            {bmiChart.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center bg-[#F6F8F6] rounded-xl text-xs text-[#4C6158]">
                {t(lang, 'પસંદ કરેલ સમયગાળામાં કોઈ BMI ડેટા નથી.', 'No BMI entries in selected range.')}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={bmiChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEA" vertical={false} />
                  <XAxis dataKey="date" tick={{fontSize: 11, fill: '#4C6158'}} />
                  <YAxis domain={['auto', 'auto']} tick={{fontSize: 11, fill: '#4C6158'}} />
                  <Tooltip />
                  <Line type="monotone" dataKey="bmi" name="BMI" stroke="#0E3B2E" strokeWidth={2.2} />
                  <Line type="monotone" dataKey="weight" name="Weight (kg)" stroke="#C6A15B" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-[#E0E7E3] p-5">
            <h3 className="text-sm font-semibold text-[#0E3B2E] mb-4">
              {t(lang, 'પાણી (L) અને ઊંઘ (hrs)', 'Water (L) & Sleep (hrs)')}
            </h3>
            {habitChart.length === 0 ? (
              <div className="h-[220px] flex items-center justify-center bg-[#F6F8F6] rounded-xl text-xs text-[#4C6158]">
                {t(lang, 'પસંદ કરેલ સમયગાળામાં કોઈ દૈનિક ડેટા નથી.', 'No daily records in selected range.')}
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={habitChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEA" vertical={false} />
                  <XAxis dataKey="date" tick={{fontSize: 11, fill: '#4C6158'}} />
                  <YAxis tick={{fontSize: 11, fill: '#4C6158'}} />
                  <Tooltip />
                  <Bar dataKey="water" name="Water (L)" fill="#0E3B2E" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sleep" name="Sleep (hrs)" fill="#C6A15B" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}

      {/* Detailed Data Table */}
      <div className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6">
        <h3 className="text-base font-semibold text-[#0E3B2E] mb-4">
          {reportTab === 'bmi'
            ? t(lang, 'BMI ઇતિહાસ રિપોર્ટ', 'BMI History Report')
            : t(lang, 'દૈનિક સ્વાસ્થ્ય રિપોર્ટ', 'Daily Wellness Report')}
        </h3>

        {reportTab === 'bmi' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E0E7E3] text-xs text-[#4C6158]">
                  <th className="py-2 pr-3">{t(lang, 'તારીખ', 'Date')}</th>
                  <th className="py-2 px-3">{t(lang, 'ક્લાયન્ટ', 'Client')}</th>
                  <th className="py-2 px-3 text-right">{t(lang, 'વજન', 'Weight')}</th>
                  <th className="py-2 px-3 text-right">BMI</th>
                  <th className="py-2 pl-3">{t(lang, 'શ્રેણી', 'Category')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEEA]">
                {scopedData.bmi.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-xs text-[#4C6158]">
                      {t(lang, 'પસંદ કરેલ સમયગાળામાં કોઈ BMI રેકોર્ડ નથી.', 'No BMI records in this period.')}
                    </td>
                  </tr>
                ) : (
                  scopedData.bmi.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 tabular-nums whitespace-nowrap">{formatDateDisplay(r.date, lang)}</td>
                      <td className="py-2.5 px-3">{userNameMap.get(r.userId) || 'Client'}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{r.weightKg} kg</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#0E3B2E]">{r.bmi.toFixed(1)}</td>
                      <td className={`py-2.5 pl-3 text-xs font-medium ${bmiCategoryLabels[r.category].colorClass}`}>
                        {bmiCategoryLabels[r.category].label[lang]}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E0E7E3] text-xs text-[#4C6158]">
                  <th className="py-2 pr-3">{t(lang, 'તારીખ', 'Date')}</th>
                  <th className="py-2 px-3">{t(lang, 'ક્લાયન્ટ', 'Client')}</th>
                  <th className="py-2 px-3 text-right">{t(lang, 'પાણી', 'Water')}</th>
                  <th className="py-2 px-3 text-right">{t(lang, 'ઊંઘ', 'Sleep')}</th>
                  <th className="py-2 px-3">{t(lang, 'પ્રવૃત્તિ', 'Activity')}</th>
                  <th className="py-2 pl-3 text-right">{t(lang, 'પ્રગતિ', 'Progress')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EEEA]">
                {scopedData.daily.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 tabular-nums whitespace-nowrap">{formatDateDisplay(r.date, lang)}</td>
                    <td className="py-2.5 px-3">{userNameMap.get(r.userId) || 'Client'}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{r.waterLiters} L</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{r.sleepHours} h</td>
                    <td className="py-2.5 px-3 text-xs text-[#4C6158]">{r.activityType} ({r.activityMinutes}m)</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums font-semibold text-[#8F6E2E]">
                      {r.dailyProgress}%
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
