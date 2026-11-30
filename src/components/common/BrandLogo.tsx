import React from 'react';

interface BrandLogoProps {
  onClick?: () => void;
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ onClick, size = 'md' }) => {
  const content = (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <span
        className={`inline-flex items-center justify-center rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)] shadow-sm ${
          size === 'sm' ? 'w-7 h-7' : 'w-8 h-8'
        }`}
        aria-hidden="true"
      >
        <svg
          width={size === 'sm' ? '16' : '18'}
          height={size === 'sm' ? '16' : '18'}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
      </span>
      <span
        className={`font-extrabold tracking-[0.12em] uppercase text-[var(--theme-text)] ${
          size === 'sm' ? 'text-[17px]' : 'text-[20px]'
        }`}
        style={{
          fontFamily:
            "'Plus Jakarta Sans', 'Pretendard Variable', 'Noto Sans KR', sans-serif",
        }}
      >
        MO<span className="text-[var(--theme-primary-text)]">A</span>
      </span>
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
      >
        {content}
      </button>
    );
  }

  return content;
};
