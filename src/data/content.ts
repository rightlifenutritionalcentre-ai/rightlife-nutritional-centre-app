import type {DailyTip, NutritionArticle} from '../types';

export const ASSETS = {
  heroSanctuary: '/src/assets/images/hero_wellness_sanctuary_1798792552647.jpg',
  nutritionBowl: '/src/assets/images/nutrition_bowl_editorial_1798792552132.jpg',
  morningYoga: '/src/assets/images/lifestyle_morning_yoga_1798792553480.jpg',
  emblem: '/src/assets/images/rr_wellness_emblem_1798792551683.jpg',
};

export const DAILY_TIPS: DailyTip[] = [
  {
    id: 'tip-1',
    focusGu: 'હાઇડ્રેશન',
    focusEn: 'Hydration',
    textGu: 'સવારે ઉઠ્યા પછી ૧-૨ ગ્લાસ હૂંફાળું પાણી પીઓ. દિવસ દરમિયાન ૨.૫ થી ૩ લિટર પાણી પીવાની આદત ઊર્જા અને પાચનમાં મદદ કરે છે.',
    textEn: 'Start your morning with 1–2 glasses of warm water. Aiming for 2.5 to 3 liters daily supports steady energy and digestion.',
  },
  {
    id: 'tip-2',
    focusGu: 'સંતુલિત આહાર',
    focusEn: 'Balanced Plate',
    textGu: 'તમારી થાળીમાં અડધો ભાગ લીલા શાકભાજી-સલાડ, એક ચતુર્થાંશ પ્રોટીન (દાળ, કઠોળ, પનીર) અને એક ચતુર્થાંશ અનાજ રાખો.',
    textEn: 'Build half your plate with colorful vegetables and salad, one quarter with plant or dairy protein, and one quarter with whole grains.',
  },
  {
    id: 'tip-3',
    focusGu: 'ઊંઘ અને વિશ્રામ',
    focusEn: 'Restorative Sleep',
    textGu: 'રાત્રે ૭ થી ૮ કલાકની ગુણવત્તાયુક્ત ઊંઘ લો અને સૂવાના ૪૫ મિનિટ પહેલાં મોબાઇલ સ્ક્રીન બંધ રાખવાનો પ્રયાસ કરો.',
    textEn: 'Prioritize 7–8 hours of regular sleep each night and step away from phone screens 45 minutes before resting.',
  },
  {
    id: 'tip-4',
    focusGu: 'દૈનિક હલનચલન',
    focusEn: 'Daily Movement',
    textGu: 'દરરોજ ઓછામાં ઓછી ૩૦ મિનિટ ચાલવું, યોગ અથવા હળવી કસરત કરો. સતત નાની શરૂઆત લાંબા ગાળે મોટો ફેર લાવે છે.',
    textEn: 'Move for at least 30 minutes daily—brisk walking, yoga, or stretching. Consistency builds lasting stamina.',
  },
  {
    id: 'tip-5',
    focusGu: 'માઇન્ડફુલ ઇટિંગ',
    focusEn: 'Mindful Eating',
    textGu: 'ભોજન શાંતિથી અને ધીમે ચાવીને લો. જમતી વખતે ટીવી કે ફોન ટાળવાથી શરીરને તૃપ્તિના સંકેત યોગ્ય સમયે મળે છે.',
    textEn: 'Chew slowly and eat without screen distractions so your body naturally recognizes fullness signals.',
  },
];

export const NUTRITION_ARTICLES: NutritionArticle[] = [
  {
    id: 'art-1',
    category: 'diet',
    titleGu: 'દૈનિક સંતુલિત આહાર માર્ગદર્શન',
    titleEn: 'Daily Balanced Diet Guidance',
    summaryGu: 'ઘરના સાદા અને તાજા ભોજનથી રોજિંદા પોષક તત્વોની પૂર્તિ કેવી રીતે કરવી તેની સરળ રીત.',
    summaryEn: 'A practical framework to meet daily nourishment goals using fresh, home-cooked seasonal meals.',
    pointsGu: [
      'દરરોજ સવારનો નાસ્તો પ્રોટીન અને ફાઇબરથી ભરપૂર રાખો (ફણગાવેલા મગ, ઓટ્સ, ચીલા).',
      'ભોજનમાં અલગ-અલગ રંગના મોસમી ફળો અને લીલા શાકભાજીનો સમાવેશ કરો.',
      'વધુ તેલ, અતિશય ખાંડ અને પ્રોસેસ્ડ નાસ્તાનું પ્રમાણ ધીમે ધીમે ઘટાડો.',
      'નિયમિત સમયે ભોજન લેવાથી ઊર્જાનું સ્તર સ્થિર રહે છે.',
    ],
    pointsEn: [
      'Include protein and fiber at breakfast—sprouted moong, oats, or besan chilla.',
      'Add seasonal vegetables and colorful fruits across lunch and evening snacks.',
      'Gradually reduce deep-fried items, refined sugar, and packaged snacks.',
      'Consistent meal timings support calmer energy and digestion throughout the day.',
    ],
    readTimeMin: 4,
    image: ASSETS.nutritionBowl,
  },
  {
    id: 'art-2',
    category: 'weight',
    titleGu: 'સ્વસ્થ વજન વ્યવસ્થાપન (Weight Management)',
    titleEn: 'Sustainable Weight Management',
    summaryGu: 'કોઈપણ કઠોર ડાયટ વગર, ધીમી અને ટકાઉ આદતોથી BMI અને વજનને સંતુલનમાં રાખવાની સમજ.',
    summaryEn: 'Maintaining a comfortable weight and balanced BMI through steady, sustainable habits rather than crash diets.',
    pointsGu: [
      'અઠવાડિયામાં એક જ વાર સવારે ખાલી પેટે વજન અને BMI નોંધો.',
      'જમતાં પહેલાં ૧ ગ્લાસ પાણી પીવું અને થાળીનું માપ નિયંત્રિત રાખવું.',
      'રાત્રિનું ભોજન હળવું અને સૂવાના ૨ થી ૩ કલાક પહેલાં લેવાનો પ્રયાસ કરો.',
      'વજન ઘટાડવા અથવા વધારવા કરતાં લાંબા ગાળાની સ્વસ્થ જીવનશૈલી પર ધ્યાન આપો.',
    ],
    pointsEn: [
      'Track weight and BMI once a week at the same time in the morning.',
      'Hydrate before meals and stay mindful of comfortable portion sizes.',
      'Keep dinner light and aim to finish 2–3 hours before bedtime.',
      'Focus on steady long-term lifestyle habits rather than rapid extremes.',
    ],
    readTimeMin: 5,
    image: ASSETS.morningYoga,
  },
  {
    id: 'art-3',
    category: 'lifestyle',
    titleGu: 'સ્વસ્થ જીવનશૈલી અને દિનચર્યા',
    titleEn: 'Healthy Lifestyle & Daily Routine',
    summaryGu: 'ઊંઘ, પાણી, સૂર્યપ્રકાશ અને હળવા વ્યાયામનું સંતુલન જે દૈનિક ઉત્સાહ જાળવે છે.',
    summaryEn: 'Harmonizing morning sunlight, hydration, movement, and restful sleep to feel refreshed every day.',
    pointsGu: [
      'સવારે ૧૫ મિનિટ કુદરતી સૂર્યપ્રકાશમાં બેસવું કે ચાલવું.',
      'દર કલાકે બેઠકમાંથી ઉઠીને ૨ મિનિટ સ્ટ્રેચિંગ કરો.',
      'માનસિક શાંતિ માટે ૧૦ મિનિટ પ્રાણાયામ અથવા ઊંડા શ્વાસની કસરત.',
      'દૈનિક આદતોનો રેકોર્ડ રાખવાથી પોતાની પ્રગતિ સ્પષ્ટ દેખાય છે.',
    ],
    pointsEn: [
      'Spend 15 minutes in gentle morning sunlight with a short outdoor walk.',
      'Stand up and stretch for 2 minutes after every hour of desk work.',
      'Practice 10 minutes of deep breathing or calm pranayama daily.',
      'Logging simple habits daily builds awareness and steady accountability.',
    ],
    readTimeMin: 3,
  },
  {
    id: 'art-4',
    category: 'programs',
    titleGu: 'પર્સનલ હેલ્થ અને વેલનેસ પ્રોગ્રામ્સ',
    titleEn: 'Personal Wellness Programs',
    summaryGu: 'તમારા લક્ષ્ય મુજબ RR Wellness Team સાથે ૩૦, ૬૦ અને ૯૦ દિવસની વ્યક્તિગત માર્ગદર્શન યોજના.',
    summaryEn: 'Guided 30, 60, and 90-day wellness awareness programs tailored around your personal routine.',
    pointsGu: [
      '૩૦-દિવસ હાઇડ્રેશન અને દિનચર્યા રીસેટ પ્રોગ્રામ.',
      '૬૦-દિવસ સંતુલિત પોષણ અને BMI ટ્રેકિંગ માર્ગદર્શન.',
      '૯૦-દિવસ સંપૂર્ણ જીવનશૈલી અને સાપ્તાહિક ફોલો-અપ પ્લાન.',
      'દરેક પ્રોગ્રામ માત્ર સ્વાસ્થ્ય જાગૃતિ અને આદત નિર્માણ માટે છે.',
    ],
    pointsEn: [
      '30-Day Hydration & Daily Routine Reset program.',
      '60-Day Balanced Nutrition & BMI Tracking check-ins.',
      '90-Day Holistic Lifestyle & Weekly Progress Follow-up.',
      'All programs focus purely on wellness awareness and habit building.',
    ],
    readTimeMin: 4,
  },
  {
    id: 'art-5',
    category: 'tips',
    titleGu: 'પાણી, ફાઇબર અને ઊર્જા માટે સરળ ટીપ્સ',
    titleEn: 'Quick Everyday Wellness Tips',
    summaryGu: 'વ્યસ્ત દિવસમાં પણ સહેલાઈથી અમલમાં મૂકી શકાય તેવી નાની પણ અસરકારક આદતો.',
    summaryEn: 'Small, realistic shifts you can apply effortlessly even during busy workdays.',
    pointsGu: [
      'સાથે હંમેશા ફરી ભરી શકાય તેવી પાણીની બોટલ રાખો.',
      'ભોજન વચ્ચે ભૂખ લાગે ત્યારે શેકેલા ચણા, મખાના કે ફળ પસંદ કરો.',
      'બપોર પછી વધુ ચા/કોફી લેવાનું ટાળો જેથી રાત્રે ઊંઘ સારી આવે.',
      'સપ્તાહમાં એકવાર પોતાનો Weekly Wellness Report ચકાસો.',
    ],
    pointsEn: [
      'Carry a refillable glass or steel water bottle everywhere.',
      'Keep roasted chana, makhana, or whole fruits handy for smart snacking.',
      'Limit late-afternoon caffeine to protect evening sleep quality.',
      'Review your Weekly Wellness Report once a week to stay motivated.',
    ],
    readTimeMin: 3,
  },
  {
    id: 'art-6',
    category: 'awareness',
    titleGu: 'પોષણ જાગૃતિ અને લેબલ સમજ',
    titleEn: 'Nutrition Awareness & Label Basics',
    summaryGu: 'ખોરાકના પેકેટ પરની માહિતી સમજવી અને ખાંડ-સોડિયમની સાચી ઓળખ રાખવી.',
    summaryEn: 'Understanding everyday nutrition basics so you can choose wholesome options with confidence.',
    pointsGu: [
      'પેકેટ ફૂડ ખરીદતી વખતે પ્રથમ ૩ સામગ્રી અને વધારાની ખાંડ (Added Sugar) જુઓ.',
      'પ્રોટીન માટે દાળ, મગ, ચણા, દહીં, પનીર અને બદામ-અખરોટ ઉત્તમ સ્ત્રોત છે.',
      'પાણી અને ફાઇબરનું યોગ્ય પ્રમાણ આખો દિવસ હળવાશ આપે છે.',
      'કોઈપણ તબીબી સમસ્યા માટે હંમેશા લાયકાત ધરાવતા ડૉક્ટરની સલાહ લો.',
    ],
    pointsEn: [
      'Check the first three ingredients and added sugar levels on packaged snacks.',
      'Dal, sprouts, curd, paneer, and nuts provide wholesome everyday protein.',
      'Pairing adequate water with dietary fiber supports digestive comfort.',
      'Always consult a qualified healthcare professional for medical concerns.',
    ],
    readTimeMin: 4,
  },
];

export const APPOINTMENT_TOPICS = {
  gu: [
    'પ્રારંભિક વેલનેસ પરિચય અને BMI સમીક્ષા',
    'દૈનિક આહાર અને પોષણ માર્ગદર્શન',
    'વજન વ્યવસ્થાપન ફોલો-અપ',
    'સાપ્તાહિક પ્રગતિ સમીક્ષા',
    'પર્સનલ હેલ્થ પ્રોગ્રામ પરામર્શ',
  ],
  en: [
    'Wellness Introduction & BMI Review',
    'Daily Diet & Nutrition Guidance',
    'Weight Management Follow-up',
    'Weekly Progress Review',
    'Personal Wellness Program Session',
  ],
};

export const ACTIVITY_TYPES = {
  gu: ['ચાલવું (Walking)', 'યોગ અને પ્રાણાયામ', 'હળવી કસરત / સ્ટ્રેચિંગ', 'સાયકલિંગ', 'ઘરનું સક્રિય કામ', 'આરામનો દિવસ'],
  en: ['Brisk Walking', 'Yoga & Pranayama', 'Light Exercise / Stretching', 'Cycling', 'Active Home Routine', 'Rest Day'],
};
