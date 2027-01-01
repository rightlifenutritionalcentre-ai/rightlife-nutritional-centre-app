import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/usePWAInstall';
import {useApp} from './AppContext';
import {t} from '../i18n';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const {lang} = useApp();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2 rounded-xl bg-[#8F6E2E] px-3.5 py-2 text-xs font-medium text-white shadow-md">
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>
        {t(
          lang,
          'ઓફલાઇન મોડ — તમારા બધા રેકોર્ડ સુરક્ષિત છે.',
          'Offline mode — your local records remain accessible.'
        )}
      </span>
    </div>
  );
};
