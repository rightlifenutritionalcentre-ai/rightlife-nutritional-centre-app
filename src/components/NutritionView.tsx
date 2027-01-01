import React, {useState} from 'react';
import {Bookmark, CheckCircle2, Info} from 'lucide-react';
import {NUTRITION_ARTICLES} from '../data/content';
import {useApp} from './AppContext';
import {nutritionCategoryLabels, t} from '../i18n';
import type {NutritionCategory} from '../types';

const CATEGORIES: Array<NutritionCategory | 'all'> = [
  'all',
  'diet',
  'weight',
  'lifestyle',
  'programs',
  'tips',
  'awareness',
];

export const NutritionView: React.FC = () => {
  const {currentUser, lang, toggleSavedTip, notify} = useApp();
  const [activeCategory, setActiveCategory] = useState<NutritionCategory | 'all'>('all');
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const savedIds = currentUser?.savedTips || [];
  const filtered = NUTRITION_ARTICLES.filter((art) => {
    const matchesCat = activeCategory === 'all' || art.category === activeCategory;
    const matchesSaved = !showSavedOnly || savedIds.includes(art.id);
    return matchesCat && matchesSaved;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl font-semibold text-[#0E3B2E]">
            {t(lang, 'સ્વાસ્થ્ય અને પોષણ માર્ગદર્શન', 'Health & Nutrition Management')}
          </h1>
          <p className="text-sm text-[#4C6158] mt-1">
            {t(
              lang,
              'સંતુલિત આહાર, વજન વ્યવસ્થાપન, સ્વસ્થ જીવનશૈલી અને દૈનિક ટીપ્સ.',
              'Balanced diet guidance, weight management, healthy lifestyle routines, and daily tips.'
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSavedOnly((s) => !s)}
          className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-medium min-h-[42px] whitespace-nowrap cursor-pointer transition-colors ${
            showSavedOnly
              ? 'bg-[#0E3B2E] border-[#0E3B2E] text-white'
              : 'bg-white border-[#E0E7E3] text-[#0E3B2E] hover:bg-[#F6F8F6]'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5" />
          {t(lang, `સાચવેલ (${savedIds.length})`, `Saved (${savedIds.length})`)}
        </button>
      </div>

      {/* Category Filter Segmented Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setActiveCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors min-h-[40px] cursor-pointer ${
              activeCategory === cat
                ? 'bg-[#0E3B2E] text-white'
                : 'bg-white border border-[#E0E7E3] text-[#4C6158] hover:text-[#0E3B2E]'
            }`}
          >
            {nutritionCategoryLabels[cat][lang]}
          </button>
        ))}
      </div>

      {/* Awareness Notice */}
      <div className="rounded-xl bg-[#F7F1E3] border border-[#C6A15B]/35 px-4 py-3 flex items-start gap-3 text-xs text-[#0E3B2E]">
        <Info className="w-4 h-4 text-[#8F6E2E] shrink-0 mt-0.5" />
        <span>
          {t(
            lang,
            'અહીં આપેલી બધી માહિતી માત્ર સ્વાસ્થ્ય અને પોષણ જાગૃતિ માટે છે. કોઈપણ તબીબી નિદાન કે સારવાર માટે ડૉક્ટરનો સંપર્ક કરો.',
            'All content provided here is for general wellness and nutrition awareness only — not medical diagnosis or treatment.'
          )}
        </span>
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E0E7E3] py-12 text-center text-sm text-[#4C6158]">
          {t(lang, 'આ કેટેગરીમાં કોઈ સાચવેલી માહિતી મળી નથી.', 'No articles match the selected filter.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((art) => {
            const isSaved = savedIds.includes(art.id);
            const hasImage = art.image && !imgErrors[art.id];
            return (
              <article
                key={art.id}
                className="rounded-2xl bg-white border border-[#E0E7E3] overflow-hidden flex flex-col"
              >
                {hasImage && (
                  <div className="h-48 overflow-hidden bg-[#EBF1EE]">
                    <img
                      src={art.image}
                      alt={lang === 'gu' ? art.titleGu : art.titleEn}
                      referrerPolicy="no-referrer"
                      onError={() => setImgErrors((prev) => ({...prev, [art.id]: true}))}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 sm:p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs font-medium text-[#8F6E2E]">
                      {nutritionCategoryLabels[art.category][lang]} · {art.readTimeMin} {t(lang, 'મિનિટ વાંચન', 'min read')}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        toggleSavedTip(art.id);
                        notify(
                          isSaved
                            ? t(lang, 'બુકમાર્ક દૂર થયો.', 'Removed from saved guides.')
                            : t(lang, 'માર્ગદર્શન સાચવવામાં આવ્યું.', 'Saved to your favorites.')
                        );
                      }}
                      className={`p-2 rounded-lg transition-colors min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer ${
                        isSaved ? 'bg-[#F7F1E3] text-[#8F6E2E]' : 'text-[#4C6158] hover:bg-[#F6F8F6]'
                      }`}
                      aria-label={isSaved ? 'Unsave guide' : 'Save guide'}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <h3 className="mt-2 font-[var(--font-display)] text-lg font-semibold text-[#0E3B2E]">
                    {lang === 'gu' ? art.titleGu : art.titleEn}
                  </h3>
                  <p className="mt-2 text-sm text-[#4C6158] leading-relaxed">
                    {lang === 'gu' ? art.summaryGu : art.summaryEn}
                  </p>

                  <ul className="mt-4 pt-4 border-t border-[#E8EEEA] space-y-2 text-sm text-[#11241D]">
                    {(lang === 'gu' ? art.pointsGu : art.pointsEn).map((pt, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#0E3B2E] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
