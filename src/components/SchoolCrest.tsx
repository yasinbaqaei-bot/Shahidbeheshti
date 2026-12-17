import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface SchoolCrestProps {
  logoUrl?: string;
  schoolName: string;
  className?: string;
}

export function SchoolCrest({ logoUrl, schoolName, className = 'w-9 h-9' }: SchoolCrestProps) {
  const [imgError, setImgError] = useState(false);

  if (logoUrl && !imgError) {
    return (
      <img
        src={logoUrl}
        alt={schoolName}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${className} rounded-lg object-cover border border-amber-400/40 bg-white`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 44 44"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <rect width="44" height="44" rx="10" fill="#0B192C" />
      <rect x="2" y="2" width="40" height="40" rx="8" stroke="#C89B3C" strokeOpacity="0.65" strokeWidth="1.2" />
      <path
        d="M22 9L32 14V23.5C32 29.4 27.7 34.4 22 36C16.3 34.4 12 29.4 12 23.5V14L22 9Z"
        fill="#1E3A8A"
        stroke="#E5C158"
        strokeWidth="1.4"
      />
      <path
        d="M17.5 19.5C19 18.8 20.6 19 22 20C23.4 19 25 18.8 26.5 19.5V26.5C25 25.8 23.4 26 22 27C20.6 26 19 25.8 17.5 26.5V19.5Z"
        fill="#FFFFFF"
        fillOpacity="0.95"
      />
      <path d="M22 20V27" stroke="#0B192C" strokeWidth="1.2" />
    </svg>
  );
}

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({ src, alt, className = '', fallbackTitle }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B192C] via-[#132B4E] to-[#1E3A8A] text-amber-200 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <BookOpen className="w-8 h-8 mb-2 opacity-80" />
        <span className="text-xs font-medium text-white/90 line-clamp-2 max-w-[14rem]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
