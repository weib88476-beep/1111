import React, { useState } from 'react';
import { Mountain } from 'lucide-react';

interface CaveImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackLabel?: string;
}

export const CaveImage: React.FC<CaveImageProps> = ({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#0E2440] via-[#071223] to-[#040A14] text-ink-secondary ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              'radial-gradient(60% 60% at 30% 20%, rgba(125,232,255,0.28), transparent 70%), radial-gradient(50% 50% at 80% 80%, rgba(233,192,126,0.2), transparent 70%)',
          }}
        />
        <Mountain className="relative h-8 w-8 text-ice/70" strokeWidth={1.5} />
        {fallbackLabel && (
          <span className="relative mt-2 px-3 text-center text-xs text-ink-secondary">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#071223] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`h-full w-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
