import React, { useState } from 'react';
import { FaithTradition } from '../types/portal';

interface PortraitFrameProps {
  photoUrl?: string;
  fullName: string;
  initials: string;
  faith: FaithTradition;
  className?: string;
}

export const PortraitFrame: React.FC<PortraitFrameProps> = ({
  photoUrl,
  fullName,
  initials,
  faith,
  className = 'w-full aspect-[3/4]',
}) => {
  const [failed, setFailed] = useState(false);

  if (photoUrl && !failed) {
    return (
      <div className={`relative overflow-hidden bg-[#F3EFE6] ${className}`}>
        <img
          src={photoUrl}
          alt={`Memorial portrait of ${fullName}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-b from-[#F5F1E8] to-[#EBE4D4] flex flex-col items-center justify-center p-4 text-center ${className}`}
      role="img"
      aria-label={`Archival memorial crest for ${fullName}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-24 h-24 text-[#B0893E]/80"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <circle cx="60" cy="60" r="52" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
        <circle cx="60" cy="60" r="44" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
        {faith === 'christian' && (
          <path d="M60 18V32M54 24H66" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        )}
        {faith === 'hindu' && (
          <path
            d="M60 17C63 22 65 25 60 30C55 25 57 22 60 17Z"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="currentColor"
            fillOpacity="0.15"
          />
        )}
        {faith === 'muslim' && (
          <path
            d="M64 20A7 7 0 1 0 64 30A5.2 5.2 0 1 1 64 20Z"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="currentColor"
            fillOpacity="0.15"
          />
        )}
        {faith === 'secular' && (
          <circle cx="60" cy="24" r="3.5" stroke="currentColor" strokeWidth="1.2" />
        )}
        <text
          x="60"
          y="70"
          textAnchor="middle"
          fill="#1E293B"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="28"
          fontWeight="600"
        >
          {initials}
        </text>
      </svg>
      <span className="mt-1 text-[11px] tracking-widest uppercase text-[#8E6D2F] font-medium">
        In Memoriam
      </span>
    </div>
  );
};
