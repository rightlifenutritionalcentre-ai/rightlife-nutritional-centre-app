export type Role = 'admin' | 'client';
export type Language = 'gu' | 'en';
export type Gender = 'male' | 'female' | 'other';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';

export type NavSection =
  | 'dashboard'
  | 'bmi'
  | 'daily'
  | 'nutrition'
  | 'clients'
  | 'appointments'
  | 'reports'
  | 'profile';

export type NutritionCategory =
  | 'diet'
  | 'weight'
  | 'lifestyle'
  | 'programs'
  | 'tips'
  | 'awareness';

export interface UserProfile {
  id: string;
  role: Role;
  name: string;
  mobile: string;
  email: string;
  passwordHash: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  targetWeightKg: number;
  goal: string;
  city: string;
  notes: string;
  joinedDate: string; // YYYY-MM-DD
  savedTips: string[];
}

export interface BMIRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  heightCm: number;
  weightKg: number;
  bmi: number;
  category: 'underweight' | 'normal' | 'overweight' | 'obese';
  note: string;
  createdAt: string;
}

export interface DailyHealthRecord {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  waterLiters: number;
  sleepHours: number;
  sleepQuality: 'good' | 'average' | 'low';
  activityType: string;
  activityMinutes: number;
  foodHabits: string;
  awarenessNotes: string;
  dailyProgress: number; // 1 to 100
  createdAt: string;
}

export interface Appointment {
  id: string;
  userId: string;
  clientName: string;
  clientMobile: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  topic: string;
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface WellnessSettings {
  brandName: string;
  whatsappNumber: string;
  whatsappMessage: string;
  defaultLanguage: Language;
}

export interface AppDatabase {
  version: number;
  users: UserProfile[];
  bmiRecords: BMIRecord[];
  dailyRecords: DailyHealthRecord[];
  appointments: Appointment[];
  settings: WellnessSettings;
}

export interface NutritionArticle {
  id: string;
  category: NutritionCategory;
  titleGu: string;
  titleEn: string;
  summaryGu: string;
  summaryEn: string;
  pointsGu: string[];
  pointsEn: string[];
  readTimeMin: number;
  image?: string;
}

export interface DailyTip {
  id: string;
  textGu: string;
  textEn: string;
  focusGu: string;
  focusEn: string;
}
