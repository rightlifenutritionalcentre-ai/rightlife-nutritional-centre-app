import type {AppointmentStatus, BMIRecord, Language, NavSection, NutritionCategory, ReportPeriod} from './types';

export const navLabels: Record<NavSection, Record<Language, string>> = {
  dashboard: {gu: 'ડેશબોર્ડ', en: 'Dashboard'},
  bmi: {gu: 'BMI કેલ્ક્યુલેટર', en: 'BMI Calculator'},
  daily: {gu: 'દૈનિક રેકોર્ડ', en: 'Daily Records'},
  nutrition: {gu: 'પોષણ માર્ગદર્શન', en: 'Nutrition'},
  clients: {gu: 'ક્લાયન્ટ મેનેજમેન્ટ', en: 'Clients'},
  appointments: {gu: 'એપોઇન્ટમેન્ટ', en: 'Appointments'},
  reports: {gu: 'રિપોર્ટ્સ', en: 'Reports'},
  profile: {gu: 'પ્રોફાઇલ અને સેટિંગ્સ', en: 'Profile & Settings'},
};

export const bmiCategoryLabels: Record<
  BMIRecord['category'],
  {label: Record<Language, string>; guidance: Record<Language, string>; colorClass: string}
> = {
  underweight: {
    label: {gu: 'ઓછું વજન (Underweight)', en: 'Underweight (<18.5)'},
    guidance: {
      gu: 'પોષક તત્વોથી ભરપૂર સંતુલિત આહાર, નિયમિત ભોજન અને પર્યાપ્ત ઊંઘ પર ધ્યાન આપો.',
      en: 'Focus on nutrient-dense balanced meals, consistent meal timing, and restorative rest.',
    },
    colorClass: 'text-[#8F6E2E]',
  },
  normal: {
    label: {gu: 'સંતુલિત શ્રેણી (Healthy Range)', en: 'Healthy Range (18.5–24.9)'},
    guidance: {
      gu: 'તમારી હાલની જીવનશૈલી, પાણીનું પ્રમાણ અને દૈનિક હલનચલન સતત જાળવી રાખો.',
      en: 'Keep maintaining your steady hydration, balanced plate habits, and daily activity.',
    },
    colorClass: 'text-[#0E3B2E]',
  },
  overweight: {
    label: {gu: 'વધુ વજન (Overweight)', en: 'Overweight (25.0–29.9)'},
    guidance: {
      gu: 'નિયમિત ૩૦ મિનિટ ચાલવું, હળવું રાત્રિભોજન અને થાળીના માપ પર ધ્યાન આપો.',
      en: 'Consider steady daily walking, lighter dinners, and mindful portion awareness.',
    },
    colorClass: 'text-[#9A5B13]',
  },
  obese: {
    label: {gu: 'વધુ કાળજી જરૂરી (Obesity Range)', en: 'Obesity Range (30.0+)'},
    guidance: {
      gu: 'ધીમી અને સુરક્ષિત દૈનિક આદતો શરૂ કરો. તબીબી માર્ગદર્શન માટે ડૉક્ટરની સલાહ લો.',
      en: 'Build gentle, steady daily habits and consult a qualified doctor for medical advice.',
    },
    colorClass: 'text-[#9F2D20]',
  },
};

export const appointmentStatusLabels: Record<AppointmentStatus, Record<Language, string>> = {
  pending: {gu: 'બાકી (Pending)', en: 'Pending'},
  confirmed: {gu: 'મંજૂર (Confirmed)', en: 'Confirmed'},
  completed: {gu: 'પૂર્ણ (Completed)', en: 'Completed'},
  cancelled: {gu: 'રદ (Cancelled)', en: 'Cancelled'},
};

export const nutritionCategoryLabels: Record<NutritionCategory | 'all', Record<Language, string>> = {
  all: {gu: 'બધા', en: 'All'},
  diet: {gu: 'આહાર અને પોષણ', en: 'Diet & Nutrition'},
  weight: {gu: 'વજન વ્યવસ્થાપન', en: 'Weight Management'},
  lifestyle: {gu: 'સ્વસ્થ જીવનશૈલી', en: 'Healthy Lifestyle'},
  programs: {gu: 'હેલ્થ પ્રોગ્રામ્સ', en: 'Programs'},
  tips: {gu: 'દૈનિક ટીપ્સ', en: 'Daily Tips'},
  awareness: {gu: 'પોષણ જાગૃતિ', en: 'Awareness'},
};

export const periodLabels: Record<ReportPeriod, Record<Language, string>> = {
  daily: {gu: 'દૈનિક', en: 'Daily'},
  weekly: {gu: 'સાપ્તાહિક', en: 'Weekly'},
  monthly: {gu: 'માસિક', en: 'Monthly'},
  quarterly: {gu: 'ત્રિમાસિક', en: 'Quarterly'},
  yearly: {gu: 'વાર્ષિક', en: 'Yearly'},
  custom: {gu: 'તારીખ મુજબ', en: 'Custom Range'},
};

export const t = (lang: Language, gu: string, en: string) => (lang === 'gu' ? gu : en);
