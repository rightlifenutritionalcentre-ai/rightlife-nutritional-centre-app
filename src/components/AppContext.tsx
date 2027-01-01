import React, {createContext, useCallback, useContext, useEffect, useState} from 'react';
import {createSeedDatabase} from '../data/seed';
import type {
  AppDatabase,
  Appointment,
  AppointmentStatus,
  BMIRecord,
  DailyHealthRecord,
  Gender,
  Language,
  NavSection,
  UserProfile,
  WellnessSettings,
} from '../types';
import {calculateBMI, getBMICategory, getTodayISO} from '../utils/bmi';
import {generateId, hashPassword, verifyPassword} from '../utils/crypto';

const STORAGE_KEY = 'rr_wellness_team_db_v1';
const SESSION_KEY = 'rr_wellness_team_session_v1';
const LANG_KEY = 'rr_wellness_team_lang_v1';

interface ToastMessage {
  id: string;
  text: string;
  type: 'success' | 'error' | 'info';
}

export interface RegisterPayload {
  name: string;
  mobile: string;
  email: string;
  password: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  goal: string;
  city: string;
  notes?: string;
}

interface AppContextValue {
  db: AppDatabase | null;
  isReady: boolean;
  currentUser: UserProfile | null;
  lang: Language;
  activeSection: NavSection;
  toast: ToastMessage | null;
  setLang: (lang: Language) => void;
  setActiveSection: (section: NavSection) => void;
  notify: (text: string, type?: ToastMessage['type']) => void;
  login: (identifier: string, password: string) => Promise<{ok: boolean; error?: string}>;
  registerClient: (payload: RegisterPayload, autoSignIn?: boolean) => Promise<{ok: boolean; error?: string; user?: UserProfile}>;
  logout: () => void;
  updateProfile: (userId: string, patch: Partial<Omit<UserProfile, 'id' | 'role' | 'passwordHash'>>) => void;
  changePassword: (userId: string, newPassword: string) => Promise<void>;
  deleteClient: (userId: string) => void;
  toggleSavedTip: (articleId: string) => void;
  addBMIRecord: (data: {userId: string; date: string; heightCm: number; weightKg: number; note: string}) => void;
  deleteBMIRecord: (id: string) => void;
  upsertDailyRecord: (data: Omit<DailyHealthRecord, 'id' | 'createdAt'> & {id?: string}) => void;
  deleteDailyRecord: (id: string) => void;
  addAppointment: (data: {userId: string; date: string; time: string; topic: string; notes: string}) => void;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  deleteAppointment: (id: string) => void;
  updateSettings: (patch: Partial<WellnessSettings>) => void;
  importDatabase: (incoming: AppDatabase) => void;
  resetDemoData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [db, setDb] = useState<AppDatabase | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [lang, setLangState] = useState<Language>('gu');
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((text: string, type: ToastMessage['type'] = 'success') => {
    const id = generateId('toast');
    setToast({id, text, type});
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function init() {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === 'en' || savedLang === 'gu') {
        setLangState(savedLang);
      }

      let loadedDb: AppDatabase | null = null;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as AppDatabase;
          if (parsed && Array.isArray(parsed.users) && parsed.users.length > 0) {
            loadedDb = parsed;
          }
        } catch {
          loadedDb = null;
        }
      }

      if (!loadedDb) {
        loadedDb = await createSeedDatabase();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(loadedDb));
      }

      const savedSession = localStorage.getItem(SESSION_KEY);
      const validUser = savedSession && loadedDb.users.some((u) => u.id === savedSession) ? savedSession : null;

      if (mounted) {
        setDb(loadedDb);
        setCurrentUserId(validUser);
        setIsReady(true);
      }
    }
    init();
    return () => {
      mounted = false;
    };
  }, []);

  const persistDb = useCallback((updater: (prev: AppDatabase) => AppDatabase) => {
    setDb((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage full fallback ignored safely
      }
      return next;
    });
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    localStorage.setItem(LANG_KEY, nextLang);
  }, []);

  const currentUser = db?.users.find((u) => u.id === currentUserId) ?? null;

  const login = useCallback(
    async (identifier: string, password: string) => {
      if (!db) return {ok: false, error: 'Database not ready'};
      const clean = identifier.trim().toLowerCase();
      const digitsOnly = clean.replace(/[^\d]/g, '');

      const matched = db.users.find(
        (u) =>
          u.email.toLowerCase() === clean ||
          (digitsOnly.length >= 10 && u.mobile.replace(/[^\d]/g, '').endsWith(digitsOnly.slice(-10)))
      );

      if (!matched) {
        return {
          ok: false,
          error:
            lang === 'gu'
              ? 'આ મોબાઇલ નંબર અથવા ઇમેઇલ સાથે કોઈ એકાઉન્ટ મળ્યું નથી.'
              : 'No account found with this mobile number or email.',
        };
      }

      const valid = await verifyPassword(password, matched.passwordHash);
      if (!valid) {
        return {
          ok: false,
          error: lang === 'gu' ? 'ખોટો પાસવર્ડ. કૃપા કરીને ફરી પ્રયાસ કરો.' : 'Incorrect password. Please try again.',
        };
      }

      setCurrentUserId(matched.id);
      localStorage.setItem(SESSION_KEY, matched.id);
      setActiveSection('dashboard');
      return {ok: true};
    },
    [db, lang]
  );

  const registerClient = useCallback(
    async (payload: RegisterPayload, autoSignIn = true) => {
      if (!db) return {ok: false, error: 'Database not ready'};
      const cleanEmail = payload.email.trim().toLowerCase();
      const cleanMobile = payload.mobile.replace(/[^\d]/g, '');

      if (cleanMobile.length < 10) {
        return {
          ok: false,
          error: lang === 'gu' ? 'કૃપા કરીને માન્ય 10 અંકનો મોબાઇલ નંબર દાખલ કરો.' : 'Please enter a valid 10-digit mobile number.',
        };
      }

      const exists = db.users.some(
        (u) =>
          (cleanEmail && u.email.toLowerCase() === cleanEmail) ||
          u.mobile.replace(/[^\d]/g, '').endsWith(cleanMobile.slice(-10))
      );

      if (exists) {
        return {
          ok: false,
          error:
            lang === 'gu'
              ? 'આ મોબાઇલ નંબર અથવા ઇમેઇલ પહેલેથી રજિસ્ટર થયેલ છે.'
              : 'An account with this mobile number or email already exists.',
        };
      }

      const passwordHash = await hashPassword(payload.password);
      const id = generateId('client');
      const today = getTodayISO();

      const newUser: UserProfile = {
        id,
        role: 'client',
        name: payload.name.trim(),
        mobile: cleanMobile.slice(-10),
        email: cleanEmail || `${cleanMobile.slice(-10)}@client.rrwellness.local`,
        passwordHash,
        age: payload.age || 30,
        gender: payload.gender,
        heightCm: payload.heightCm || 165,
        weightKg: payload.weightKg || 65,
        targetWeightKg: payload.targetWeightKg || payload.weightKg || 65,
        goal: payload.goal.trim() || 'Balanced Wellness',
        city: payload.city.trim(),
        notes: payload.notes?.trim() || '',
        joinedDate: today,
        savedTips: [],
      };

      const initialBmiRecord: BMIRecord | null =
        newUser.heightCm > 0 && newUser.weightKg > 0
          ? {
              id: generateId('bmi'),
              userId: id,
              date: today,
              heightCm: newUser.heightCm,
              weightKg: newUser.weightKg,
              bmi: calculateBMI(newUser.heightCm, newUser.weightKg),
              category: getBMICategory(calculateBMI(newUser.heightCm, newUser.weightKg)),
              note: lang === 'gu' ? 'નોંધણી વખતે પ્રારંભિક BMI રેકોર્ડ' : 'Initial BMI record at registration',
              createdAt: new Date().toISOString(),
            }
          : null;

      persistDb((prev) => ({
        ...prev,
        users: [...prev.users, newUser],
        bmiRecords: initialBmiRecord ? [initialBmiRecord, ...prev.bmiRecords] : prev.bmiRecords,
      }));

      if (autoSignIn) {
        setCurrentUserId(id);
        localStorage.setItem(SESSION_KEY, id);
        setActiveSection('dashboard');
      }

      return {ok: true, user: newUser};
    },
    [db, lang, persistDb]
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    localStorage.removeItem(SESSION_KEY);
    setActiveSection('dashboard');
  }, []);

  const updateProfile = useCallback(
    (userId: string, patch: Partial<Omit<UserProfile, 'id' | 'role' | 'passwordHash'>>) => {
      persistDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? {...u, ...patch} : u)),
      }));
    },
    [persistDb]
  );

  const changePassword = useCallback(
    async (userId: string, newPassword: string) => {
      const passwordHash = await hashPassword(newPassword);
      persistDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? {...u, passwordHash} : u)),
      }));
    },
    [persistDb]
  );

  const deleteClient = useCallback(
    (userId: string) => {
      persistDb((prev) => ({
        ...prev,
        users: prev.users.filter((u) => !(u.id === userId && u.role === 'client')),
        bmiRecords: prev.bmiRecords.filter((b) => b.userId !== userId),
        dailyRecords: prev.dailyRecords.filter((d) => d.userId !== userId),
        appointments: prev.appointments.filter((a) => a.userId !== userId),
      }));
    },
    [persistDb]
  );

  const toggleSavedTip = useCallback(
    (articleId: string) => {
      if (!currentUserId) return;
      persistDb((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.id !== currentUserId) return u;
          const exists = u.savedTips.includes(articleId);
          return {
            ...u,
            savedTips: exists ? u.savedTips.filter((id) => id !== articleId) : [...u.savedTips, articleId],
          };
        }),
      }));
    },
    [currentUserId, persistDb]
  );

  const addBMIRecord = useCallback(
    (data: {userId: string; date: string; heightCm: number; weightKg: number; note: string}) => {
      const bmi = calculateBMI(data.heightCm, data.weightKg);
      const record: BMIRecord = {
        id: generateId('bmi'),
        userId: data.userId,
        date: data.date,
        heightCm: data.heightCm,
        weightKg: data.weightKg,
        bmi,
        category: getBMICategory(bmi),
        note: data.note.trim(),
        createdAt: new Date().toISOString(),
      };
      persistDb((prev) => ({
        ...prev,
        bmiRecords: [record, ...prev.bmiRecords],
        users: prev.users.map((u) =>
          u.id === data.userId ? {...u, heightCm: data.heightCm, weightKg: data.weightKg} : u
        ),
      }));
    },
    [persistDb]
  );

  const deleteBMIRecord = useCallback(
    (id: string) => {
      persistDb((prev) => ({
        ...prev,
        bmiRecords: prev.bmiRecords.filter((r) => r.id !== id),
      }));
    },
    [persistDb]
  );

  const upsertDailyRecord = useCallback(
    (data: Omit<DailyHealthRecord, 'id' | 'createdAt'> & {id?: string}) => {
      persistDb((prev) => {
        if (data.id) {
          return {
            ...prev,
            dailyRecords: prev.dailyRecords.map((r) =>
              r.id === data.id ? {...r, ...data, id: r.id, createdAt: r.createdAt} : r
            ),
          };
        }
        const existingSameDay = prev.dailyRecords.find(
          (r) => r.userId === data.userId && r.date === data.date
        );
        if (existingSameDay) {
          return {
            ...prev,
            dailyRecords: prev.dailyRecords.map((r) =>
              r.id === existingSameDay.id
                ? {...r, ...data, id: r.id, createdAt: r.createdAt}
                : r
            ),
          };
        }
        const newRec: DailyHealthRecord = {
          ...data,
          id: generateId('daily'),
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          dailyRecords: [newRec, ...prev.dailyRecords],
        };
      });
    },
    [persistDb]
  );

  const deleteDailyRecord = useCallback(
    (id: string) => {
      persistDb((prev) => ({
        ...prev,
        dailyRecords: prev.dailyRecords.filter((r) => r.id !== id),
      }));
    },
    [persistDb]
  );

  const addAppointment = useCallback(
    (data: {userId: string; date: string; time: string; topic: string; notes: string}) => {
      persistDb((prev) => {
        const user = prev.users.find((u) => u.id === data.userId);
        const appt: Appointment = {
          id: generateId('appt'),
          userId: data.userId,
          clientName: user?.name || 'Client',
          clientMobile: user?.mobile || '',
          date: data.date,
          time: data.time,
          topic: data.topic,
          notes: data.notes.trim(),
          status: currentUser?.role === 'admin' ? 'confirmed' : 'pending',
          createdAt: new Date().toISOString(),
        };
        return {
          ...prev,
          appointments: [appt, ...prev.appointments],
        };
      });
    },
    [currentUser?.role, persistDb]
  );

  const updateAppointmentStatus = useCallback(
    (id: string, status: AppointmentStatus) => {
      persistDb((prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) => (a.id === id ? {...a, status} : a)),
      }));
    },
    [persistDb]
  );

  const deleteAppointment = useCallback(
    (id: string) => {
      persistDb((prev) => ({
        ...prev,
        appointments: prev.appointments.filter((a) => a.id !== id),
      }));
    },
    [persistDb]
  );

  const updateSettings = useCallback(
    (patch: Partial<WellnessSettings>) => {
      persistDb((prev) => ({
        ...prev,
        settings: {...prev.settings, ...patch},
      }));
    },
    [persistDb]
  );

  const importDatabase = useCallback(
    (incoming: AppDatabase) => {
      setDb(incoming);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
      if (currentUserId && !incoming.users.some((u) => u.id === currentUserId)) {
        setCurrentUserId(incoming.users[0]?.id ?? null);
        if (incoming.users[0]?.id) {
          localStorage.setItem(SESSION_KEY, incoming.users[0].id);
        }
      }
    },
    [currentUserId]
  );

  const resetDemoData = useCallback(async () => {
    const fresh = await createSeedDatabase();
    setDb(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    const admin = fresh.users.find((u) => u.role === 'admin');
    if (admin) {
      setCurrentUserId(admin.id);
      localStorage.setItem(SESSION_KEY, admin.id);
    }
    setActiveSection('dashboard');
  }, []);

  return (
    <AppContext.Provider
      value={{
        db,
        isReady,
        currentUser,
        lang,
        activeSection,
        toast,
        setLang,
        setActiveSection,
        notify,
        login,
        registerClient,
        logout,
        updateProfile,
        changePassword,
        deleteClient,
        toggleSavedTip,
        addBMIRecord,
        deleteBMIRecord,
        upsertDailyRecord,
        deleteDailyRecord,
        addAppointment,
        updateAppointmentStatus,
        deleteAppointment,
        updateSettings,
        importDatabase,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
