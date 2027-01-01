import React, {useMemo, useState} from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronRight,
  MessageCircle,
  RefreshCw,
  Scale,
  Users,
} from 'lucide-react';
import {Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {ASSETS, DAILY_TIPS} from '../data/content';
import {useApp} from './AppContext';
import {appointmentStatusLabels, bmiCategoryLabels, t} from '../i18n';
import {buildWhatsAppUrl, calculateBMI, formatDateDisplay, getBMICategory, getTodayISO} from '../utils/bmi';

export const DashboardView: React.FC = () => {
  const {db, currentUser, lang, setActiveSection} = useApp();
  const [tipIndex, setTipIndex] = useState(0);
  const [heroError, setHeroError] = useState(false);

  const isAdmin = currentUser?.role === 'admin';
  const today = getTodayISO();

  const stats = useMemo(() => {
    if (!db || !currentUser) return null;
    const clients = db.users.filter((u) => u.role === 'client');
    const scopedBmi = isAdmin ? db.bmiRecords : db.bmiRecords.filter((r) => r.userId === currentUser.id);
    const scopedDaily = isAdmin ? db.dailyRecords : db.dailyRecords.filter((r) => r.userId === currentUser.id);
    const scopedAppts = isAdmin ? db.appointments : db.appointments.filter((a) => a.userId === currentUser.id);

    const upcomingAppts = scopedAppts
      .filter((a) => a.date >= today && a.status !== 'cancelled' && a.status !== 'completed')
      .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

    const latestUserBmi = db.bmiRecords
      .filter((r) => r.userId === currentUser.id)
      .sort((a, b) => b.date.localeCompare(a.date))[0];

    const fallbackBmi = calculateBMI(currentUser.heightCm, currentUser.weightKg);
    const myBmiValue = latestUserBmi?.bmi ?? fallbackBmi;
    const myBmiCat = getBMICategory(myBmiValue);

    const avgBmiClients =
      clients.length > 0
        ? Number(
            (
              clients.reduce((sum, c) => sum + calculateBMI(c.heightCm, c.weightKg), 0) /
              clients.length
            ).toFixed(1)
          )
        : 0;

    const todayDaily = scopedDaily.filter((r) => r.date === today);
    const myTodayDaily = db.dailyRecords.find((r) => r.userId === currentUser.id && r.date === today);

    // Trend chart data (last 8 entries)
    const chartSource = (isAdmin ? db.bmiRecords : scopedBmi)
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-10)
      .map((r) => ({
        date: r.date.slice(5),
        bmi: r.bmi,
        weight: r.weightKg,
      }));

    return {
      totalClients: clients.length,
      totalBmiRecords: scopedBmi.length,
      totalDailyRecords: scopedDaily.length,
      todayLogsCount: todayDaily.length,
      upcomingAppts,
      myBmiValue,
      myBmiCat,
      avgBmiClients,
      myTodayDaily,
      chartSource,
    };
  }, [db, currentUser, isAdmin, today]);

  if (!db || !currentUser || !stats) return null;

  const tip = DAILY_TIPS[tipIndex % DAILY_TIPS.length];
  const whatsappUrl = buildWhatsAppUrl(
    db.settings.whatsappNumber,
    `${db.settings.whatsappMessage} (${currentUser.name})`
  );

  const quickActions = [
    {
      id: 'bmi' as const,
      icon: Scale,
      title: t(lang, 'BMI કેલ્ક્યુલેટર', 'BMI Calculator'),
      desc: t(lang, 'ઊંચાઈ-વજનથી BMI ગણો', 'Calculate & save BMI'),
    },
    {
      id: 'daily' as const,
      icon: Activity,
      title: t(lang, 'દૈનિક રેકોર્ડ', 'Daily Health Log'),
      desc: t(lang, 'પાણી, ઊંઘ અને પ્રવૃત્તિ', 'Water, sleep & activity'),
    },
    {
      id: 'nutrition' as const,
      icon: BookOpen,
      title: t(lang, 'પોષણ માર્ગદર્શન', 'Nutrition Guidance'),
      desc: t(lang, 'આહાર અને જીવનશૈલી માહિતી', 'Diet & wellness articles'),
    },
    {
      id: 'appointments' as const,
      icon: CalendarDays,
      title: t(lang, 'એપોઇન્ટમેન્ટ', 'Appointments'),
      desc: t(lang, 'તારીખ અને સમય બુક કરો', 'Book & track sessions'),
    },
    {
      id: 'reports' as const,
      icon: BarChart3,
      title: t(lang, 'રિપોર્ટ્સ અને વિશ્લેષણ', 'Reports & Analytics'),
      desc: t(lang, 'દૈનિક થી વાર્ષિક રિપોર્ટ', 'Daily to yearly exports'),
    },
    ...(isAdmin
      ? [
          {
            id: 'clients' as const,
            icon: Users,
            title: t(lang, 'ક્લાયન્ટ મેનેજમેન્ટ', 'Client Management'),
            desc: t(lang, 'બધા ક્લાયન્ટ અને ઇતિહાસ', 'Search, edit & review'),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Editorial Hero */}
      <section className="relative rounded-2xl overflow-hidden bg-[#0E3B2E] min-h-[190px] sm:min-h-[210px] flex items-end p-6 sm:p-8">
        {!heroError && (
          <img
            src={ASSETS.heroSanctuary}
            alt="RR Wellness Team"
            referrerPolicy="no-referrer"
            onError={() => setHeroError(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#09261E] via-[#0E3B2E]/85 to-[#0E3B2E]/35" />

        <div className="relative z-10 w-full flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#E5C98E]">
              {isAdmin
                ? t(lang, 'RR Wellness Team · એડમિન ડેશબોર્ડ', 'RR Wellness Team · Admin Console')
                : t(lang, 'RR Wellness Team · મારું વેલનેસ પ્રોફાઇલ', 'RR Wellness Team · Personal Workspace')}
            </p>
            <h1 className="mt-2 font-[var(--font-display)] text-2xl sm:text-3xl font-semibold text-white">
              {t(lang, `નમસ્તે, ${currentUser.name}`, `Welcome, ${currentUser.name}`)}
            </h1>
            <p className="mt-2 text-sm text-white/85">
              {t(
                lang,
                'આજના સ્વાસ્થ્ય રેકોર્ડ, BMI માહિતી અને એપોઇન્ટમેન્ટ એક જ જગ્યાએ સરળતાથી જાળવો.',
                'Keep today’s wellness records, BMI history, and appointments organized in one calm space.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveSection(isAdmin ? 'clients' : 'daily')}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6A15B] px-5 py-3 text-sm font-semibold text-[#09261E] hover:bg-[#D5B575] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
          >
            {isAdmin ? t(lang, 'ક્લાયન્ટ જુઓ', 'Manage Clients') : t(lang, 'આજનો રેકોર્ડ નોંધો', 'Log Today’s Record')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#4C6158]">
            {isAdmin ? t(lang, 'કુલ ક્લાયન્ટ્સ', 'Total Clients') : t(lang, 'મારો વર્તમાન BMI', 'My Current BMI')}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#0E3B2E] font-mono tabular-nums">
            {isAdmin ? stats.totalClients : stats.myBmiValue || '—'}
          </p>
          <p className={`mt-1 text-xs font-medium ${isAdmin ? 'text-[#4C6158]' : bmiCategoryLabels[stats.myBmiCat].colorClass}`}>
            {isAdmin
              ? t(lang, `સરેરાશ BMI: ${stats.avgBmiClients}`, `Avg BMI: ${stats.avgBmiClients}`)
              : bmiCategoryLabels[stats.myBmiCat].label[lang]}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#4C6158]">
            {isAdmin ? t(lang, 'દૈનિક રેકોર્ડ્સ', 'Daily Health Logs') : t(lang, 'આજનું પાણી', 'Water Today')}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#0E3B2E] font-mono tabular-nums">
            {isAdmin
              ? stats.totalDailyRecords
              : stats.myTodayDaily
              ? `${stats.myTodayDaily.waterLiters} L`
              : '0.0 L'}
          </p>
          <p className="mt-1 text-xs text-[#4C6158]">
            {isAdmin
              ? t(lang, `આજે નોંધાયેલ: ${stats.todayLogsCount}`, `Logged today: ${stats.todayLogsCount}`)
              : t(lang, 'લક્ષ્ય: 2.5 – 3.0 L', 'Target: 2.5 – 3.0 L')}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#4C6158]">
            {t(lang, 'આગામી એપોઇન્ટમેન્ટ', 'Upcoming Sessions')}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#0E3B2E] font-mono tabular-nums">
            {stats.upcomingAppts.length}
          </p>
          <p className="mt-1 text-xs text-[#4C6158] truncate">
            {stats.upcomingAppts[0]
              ? `${formatDateDisplay(stats.upcomingAppts[0].date, lang)} · ${stats.upcomingAppts[0].time}`
              : t(lang, 'કોઈ આગામી સત્ર નથી', 'None scheduled')}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-[#E0E7E3] p-4 sm:p-5">
          <p className="text-xs font-medium text-[#4C6158]">
            {isAdmin ? t(lang, 'કુલ BMI રેકોર્ડ', 'Total BMI Entries') : t(lang, 'ગઈ રાતની ઊંઘ', 'Latest Sleep')}
          </p>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold text-[#0E3B2E] font-mono tabular-nums">
            {isAdmin
              ? stats.totalBmiRecords
              : stats.myTodayDaily
              ? `${stats.myTodayDaily.sleepHours}h`
              : '—'}
          </p>
          <p className="mt-1 text-xs text-[#4C6158]">
            {isAdmin
              ? t(lang, 'તારીખ મુજબ સચવાયેલ', 'Date-wise tracked')
              : t(lang, 'લક્ષ્ય: 7 – 8 કલાક', 'Target: 7 – 8 hrs')}
          </p>
        </div>
      </section>

      {/* Main Split: BMI Trend Chart + Daily Health Tip */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h3 className="text-base font-semibold text-[#0E3B2E]">
                {t(lang, 'BMI પ્રગતિ આલેખ', 'BMI Progress Trend')}
              </h3>
              <p className="text-xs text-[#4C6158]">
                {isAdmin
                  ? t(lang, 'તાજેતરના ક્લાયન્ટ BMI રેકોર્ડ્સ', 'Recent recorded BMI entries across clients')
                  : t(lang, 'તમારો તાજેતરનો BMI ફેરફાર', 'Your recent BMI history over time')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('reports')}
              className="text-xs font-medium text-[#8F6E2E] hover:text-[#0E3B2E] inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              {t(lang, 'પૂરો રિપોર્ટ', 'Full Reports')}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex-1 min-h-[220px]">
            {stats.chartSource.length > 0 ? (
              <ResponsiveContainer width="100%" height={230}>
                <AreaChart data={stats.chartSource} margin={{top: 8, right: 12, left: -16, bottom: 0}}>
                  <defs>
                    <linearGradient id="rrForestFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0E3B2E" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0E3B2E" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8EEEA" vertical={false} />
                  <XAxis dataKey="date" tick={{fontSize: 11, fill: '#4C6158'}} axisLine={false} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} tick={{fontSize: 11, fill: '#4C6158'}} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E0E7E3',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="bmi"
                    name="BMI"
                    stroke="#0E3B2E"
                    strokeWidth={2.2}
                    fill="url(#rrForestFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[220px] flex flex-col items-center justify-center text-center bg-[#F6F8F6] rounded-xl px-4">
                <Scale className="w-7 h-7 text-[#8F6E2E] mb-2" />
                <p className="text-sm text-[#4C6158]">
                  {t(lang, 'આલેખ જોવા માટે તમારો પહેલો BMI રેકોર્ડ ઉમેરો.', 'Add your first BMI entry to view trend analytics.')}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Daily Health Tip Spotlight */}
        <div className="lg:col-span-4 rounded-2xl bg-[#F7F1E3] border border-[#C6A15B]/35 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#8F6E2E]">
                {t(lang, 'આજની સ્વાસ્થ્ય ટીપ', 'Daily Health Tip')} · {lang === 'gu' ? tip.focusGu : tip.focusEn}
              </p>
              <button
                type="button"
                onClick={() => setTipIndex((i) => (i + 1) % DAILY_TIPS.length)}
                className="p-2 rounded-lg text-[#0E3B2E] hover:bg-white/60 transition-colors cursor-pointer"
                title={t(lang, 'બીજી ટીપ', 'Next Tip')}
                aria-label="Next Tip"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="mt-4 text-sm sm:text-[15px] leading-relaxed text-[#0E3B2E] font-medium">
              {lang === 'gu' ? tip.textGu : tip.textEn}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-[#C6A15B]/30 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => setActiveSection('nutrition')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] px-4 py-2.5 text-xs font-medium text-white hover:bg-[#165241] transition-colors min-h-[42px] cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#C6A15B]" />
              {t(lang, 'વધુ પોષણ માર્ગદર્શન', 'Explore Nutrition Guides')}
            </button>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C6A15B]/50 bg-white px-4 py-2.5 text-xs font-medium text-[#0E3B2E] hover:bg-[#FAF6EB] transition-colors min-h-[42px]"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#0E3B2E]" />
              {t(lang, 'WhatsApp પર વાત કરો', 'Message on WhatsApp')}
            </a>
          </div>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section>
        <h3 className="text-base font-semibold text-[#0E3B2E] mb-3.5">
          {t(lang, 'ઝડપી સુવિધાઓ', 'Quick Navigation')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => setActiveSection(action.id)}
                className="group flex items-center justify-between gap-4 rounded-2xl bg-white border border-[#E0E7E3] p-4 hover:border-[#0E3B2E]/40 transition-colors text-left min-h-[72px] cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#EBF1EE] text-[#0E3B2E] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0E3B2E] truncate">{action.title}</p>
                    <p className="text-xs text-[#4C6158] truncate">{action.desc}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#4C6158] group-hover:text-[#0E3B2E] shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Upcoming Appointments Summary */}
      <section className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-4 mb-4">
          <h3 className="text-base font-semibold text-[#0E3B2E]">
            {t(lang, 'આગામી એપોઇન્ટમેન્ટ્સ', 'Upcoming Appointments')}
          </h3>
          <button
            type="button"
            onClick={() => setActiveSection('appointments')}
            className="text-xs font-medium text-[#8F6E2E] hover:text-[#0E3B2E] whitespace-nowrap cursor-pointer"
          >
            {t(lang, 'બધી જુઓ / બુક કરો', 'View / Book All')}
          </button>
        </div>

        {stats.upcomingAppts.length === 0 ? (
          <div className="py-8 text-center bg-[#F6F8F6] rounded-xl">
            <p className="text-sm text-[#4C6158]">
              {t(lang, 'હાલમાં કોઈ આગામી એપોઇન્ટમેન્ટ બુક નથી.', 'No upcoming appointments scheduled.')}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E8EEEA]">
            {stats.upcomingAppts.slice(0, 4).map((appt) => (
              <div key={appt.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#0E3B2E] truncate">{appt.topic}</p>
                  <p className="text-xs text-[#4C6158] mt-0.5">
                    {isAdmin ? `${appt.clientName} · ` : ''}
                    <span className="tabular-nums">{formatDateDisplay(appt.date, lang)}</span>
                    {' · '}
                    <span className="font-mono tabular-nums">{appt.time}</span>
                  </p>
                </div>
                <span className="text-xs font-medium text-[#0E3B2E] shrink-0">
                  {appointmentStatusLabels[appt.status][lang]}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Wellness Awareness Disclaimer */}
      <p className="text-xs text-[#4C6158] text-center py-2">
        {t(
          lang,
          'જાહેરાત: RR Wellness Team માત્ર સ્વાસ્થ્ય જાગૃતિ, BMI માહિતી, પોષણ માર્ગદર્શન અને રેકોર્ડ વ્યવસ્થાપન માટે છે — કોઈપણ તબીબી નિદાન કે સારવાર માટે નથી.',
          'Disclaimer: RR Wellness Team is designed solely for health awareness, BMI information, nutrition guidance, and wellness record tracking — not medical diagnosis or treatment.'
        )}
      </p>
    </div>
  );
};
