import React, {useState} from 'react';
import {Download, Share, Smartphone, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {useApp} from './AppContext';
import {t} from '../i18n';

interface PWAInstallButtonProps {
  variant?: 'header' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({variant = 'header'}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const {lang, notify} = useApp();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled && variant === 'header') {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (ok) {
        notify(t(lang, 'એપ સફળતાપૂર્વક મોબાઇલમાં ઇન્સ્ટોલ થઈ ગઈ.', 'App installed on your device successfully.'));
      }
      return;
    }
    setShowGuide(true);
  };

  if (variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={handleClick}
          disabled={isInstalled}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] px-5 py-3 text-sm font-medium text-white hover:bg-[#165241] disabled:opacity-60 transition-colors min-h-[44px] whitespace-nowrap cursor-pointer"
        >
          {isInstalled ? <Smartphone className="w-4 h-4 text-[#C6A15B]" /> : <Download className="w-4 h-4 text-[#C6A15B]" />}
          {isInstalled
            ? t(lang, 'એપ પહેલેથી ઇન્સ્ટોલ છે', 'Already Installed')
            : isInstallable
            ? t(lang, 'મોબાઇલમાં App Install કરો', 'Install App Now')
            : t(lang, 'મોબાઇલ ઇન્સ્ટોલ માર્ગદર્શન', 'Mobile Install Guide')}
        </button>
        {showGuide && <InstallGuideModal lang={lang} isIOS={isIOS} onClose={() => setShowGuide(false)} />}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#C6A15B]/50 bg-[#F7F1E3] px-3 py-2 text-xs font-medium text-[#0E3B2E] hover:bg-[#EFE4CC] transition-colors min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 text-[#8F6E2E]" />
        <span className="hidden sm:inline">{t(lang, 'એપ ઇન્સ્ટોલ', 'Install App')}</span>
      </button>
      {showGuide && <InstallGuideModal lang={lang} isIOS={isIOS} onClose={() => setShowGuide(false)} />}
    </>
  );
};

const InstallGuideModal: React.FC<{lang: 'gu' | 'en'; isIOS: boolean; onClose: () => void}> = ({
  lang,
  isIOS,
  onClose,
}) => (
  <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#09261E]/60 backdrop-blur-sm p-0 sm:p-4">
    <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white p-6 border border-[#E0E7E3]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-[#0E3B2E]">
            {t(lang, 'મોબાઇલ હોમ સ્ક્રીન પર ઇન્સ્ટોલ કરો', 'Install on Mobile Home Screen')}
          </h3>
          <p className="mt-1 text-sm text-[#4C6158]">
            {t(
              lang,
              'RR Wellness Team એપને APK વગર સીધી Android અને iPhone પર App તરીકે ઇન્સ્ટોલ કરો.',
              'Add RR Wellness Team directly to your Android or iPhone as a full-screen standalone app.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-2 rounded-lg text-[#4C6158] hover:bg-[#F6F8F6] min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-5 space-y-4 text-sm text-[#11241D]">
        {isIOS ? (
          <div className="rounded-xl bg-[#F6F8F6] p-4 space-y-2 border border-[#E0E7E3]">
            <p className="font-semibold text-[#0E3B2E] flex items-center gap-2">
              <Share className="w-4 h-4 text-[#8F6E2E]" />
              {t(lang, 'iPhone / iPad (Safari):', 'iPhone / iPad (Safari):')}
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-[#4C6158]">
              <li>{t(lang, 'નીચે Safari માં Share બટન દબાવો.', 'Tap the Share button in Safari.')}</li>
              <li>{t(lang, 'નીચે સ્ક્રોલ કરી "Add to Home Screen" પસંદ કરો.', 'Scroll and tap "Add to Home Screen".')}</li>
              <li>{t(lang, 'ઉપર "Add" દબાવી ઇન્સ્ટોલ પૂર્ણ કરો.', 'Tap "Add" to finish installing.')}</li>
            </ol>
          </div>
        ) : (
          <div className="rounded-xl bg-[#F6F8F6] p-4 space-y-2 border border-[#E0E7E3]">
            <p className="font-semibold text-[#0E3B2E] flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#8F6E2E]" />
              {t(lang, 'Android (Chrome):', 'Android (Chrome):')}
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-[#4C6158]">
              <li>{t(lang, 'બ્રાઉઝરના ઉપરના ખૂણે 3-ડોટ મેનૂ (⋮) ખોલો.', 'Open the browser menu (⋮) in Chrome.')}</li>
              <li>{t(lang, '"Install app" અથવા "Add to Home screen" પસંદ કરો.', 'Tap "Install app" or "Add to Home screen".')}</li>
              <li>{t(lang, 'RR Wellness Team આઇકન તમારા ફોનમાં આવી જશે.', 'The RR Wellness Team icon will appear on your home screen.')}</li>
            </ol>
          </div>
        )}
        <p className="text-xs text-[#4C6158]">
          {t(
            lang,
            'નોંધ: ઓફલાઇન સપોર્ટ અને ઝડપી મોબાઇલ ઉપયોગ માટે PWA સક્રિય છે.',
            'Note: Offline caching and standalone mobile launch are ready.'
          )}
        </p>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full rounded-xl bg-[#0E3B2E] py-3 text-sm font-medium text-white hover:bg-[#165241] transition-colors min-h-[44px] cursor-pointer"
      >
        {t(lang, 'સમજાઈ ગયું', 'Got it')}
      </button>
    </div>
  </div>
);
