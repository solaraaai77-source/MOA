import React from 'react';
import { Check } from 'lucide-react';
import { ThemeId } from '../../types/assignment';

interface CompletionIconProps {
  themeId?: ThemeId;
  className?: string;
}

export const CatPawIcon: React.FC<{ className?: string }> = ({
  className = 'w-3.5 h-3.5',
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <ellipse cx="7" cy="8.5" rx="1.9" ry="2.5" />
    <ellipse cx="12" cy="6.8" rx="1.9" ry="2.5" />
    <ellipse cx="17" cy="8.5" rx="1.9" ry="2.5" />
    <ellipse cx="4.5" cy="13" rx="1.7" ry="2.1" transform="rotate(-18 4.5 13)" />
    <path d="M12 11.4c-3.1 0-5.4 2.2-5.4 4.7 0 1.8 1.5 3.1 3.3 3.1.8 0 1.5-.3 2.1-.3.6 0 1.3.3 2.1.3 1.8 0 3.3-1.3 3.3-3.1 0-2.5-2.3-4.7-5.4-4.7z" />
  </svg>
);

export const CompletionIcon: React.FC<CompletionIconProps> = ({
  themeId,
  className = 'w-3.5 h-3.5',
}) => {
  if (themeId === 'lavender-cat') {
    return <CatPawIcon className={className} />;
  }
  return <Check className={className} strokeWidth={2.5} />;
};
