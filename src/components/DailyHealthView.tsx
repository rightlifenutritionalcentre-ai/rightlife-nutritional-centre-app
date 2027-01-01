import React, {useMemo, useState} from 'react';
import {Download, Droplets, Edit3, Plus, Save, Trash2} from 'lucide-react';
import {ACTIVITY_TYPES} from '../data/content';
import {useApp} from './AppContext';
import {t} from '../i18n';
import type {DailyHealthRecord} from '../types';
import {formatDateDisplay, getTodayISO} from '../utils/bmi';
import {downloadCSV} from '../utils/export';

export const DailyHealthView: React.FC = () => {
  const {db, currentUser, lang, upsertDailyRecord, deleteDailyRecord, notify} = useApp();
  const isAdmin = currentUser?.role === 'admin';
  const clients = useMemo(() => (db ? db.users.filter((u) => u.role === 'client') : []), [db]);

  const [selectedUserId, setSelectedUserId] = useState<string>(() => {
    if (isAdmin && clients[0]) return clients[0].id;
    return currentUser?.id || '';
  });

  const targetUser = db?.users.find((u) => u.id === selectedUserId) || currentUser;

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [date, setDate] = useState(getTodayISO());
  const [waterLiters, setWaterLiters] = useState(2.5);
  const [sleepHours, setSleepHours] = useState(7.5);
  const [sleepQuality, setSleepQuality] = useState<DailyHealthRecord['sleepQuality']>('good');
  const [activityType, setActivityType] = useState(ACTIVITY_TYPES[lang][0]);
  const [activityMinutes, setActivityMinutes] = useState(30);
  const [foodHabits, setFoodHabits] = useState('');
  const [awarenessNotes, setAwarenessNotes] = useState('');
  const [dailyProgress, setDailyProgress] = useState(80);

  const userLogs = useMemo(() => {
    if (!db || !targetUser) return [];
    return db.dailyRecords
      .filter((r) => r.userId === targetUser.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [db, targetUser]);

  const weeklySummary = useMemo(() => {
    const recent = userLogs.slice(0, 7);
    if (recent.length === 0) return {avgWater: 0, avgSleep: 0, totalMinutes: 0, avgProgress: 0};
    return {
      avgWater: Number((recent.reduce((s, r) => s + r.waterLiters, 0) / recent.length).toFixed(1)),
      avgSleep: Number((recent.reduce((s, r) => s + r.sleepHours, 0) / recent.length).toFixed(1)),
      totalMinutes: recent.reduce((s, r) => s + r.activityMinutes, 0),
      avgProgress: Math.round(recent.reduce((s, r) => s + r.dailyProgress, 0) / recent.length),
    };
  }, [userLogs]);

  if (!db || !currentUser || !targetUser) return null;

  const resetForm = () => {
    setEditingId(undefined);
    setDate(getTodayISO());
    setWaterLiters(2.5);
    setSleepHours(7.5);
    setSleepQuality('good');
    setActivityType(ACTIVITY_TYPES[lang][0]);
    setActivityMinutes(30);
    setFoodHabits('');
    setAwarenessNotes('');
    setDailyProgress(80);
  };

  const handleEdit = (rec: DailyHealthRecord) => {
    setEditingId(rec.id);
    setDate(rec.date);
    setWaterLiters(rec.waterLiters);
    setSleepHours(rec.sleepHours);
    setSleepQuality(rec.sleepQuality);
    setActivityType(rec.activityType);
    setActivityMinutes(rec.activityMinutes);
    setFoodHabits(rec.foodHabits);
    setAwarenessNotes(rec.awarenessNotes);
    setDailyProgress(rec.dailyProgress);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    upsertDailyRecord({
      id: editingId,
      userId: targetUser.id,
      date,
      waterLiters: Number(waterLiters),
      sleepHours: Number(sleepHours),
      sleepQuality,
      activityType,
      activityMinutes: Number(activityMinutes),
      foodHabits: foodHabits.trim(),
      awarenessNotes: awarenessNotes.trim(),
      dailyProgress: Number(dailyProgress),
    });
    notify(
      editingId
        ? t(lang, 'દૈનિક રેકોર્ડ અપડેટ થઈ ગયો.', 'Daily record updated.')
        : t(lang, 'દૈનિક સ્વાસ્થ્ય રેકોર્ડ સેવ થઈ ગયો.', 'Daily health record saved.')
    );
    resetForm();
  };

  const handleExport = () => {
    downloadCSV(
      `daily-health-${targetUser.name.toLowerCase().replace(/\s+/g, '-')}.csv`,
      ['Date', 'Client', 'Water (L)', 'Sleep (hrs)', 'Sleep Quality', 'Activity', 'Minutes', 'Food Habits', 'Awareness Notes', 'Daily Progress (%)'],
      userLogs.map((r) => [
        r.date,
        targetUser.name,
        r.waterLiters,
        r.sleepHours,
        r.sleepQuality,
        r.activityType,
        r.activityMinutes,
        r.foodHabits,
        r.awarenessNotes,
        r.dailyProgress,
      ])
    );
    notify(t(lang, 'દૈનિક રેકોર્ડ CSV ડાઉનલોડ થઈ.', 'Daily health records exported.'));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[#0E3B2E]">
            {t(lang, 'દૈનિક સ્વાસ્થ્ય રેકોર્ડ', 'Daily Health Records')}
          </h1>
          <p className="text-sm text-[#4C6158] mt-1">
            {t(
              lang,
              'પાણી, ઊંઘ, શારીરિક પ્રવૃત્તિ, ખોરાકની આદતો અને દૈનિક પ્રગતિ નોંધો.',
              'Record daily water intake, sleep, movement, food habits, and progress.'
            )}
          </p>
        </div>

        {isAdmin && clients.length > 0 && (
          <select
            value={targetUser.id}
            onChange={(e) => {
              setSelectedUserId(e.target.value);
              resetForm();
            }}
            className="w-full sm:w-56 rounded-xl border border-[#E0E7E3] bg-white px-3.5 py-2.5 text-sm font-medium text-[#0E3B2E] min-h-[44px]"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value={currentUser.id}>{currentUser.name} (Admin)</option>
          </select>
        )}
      </div>

      {/* 7-Day Averages Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'સરેરાશ પાણી', 'Avg Water Intake')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">
            {weeklySummary.avgWater} L
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'સરેરાશ ઊંઘ', 'Avg Sleep')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">
            {weeklySummary.avgSleep} h
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'કુલ પ્રવૃત્તિ (છેલ્લા 7)', 'Activity (Last 7)')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#0E3B2E]">
            {weeklySummary.totalMinutes} min
          </p>
        </div>
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4">
          <p className="text-xs text-[#4C6158]">{t(lang, 'દૈનિક પ્રગતિ સરેરાશ', 'Avg Daily Progress')}</p>
          <p className="mt-1.5 text-2xl font-semibold font-mono tabular-nums text-[#8F6E2E]">
            {weeklySummary.avgProgress}%
          </p>
        </div>
      </div>

      {/* Entry Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#0E3B2E]">
            {editingId ? t(lang, 'રેકોર્ડ સુધારો', 'Edit Daily Record') : t(lang, 'નવો દૈનિક રેકોર્ડ ઉમેરો', 'Log Daily Record')}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-medium text-[#4C6158] hover:text-[#0E3B2E] cursor-pointer"
            >
              {t(lang, 'રદ કરો', 'Cancel edit')}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'તારીખ', 'Date')}
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'પાણીનું પ્રમાણ (Liters)', 'Daily Water Intake (L)')}
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.1"
                min={0}
                max={12}
                value={waterLiters}
                onChange={(e) => setWaterLiters(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
              />
              <button
                type="button"
                onClick={() => setWaterLiters((w) => Number(Math.min(12, w + 0.25).toFixed(2)))}
                className="inline-flex items-center gap-1 rounded-xl border border-[#C6A15B]/50 bg-[#F7F1E3] px-3 py-2.5 text-xs font-semibold text-[#0E3B2E] whitespace-nowrap min-h-[44px] cursor-pointer"
                title="+1 Glass (250ml)"
              >
                <Droplets className="w-3.5 h-3.5 text-[#8F6E2E]" />
                +0.25L
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'ઊંઘ (કલાક)', 'Sleep Hours')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.5"
                min={0}
                max={16}
                value={sleepHours}
                onChange={(e) => setSleepHours(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3 py-2.5 text-sm font-mono tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
              />
              <select
                value={sleepQuality}
                onChange={(e) => setSleepQuality(e.target.value as DailyHealthRecord['sleepQuality'])}
                className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-2.5 py-2.5 text-xs focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
              >
                <option value="good">{t(lang, 'સારી ઊંઘ', 'Good')}</option>
                <option value="average">{t(lang, 'સામાન્ય', 'Average')}</option>
                <option value="low">{t(lang, 'ઓછી', 'Low')}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'શારીરિક પ્રવૃત્તિ', 'Physical Activity')}
            </label>
            <select
              value={activityType}
              onChange={(e) => setActivityType(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
            >
              {ACTIVITY_TYPES[lang].map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'પ્રવૃત્તિ સમય (મિનિટ)', 'Duration (minutes)')}
            </label>
            <input
              type="number"
              min={0}
              max={300}
              value={activityMinutes}
              onChange={(e) => setActivityMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums focus:border-[#0E3B2E] focus:bg-white focus:outline-none min-h-[44px]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, `દૈનિક પ્રગતિ (${dailyProgress}%)`, `Daily Health Progress (${dailyProgress}%)`)}
            </label>
            <div className="flex items-center gap-3 min-h-[44px]">
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={dailyProgress}
                onChange={(e) => setDailyProgress(Number(e.target.value))}
                className="flex-1 accent-[#0E3B2E]"
              />
              <span className="font-mono tabular-nums text-sm font-semibold text-[#0E3B2E] w-10 text-right">
                {dailyProgress}%
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'દૈનિક ખોરાકની આદતો', 'Daily Food Habits')}
            </label>
            <textarea
              rows={2}
              value={foodHabits}
              onChange={(e) => setFoodHabits(e.target.value)}
              placeholder={t(
                lang,
                'નાસ્તો, બપોરનું ભોજન, સાંજનો નાસ્તો, રાત્રિભોજન...',
                'Breakfast, lunch, snacks, dinner notes...'
              )}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'સ્વાસ્થ્ય જાગૃતિ નોંધો', 'Health Awareness Notes')}
            </label>
            <textarea
              rows={2}
              value={awarenessNotes}
              onChange={(e) => setAwarenessNotes(e.target.value)}
              placeholder={t(
                lang,
                'ઊર્જાનું સ્તર, મૂડ, અથવા ખાસ અવલોકન...',
                'Energy level, mood, or personal reflections...'
              )}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm focus:border-[#0E3B2E] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-3 text-sm font-medium text-white hover:bg-[#165241] transition-colors min-h-[46px] cursor-pointer"
          >
            {editingId ? <Save className="w-4 h-4 text-[#C6A15B]" /> : <Plus className="w-4 h-4 text-[#C6A15B]" />}
            {editingId ? t(lang, 'ફેરફાર સેવ કરો', 'Update Record') : t(lang, 'રેકોર્ડ સેવ કરો', 'Save Daily Record')}
          </button>
        </div>
      </form>

      {/* Date-Wise History List */}
      <div className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-semibold text-[#0E3B2E]">
            {t(lang, 'સચવાયેલા દૈનિક રેકોર્ડ્સ', 'Saved Daily History')} ({userLogs.length})
          </h3>
          <button
            type="button"
            onClick={handleExport}
            disabled={userLogs.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E0E7E3] px-3.5 py-2 text-xs font-medium text-[#0E3B2E] hover:bg-[#F6F8F6] disabled:opacity-50 min-h-[40px] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>

        {userLogs.length === 0 ? (
          <div className="py-10 text-center bg-[#F6F8F6] rounded-xl text-sm text-[#4C6158]">
            {t(lang, 'હજુ સુધી કોઈ દૈનિક રેકોર્ડ નોંધાયેલ નથી.', 'No daily health records saved yet.')}
          </div>
        ) : (
          <div className="divide-y divide-[#E8EEEA]">
            {userLogs.map((rec) => (
              <div key={rec.id} className="py-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <span className="font-semibold text-[#0E3B2E] tabular-nums">
                      {formatDateDisplay(rec.date, lang)}
                    </span>
                    <span className="text-[#4C6158] font-mono tabular-nums text-xs">
                      {rec.waterLiters}L {t(lang, 'પાણી', 'water')} · {rec.sleepHours}h {t(lang, 'ઊંઘ', 'sleep')} · {rec.activityMinutes}m {rec.activityType}
                    </span>
                    <span className="text-xs font-semibold font-mono tabular-nums text-[#8F6E2E]">
                      {rec.dailyProgress}%
                    </span>
                  </div>
                  {rec.foodHabits && (
                    <p className="text-xs text-[#11241D]">
                      <span className="font-medium text-[#4C6158]">{t(lang, 'ખોરાક: ', 'Food: ')}</span>
                      {rec.foodHabits}
                    </p>
                  )}
                  {rec.awarenessNotes && (
                    <p className="text-xs text-[#4C6158]">{rec.awarenessNotes}</p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit(rec)}
                    className="p-2 rounded-lg text-[#4C6158] hover:text-[#0E3B2E] hover:bg-[#EBF1EE] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
                    aria-label="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteDailyRecord(rec.id);
                      notify(t(lang, 'રેકોર્ડ કાઢી નાખવામાં આવ્યો.', 'Daily record deleted.'));
                    }}
                    className="p-2 rounded-lg text-[#4C6158] hover:text-[#9F2D20] hover:bg-[#FDF2F0] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
                    aria-label="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
