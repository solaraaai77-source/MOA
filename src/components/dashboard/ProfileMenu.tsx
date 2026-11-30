import React, { useEffect, useRef, useState } from 'react';
import { Bell, Palette, Settings, User } from 'lucide-react';

export type ProfileMenuTarget = 'account' | 'theme' | 'notifications' | 'all';

interface ProfileMenuProps {
  nickname: string;
  school: string;
  department: string;
  grade: string;
  isSettingsActive: boolean;
  onSelectTarget: (target: ProfileMenuTarget) => void;
}

const MENU_ITEMS: {
  target: ProfileMenuTarget;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { target: 'account', label: '내 계정', icon: User },
  { target: 'theme', label: '테마 꾸미기', icon: Palette },
  { target: 'notifications', label: '알림 설정', icon: Bell },
  { target: 'all', label: '설정', icon: Settings },
];

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  nickname,
  school,
  department,
  grade,
  isSettingsActive,
  onSelectTarget,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (target: ProfileMenuTarget) => {
    setOpen(false);
    onSelectTarget(target);
  };

  const affiliationParts = [school, department, grade].filter(Boolean);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="프로필 메뉴"
        aria-expanded={open}
        aria-haspopup="menu"
        title={`${nickname} · 프로필 및 설정`}
        className={`w-9 h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--theme-primary)] ${
          open || isSettingsActive
            ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] border-[var(--theme-primary)] ring-2 ring-[var(--theme-primary)]/25 shadow-xs'
            : 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)] border-[var(--theme-primary)]/30 hover:border-[var(--theme-primary)] hover:brightness-95'
        }`}
      >
        <User className="w-4 h-4 stroke-[2.2]" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="프로필 및 설정 메뉴"
          className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] shadow-lg backdrop-blur-md py-1.5 z-50"
        >
          {/* User Identity Summary: Nickname, School, Department, Grade */}
          <div className="px-3.5 py-3 border-b border-[var(--theme-divider)] flex items-start gap-2.5 min-w-0">
            <span className="mt-0.5 w-8 h-8 rounded-full bg-[var(--theme-soft)] text-[var(--theme-soft-text)] border border-[var(--theme-primary)]/25 flex items-center justify-center shrink-0">
              <User className="w-4 h-4" />
            </span>
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-sm font-bold text-[var(--theme-text)] truncate">
                {nickname}
              </p>
              {affiliationParts.length > 0 ? (
                <p className="text-[11px] text-[var(--theme-text-muted)] leading-snug break-words">
                  {affiliationParts.join(' · ')}
                </p>
              ) : (
                <p className="text-[11px] text-[var(--theme-text-muted)]">
                  내 계정에서 학교·학과·학년을 입력할 수 있어요
                </p>
              )}
            </div>
          </div>

          {/* Profile Menu Actions */}
          <div className="p-1.5 space-y-0.5">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.target}
                  type="button"
                  role="menuitem"
                  onClick={() => handleSelect(item.target)}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl flex items-center gap-2.5 text-sm font-medium text-[var(--theme-text)] hover:bg-[var(--theme-soft)] hover:text-[var(--theme-soft-text)] transition-colors text-left whitespace-nowrap cursor-pointer"
                >
                  <Icon className="w-4 h-4 text-[var(--theme-primary-text)] shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
