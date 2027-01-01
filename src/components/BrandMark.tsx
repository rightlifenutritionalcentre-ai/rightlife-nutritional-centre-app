import React, {useState} from 'react';
import {ASSETS} from '../data/content';

interface BrandMarkProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export const BrandMark: React.FC<BrandMarkProps> = ({variant = 'light', compact = false}) => {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="flex items-center gap-3 shrink-0">
      <div className="w-9 h-9 rounded-xl overflow-hidden bg-[#0E3B2E] border border-[#C6A15B]/40 flex items-center justify-center shrink-0">
        {!imgError ? (
          <img
            src={ASSETS.emblem}
            alt="RR Wellness Team"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-[var(--font-display)] text-sm font-semibold text-[#C6A15B]">
            RR
          </span>
        )}
      </div>
      {!compact && (
        <span
          className={`font-[var(--font-display)] text-[17px] font-semibold tracking-tight whitespace-nowrap shrink-0 ${
            variant === 'light' ? 'text-white' : 'text-[#0E3B2E]'
          }`}
        >
          RR Wellness Team
        </span>
      )}
    </div>
  );
};
