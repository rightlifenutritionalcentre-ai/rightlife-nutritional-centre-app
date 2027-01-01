import type {AppDatabase, BMIRecord, DailyHealthRecord} from '../types';
import {calculateBMI, getBMICategory, getDaysAgoISO, getTodayISO} from '../utils/bmi';
import {hashPassword} from '../utils/crypto';

export async function createSeedDatabase(): Promise<AppDatabase> {
  const adminHash = await hashPassword('admin123');
  const clientHash = await hashPassword('client123');

  const today = getTodayISO();

  const buildBmiHistory = (
    userId: string,
    heightCm: number,
    weights: {daysAgo: number; weight: number; note: string}[]
  ): BMIRecord[] =>
    weights.map((item, idx) => {
      const bmi = calculateBMI(heightCm, item.weight);
      return {
        id: `bmi_${userId}_${idx}`,
        userId,
        date: getDaysAgoISO(item.daysAgo),
        heightCm,
        weightKg: item.weight,
        bmi,
        category: getBMICategory(bmi),
        note: item.note,
        createdAt: new Date(Date.now() - item.daysAgo * 86400000).toISOString(),
      };
    });

  const buildDailyHistory = (
    userId: string,
    rows: {
      daysAgo: number;
      water: number;
      sleep: number;
      quality: DailyHealthRecord['sleepQuality'];
      activity: string;
      minutes: number;
      food: string;
      notes: string;
      progress: number;
    }[]
  ): DailyHealthRecord[] =>
    rows.map((r, idx) => ({
      id: `daily_${userId}_${idx}`,
      userId,
      date: getDaysAgoISO(r.daysAgo),
      waterLiters: r.water,
      sleepHours: r.sleep,
      sleepQuality: r.quality,
      activityType: r.activity,
      activityMinutes: r.minutes,
      foodHabits: r.food,
      awarenessNotes: r.notes,
      dailyProgress: r.progress,
      createdAt: new Date(Date.now() - r.daysAgo * 86400000).toISOString(),
    }));

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowISO = tomorrow.toISOString().slice(0, 10);

  const inThreeDays = new Date();
  inThreeDays.setDate(inThreeDays.getDate() + 3);
  const inThreeDaysISO = inThreeDays.toISOString().slice(0, 10);

  return {
    version: 1,
    settings: {
      brandName: 'RR Wellness Team',
      whatsappNumber: '919876543210',
      whatsappMessage: 'નમસ્તે RR Wellness Team, મારે મારા સ્વાસ્થ્ય અને પોષણ માર્ગદર્શન વિશે વાત કરવી છે.',
      defaultLanguage: 'gu',
    },
    users: [
      {
        id: 'admin_1',
        role: 'admin',
        name: 'RR Wellness Admin',
        mobile: '9876543210',
        email: 'admin@rrwellnessteam.com',
        passwordHash: adminHash,
        age: 34,
        gender: 'male',
        heightCm: 174,
        weightKg: 72,
        targetWeightKg: 70,
        goal: 'Team Wellness Coordination',
        city: 'Rajkot',
        notes: 'Primary wellness coordinator account',
        joinedDate: getDaysAgoISO(180),
        savedTips: ['art-1'],
      },
      {
        id: 'client_1',
        role: 'client',
        name: 'Priya Patel',
        mobile: '9825011223',
        email: 'priya.patel@example.com',
        passwordHash: clientHash,
        age: 32,
        gender: 'female',
        heightCm: 162,
        weightKg: 66.5,
        targetWeightKg: 60,
        goal: 'Balanced Weight Management',
        city: 'Ahmedabad',
        notes: 'Focused on morning walking & steady hydration.',
        joinedDate: getDaysAgoISO(95),
        savedTips: ['art-1', 'art-2'],
      },
      {
        id: 'client_2',
        role: 'client',
        name: 'Mehul Shah',
        mobile: '9898022334',
        email: 'mehul.shah@example.com',
        passwordHash: clientHash,
        age: 41,
        gender: 'male',
        heightCm: 176,
        weightKg: 82.0,
        targetWeightKg: 75,
        goal: 'Healthy Lifestyle & Stamina',
        city: 'Surat',
        notes: 'Prefers vegetarian home-cooked nutrition plan.',
        joinedDate: getDaysAgoISO(64),
        savedTips: ['art-3'],
      },
      {
        id: 'client_3',
        role: 'client',
        name: 'Nidhi Desai',
        mobile: '9724033445',
        email: 'nidhi.desai@example.com',
        passwordHash: clientHash,
        age: 28,
        gender: 'female',
        heightCm: 158,
        weightKg: 54.0,
        targetWeightKg: 55,
        goal: 'Nutrition Awareness & Energy',
        city: 'Vadodara',
        notes: 'Consistent with yoga and mindful meals.',
        joinedDate: getDaysAgoISO(45),
        savedTips: ['art-4'],
      },
      {
        id: 'client_4',
        role: 'client',
        name: 'Rakesh Joshi',
        mobile: '9909044556',
        email: 'rakesh.joshi@example.com',
        passwordHash: clientHash,
        age: 47,
        gender: 'male',
        heightCm: 171,
        weightKg: 77.2,
        targetWeightKg: 72,
        goal: 'Daily Walking & Sleep Routine',
        city: 'Rajkot',
        notes: 'Joined for 90-day lifestyle follow-up.',
        joinedDate: getDaysAgoISO(18),
        savedTips: [],
      },
    ],
    bmiRecords: [
      ...buildBmiHistory('client_1', 162, [
        {daysAgo: 84, weight: 70.4, note: 'Initial wellness check-in'},
        {daysAgo: 56, weight: 69.1, note: 'Steady morning walking habit'},
        {daysAgo: 28, weight: 67.8, note: 'Improved dinner timing'},
        {daysAgo: 14, weight: 67.1, note: 'Consistent hydration'},
        {daysAgo: 2, weight: 66.5, note: 'Monthly review record'},
      ]),
      ...buildBmiHistory('client_2', 176, [
        {daysAgo: 60, weight: 86.2, note: 'Baseline entry'},
        {daysAgo: 30, weight: 84.1, note: 'Added 30-min evening walk'},
        {daysAgo: 10, weight: 82.8, note: 'Reduced sugary beverages'},
        {daysAgo: 1, weight: 82.0, note: 'Feeling lighter and active'},
      ]),
      ...buildBmiHistory('client_3', 158, [
        {daysAgo: 40, weight: 52.8, note: 'First nutrition session'},
        {daysAgo: 20, weight: 53.4, note: 'Protein-rich breakfast routine'},
        {daysAgo: 3, weight: 54.0, note: 'Healthy balanced range'},
      ]),
      ...buildBmiHistory('client_4', 171, [
        {daysAgo: 16, weight: 78.6, note: 'Onboarding BMI record'},
        {daysAgo: 4, weight: 77.2, note: 'Regular water intake & sleep'},
      ]),
    ],
    dailyRecords: [
      ...buildDailyHistory('client_1', [
        {daysAgo: 6, water: 2.2, sleep: 6.5, quality: 'average', activity: 'ચાલવું (Walking)', minutes: 25, food: 'Poha breakfast, dal-roti lunch, light khichdi dinner', notes: 'Afternoon energy felt calm', progress: 72},
        {daysAgo: 5, water: 2.5, sleep: 7.0, quality: 'good', activity: 'યોગ અને પ્રાણાયામ', minutes: 30, food: 'Sprouts bowl, sabzi-roti, salad, soup', notes: 'Felt refreshed after pranayama', progress: 80},
        {daysAgo: 4, water: 2.8, sleep: 7.5, quality: 'good', activity: 'ચાલવું (Walking)', minutes: 35, food: 'Oats, curd rice & veggies, early dinner', notes: 'Avoided late evening tea', progress: 88},
        {daysAgo: 3, water: 2.4, sleep: 6.8, quality: 'average', activity: 'હળવી કસરત / સ્ટ્રેચિંગ', minutes: 20, food: 'Chilla, mixed dal-rice, roasted makhana', notes: 'Busy workday, kept water bottle nearby', progress: 76},
        {daysAgo: 2, water: 3.0, sleep: 7.5, quality: 'good', activity: 'ચાલવું (Walking)', minutes: 40, food: 'Balanced home meals with fruit snack', notes: 'Best hydration day this week', progress: 92},
        {daysAgo: 1, water: 2.7, sleep: 7.2, quality: 'good', activity: 'યોગ અને પ્રાણાયામ', minutes: 30, food: 'Fruit & nuts breakfast, dal-bhakhri, salad', notes: 'Early screen-off helped sleep', progress: 86},
        {daysAgo: 0, water: 2.5, sleep: 7.5, quality: 'good', activity: 'ચાલવું (Walking)', minutes: 35, food: 'Moong sprouts, home lunch, warm veg soup', notes: 'Steady morning routine completed', progress: 88},
      ]),
      ...buildDailyHistory('client_2', [
        {daysAgo: 5, water: 2.0, sleep: 6.5, quality: 'average', activity: 'ચાલવું (Walking)', minutes: 30, food: 'Upma, Gujarati thali, light dinner', notes: 'Focused on portion balance', progress: 70},
        {daysAgo: 2, water: 2.6, sleep: 7.0, quality: 'good', activity: 'સાયકલિંગ', minutes: 25, food: 'Besan chilla, salad-dal, khichdi', notes: 'Good morning stamina', progress: 82},
        {daysAgo: 0, water: 2.8, sleep: 7.0, quality: 'good', activity: 'ચાલવું (Walking)', minutes: 35, food: 'High-fiber breakfast, balanced home lunch', notes: 'Skipped packaged snacks today', progress: 85},
      ]),
      ...buildDailyHistory('client_3', [
        {daysAgo: 3, water: 2.5, sleep: 7.8, quality: 'good', activity: 'યોગ અને પ્રાણાયામ', minutes: 40, food: 'Nuts & fruit, paneer sabzi, dal', notes: 'Peaceful day and steady hydration', progress: 90},
        {daysAgo: 0, water: 2.7, sleep: 8.0, quality: 'good', activity: 'યોગ અને પ્રાણાયામ', minutes: 35, food: 'Sprouts, curd, balanced home thali', notes: 'Feeling energized', progress: 94},
      ]),
      ...buildDailyHistory('client_4', [
        {daysAgo: 1, water: 2.2, sleep: 6.8, quality: 'average', activity: 'ચાલવું (Walking)', minutes: 25, food: 'Simple home meals, low oil dinner', notes: 'Starting evening walk habit', progress: 74},
      ]),
    ],
    appointments: [
      {
        id: 'appt_1',
        userId: 'client_1',
        clientName: 'Priya Patel',
        clientMobile: '9825011223',
        date: tomorrowISO,
        time: '10:30',
        topic: 'સાપ્તાહિક પ્રગતિ સમીક્ષા',
        notes: 'Review weekly water intake and evening dinner schedule.',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'appt_2',
        userId: 'client_2',
        clientName: 'Mehul Shah',
        clientMobile: '9898022334',
        date: inThreeDaysISO,
        time: '17:00',
        topic: 'દૈનિક આહાર અને પોષણ માર્ગદર્શન',
        notes: 'Discuss travel-friendly vegetarian snack ideas.',
        status: 'pending',
        createdAt: new Date().toISOString(),
      },
      {
        id: 'appt_3',
        userId: 'client_3',
        clientName: 'Nidhi Desai',
        clientMobile: '9724033445',
        date: getDaysAgoISO(5),
        time: '11:00',
        topic: 'પ્રારંભિક વેલનેસ પરિચય અને BMI સમીક્ષા',
        notes: 'Reviewed initial wellness awareness plan.',
        status: 'completed',
        createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
      },
      {
        id: 'appt_4',
        userId: 'client_4',
        clientName: 'Rakesh Joshi',
        clientMobile: '9909044556',
        date: today,
        time: '18:30',
        topic: 'વજન વ્યવસ્થાપન ફોલો-અપ',
        notes: 'Check first two weeks walking consistency.',
        status: 'confirmed',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}
