import React, {useMemo, useState} from 'react';
import {CalendarPlus, Check, Clock, Trash2, X} from 'lucide-react';
import {APPOINTMENT_TOPICS} from '../data/content';
import {useApp} from './AppContext';
import {appointmentStatusLabels, t} from '../i18n';
import type {AppointmentStatus} from '../types';
import {formatDateDisplay, getTodayISO} from '../utils/bmi';

const TIME_SLOTS = ['08:00', '09:30', '10:30', '11:30', '16:00', '17:00', '18:00', '18:30', '19:30'];

export const AppointmentsView: React.FC = () => {
  const {db, currentUser, lang, addAppointment, updateAppointmentStatus, deleteAppointment, notify} = useApp();
  const isAdmin = currentUser?.role === 'admin';
  const today = getTodayISO();

  const clients = useMemo(() => (db ? db.users.filter((u) => u.role === 'client') : []), [db]);

  const [tab, setTab] = useState<'upcoming' | 'history' | 'all'>('upcoming');
  const [selectedUserId, setSelectedUserId] = useState<string>(() =>
    isAdmin && clients[0] ? clients[0].id : currentUser?.id || ''
  );
  const [date, setDate] = useState<string>(today);
  const [time, setTime] = useState<string>('10:30');
  const [topic, setTopic] = useState<string>(APPOINTMENT_TOPICS[lang][0]);
  const [notes, setNotes] = useState<string>('');

  const visibleAppointments = useMemo(() => {
    if (!db || !currentUser) return [];
    const base = isAdmin ? db.appointments : db.appointments.filter((a) => a.userId === currentUser.id);
    const filtered = base.filter((a) => {
      if (tab === 'upcoming') {
        return a.date >= today && a.status !== 'completed' && a.status !== 'cancelled';
      }
      if (tab === 'history') {
        return a.date < today || a.status === 'completed' || a.status === 'cancelled';
      }
      return true;
    });
    return filtered.sort((a, b) =>
      tab === 'upcoming'
        ? `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
        : `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`)
    );
  }, [db, currentUser, isAdmin, tab, today]);

  if (!db || !currentUser) return null;

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    const uid = isAdmin ? selectedUserId || currentUser.id : currentUser.id;
    addAppointment({userId: uid, date, time, topic, notes});
    setNotes('');
    notify(t(lang, 'એપોઇન્ટમેન્ટ સફળતાપૂર્વક બુક થઈ ગઈ.', 'Appointment booked successfully.'));
    setTab('upcoming');
  };

  const statusColor = (status: AppointmentStatus) => {
    switch (status) {
      case 'confirmed':
        return 'text-[#0E3B2E]';
      case 'completed':
        return 'text-[#4C6158]';
      case 'cancelled':
        return 'text-[#9F2D20]';
      default:
        return 'text-[#8F6E2E]';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[#0E3B2E]">
          {t(lang, 'એપોઇન્ટમેન્ટ બુકિંગ', 'Appointment Booking')}
        </h1>
        <p className="text-sm text-[#4C6158] mt-1">
          {t(
            lang,
            'તારીખ અને સમય પસંદ કરી વેલનેસ સત્ર બુક કરો અને સ્થિતિ ટ્રેક કરો.',
            'Select a date and time slot to book sessions and track appointment status.'
          )}
        </p>
      </div>

      {/* Booking Form */}
      <form
        onSubmit={handleBook}
        className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 space-y-4"
      >
        <h3 className="text-base font-semibold text-[#0E3B2E]">
          {t(lang, 'નવી એપોઇન્ટમેન્ટ બુક કરો', 'Book New Appointment')}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {isAdmin && clients.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
                {t(lang, 'ક્લાયન્ટ પસંદ કરો', 'Select Client')}
              </label>
              <select
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'તારીખ', 'Date')}
            </label>
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm font-mono tabular-nums min-h-[44px]"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
              {t(lang, 'વિષય', 'Session Topic')}
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
            >
              {APPOINTMENT_TOPICS[lang].map((top) => (
                <option key={top} value={top}>
                  {top}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Time Slot Selector */}
        <div>
          <label className="block text-xs font-medium text-[#4C6158] mb-2">
            {t(lang, 'સમય પસંદ કરો', 'Select Time Slot')}
          </label>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTime(slot)}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono tabular-nums font-medium border transition-colors min-h-[40px] cursor-pointer ${
                  time === slot
                    ? 'bg-[#0E3B2E] border-[#0E3B2E] text-white'
                    : 'bg-[#F6F8F6] border-[#E0E7E3] text-[#11241D] hover:bg-[#EBF1EE]'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#4C6158] mb-1.5">
            {t(lang, 'નોંધ (વૈકલ્પિક)', 'Notes (optional)')}
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={t(lang, 'ચર્ચા માટેનો ખાસ મુદ્દો...', 'Anything specific you would like to discuss...')}
            className="w-full rounded-xl border border-[#E0E7E3] bg-[#F6F8F6] px-3.5 py-2.5 text-sm min-h-[44px]"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0E3B2E] px-6 py-3 text-sm font-medium text-white hover:bg-[#165241] min-h-[46px] cursor-pointer"
          >
            <CalendarPlus className="w-4 h-4 text-[#C6A15B]" />
            {t(lang, 'બુકિંગ કરો', 'Book Appointment')}
          </button>
        </div>
      </form>

      {/* Appointment List with Tabs */}
      <div className="rounded-2xl bg-white border border-[#E0E7E3] p-5 sm:p-6 space-y-4">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#F6F8F6] border border-[#E0E7E3]">
          {(['upcoming', 'history', 'all'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`px-4 py-2 text-xs font-medium rounded-lg transition-colors min-h-[38px] cursor-pointer ${
                tab === item ? 'bg-[#0E3B2E] text-white' : 'text-[#4C6158] hover:text-[#0E3B2E]'
              }`}
            >
              {item === 'upcoming'
                ? t(lang, 'આગામી', 'Upcoming')
                : item === 'history'
                ? t(lang, 'ઇતિહાસ', 'History')
                : t(lang, 'બધી', 'All')}
            </button>
          ))}
        </div>

        {visibleAppointments.length === 0 ? (
          <div className="py-10 text-center bg-[#F6F8F6] rounded-xl text-sm text-[#4C6158]">
            {t(lang, 'આ વિભાગમાં કોઈ એપોઇન્ટમેન્ટ નથી.', 'No appointments in this view.')}
          </div>
        ) : (
          <div className="divide-y divide-[#E8EEEA]">
            {visibleAppointments.map((appt) => (
              <div key={appt.id} className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-[#0E3B2E]">{appt.topic}</p>
                  <p className="text-xs text-[#4C6158] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    {isAdmin && <span className="font-medium text-[#11241D]">{appt.clientName} ·</span>}
                    <span className="tabular-nums">{formatDateDisplay(appt.date, lang)}</span>
                    <span>·</span>
                    <span className="font-mono tabular-nums inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {appt.time}
                    </span>
                    <span>·</span>
                    <span className={`font-medium ${statusColor(appt.status)}`}>
                      {appointmentStatusLabels[appt.status][lang]}
                    </span>
                  </p>
                  {appt.notes && <p className="text-xs text-[#4C6158]">{appt.notes}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {isAdmin && (
                    <select
                      value={appt.status}
                      onChange={(e) => {
                        updateAppointmentStatus(appt.id, e.target.value as AppointmentStatus);
                        notify(t(lang, 'સ્થિતિ અપડેટ થઈ ગઈ.', 'Appointment status updated.'));
                      }}
                      className="rounded-lg border border-[#E0E7E3] bg-[#F6F8F6] px-2.5 py-1.5 text-xs font-medium text-[#0E3B2E] min-h-[38px]"
                    >
                      <option value="pending">{appointmentStatusLabels.pending[lang]}</option>
                      <option value="confirmed">{appointmentStatusLabels.confirmed[lang]}</option>
                      <option value="completed">{appointmentStatusLabels.completed[lang]}</option>
                      <option value="cancelled">{appointmentStatusLabels.cancelled[lang]}</option>
                    </select>
                  )}
                  {!isAdmin && appt.status !== 'cancelled' && appt.status !== 'completed' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateAppointmentStatus(appt.id, 'cancelled');
                        notify(t(lang, 'એપોઇન્ટમેન્ટ રદ કરવામાં આવી.', 'Appointment cancelled.'));
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#EBC4BE] bg-[#FDF2F0] px-3 py-1.5 text-xs font-medium text-[#9F2D20] min-h-[38px] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      {t(lang, 'રદ કરો', 'Cancel')}
                    </button>
                  )}
                  {isAdmin && appt.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => {
                        updateAppointmentStatus(appt.id, 'confirmed');
                        notify(t(lang, 'એપોઇન્ટમેન્ટ મંજૂર થઈ.', 'Appointment confirmed.'));
                      }}
                      className="p-2 rounded-lg bg-[#EBF1EE] text-[#0E3B2E] hover:bg-[#D7E4DD] min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                      title="Confirm"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        deleteAppointment(appt.id);
                        notify(t(lang, 'એપોઇન્ટમેન્ટ દૂર થઈ.', 'Appointment removed.'));
                      }}
                      className="p-2 rounded-lg text-[#4C6158] hover:text-[#9F2D20] hover:bg-[#FDF2F0] min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                      aria-label="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
