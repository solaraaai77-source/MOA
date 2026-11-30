import React, { useEffect, useState } from 'react';
import {
  Bell,
  CalendarDays,
  Check,
  LayoutDashboard,
  ListTodo,
  Moon,
  Plus,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { ColorMode } from '../../types/assignment';
import { getThemeTokens, ThemeDefinition } from '../../utils/themes';
import { CompletionIcon } from '../common/CompletionIcon';

interface ThemeFullScreenPreviewModalProps {
  open: boolean;
  theme: ThemeDefinition | null;
  initialColorMode: ColorMode;
  isCurrentlyApplied: boolean;
  onApply: (theme: ThemeDefinition, mode: ColorMode) => void;
  onClose: () => void;
}

export const ThemeFullScreenPreviewModal: React.FC<ThemeFullScreenPreviewModalProps> = ({
  open,
  theme,
  initialColorMode,
  isCurrentlyApplied,
  onApply,
  onClose,
}) => {
  const [previewMode, setPreviewMode] = useState<ColorMode>(initialColorMode);

  useEffect(() => {
    if (open) {
      setPreviewMode(initialColorMode);
    }
  }, [open, initialColorMode, theme?.id]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open || !theme) return null;

  const tokens = getThemeTokens(theme.id, previewMode);

  const cssVars = {
    '--theme-primary': tokens.primary,
    '--theme-primary-hover': tokens.primaryHover,
    '--theme-on-primary': tokens.onPrimary,
    '--theme-primary-text': tokens.primaryText,
    '--theme-soft': tokens.soft,
    '--theme-soft-text': tokens.softText,
    '--theme-bg': tokens.bg,
    '--theme-surface': tokens.surface,
    '--theme-surface-muted': tokens.surfaceMuted,
    '--theme-border': tokens.border,
    '--theme-divider': tokens.divider,
    '--theme-text': tokens.text,
    '--theme-text-muted': tokens.textMuted,
  } as React.CSSProperties;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${theme.name} 테마 전체 화면 미리보기`}
      style={cssVars}
      className="fixed inset-0 z-50 w-full overflow-y-auto text-[var(--theme-text)]"
    >
      {/* Fixed Background Canvas + Repeating Pattern */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundColor: tokens.bg,
          backgroundImage: tokens.patternImage,
          backgroundSize: tokens.patternSize,
          backgroundRepeat: 'repeat',
          backgroundPosition: '0 0',
        }}
      />

      {/* Sticky Top Control Bar */}
      <header className="sticky top-0 z-20 w-full bg-[var(--theme-surface)] backdrop-blur-md border-b border-[var(--theme-border)]">
        <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-2.5 min-h-16 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span
              className="w-7 h-7 rounded-full border border-black/10 shrink-0 flex items-center justify-center"
              style={{ backgroundColor: theme.swatchHex }}
            >
              {isCurrentlyApplied && (
                <Check className="w-3.5 h-3.5 text-[#24233B]" strokeWidth={2.6} />
              )}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="text-sm sm:text-base font-bold text-[var(--theme-text)] truncate">
                  {theme.name} 테마 미리보기
                </h2>
                <span className="text-[11px] font-semibold text-[var(--theme-primary-text)] hidden sm:inline">
                  · {theme.swatchHex}
                </span>
              </div>
              {theme.description && (
                <p className="text-xs text-[var(--theme-text-muted)] truncate hidden sm:block">
                  {theme.description}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewMode((m) => (m === 'light' ? 'dark' : 'light'))}
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
              title="미리보기 밝기 전환"
            >
              {previewMode === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[var(--theme-primary-text)]" />
                  <span className="hidden sm:inline">라이트 보기</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[var(--theme-primary-text)]" />
                  <span className="hidden sm:inline">다크 보기</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>닫기</span>
            </button>

            <button
              type="button"
              onClick={() => onApply(theme, previewMode)}
              className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs sm:text-sm font-bold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>적용하기</span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Workspace Simulation */}
      <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 pb-[calc(2.5rem+env(safe-area-inset-bottom,0px))]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Mock Sidebar */}
          <aside className="hidden lg:flex lg:col-span-3 min-w-0 flex-col rounded-2xl bg-[var(--theme-surface)] backdrop-blur-md border border-[var(--theme-border)] p-4 space-y-1.5">
            <div className="px-2 pb-3 mb-2 border-b border-[var(--theme-divider)] flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-extrabold flex items-center justify-center shrink-0">
                M
              </span>
              <span
                className="text-sm font-extrabold tracking-[0.1em] text-[var(--theme-text)]"
                style={{
                  fontFamily:
                    "'Plus Jakarta Sans', 'Pretendard Variable', 'Noto Sans KR', sans-serif",
                }}
              >
                MOA
              </span>
            </div>
            {[
              { icon: LayoutDashboard, label: '대시보드', active: true },
              { icon: ListTodo, label: '내 과제', active: false },
              { icon: CalendarDays, label: '캘린더', active: false },
              { icon: Bell, label: '알림 센터', active: false },
              { icon: Settings, label: '설정', active: false },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-semibold ${
                    item.active
                      ? 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)]'
                      : 'text-[var(--theme-text-muted)]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      item.active
                        ? 'text-[var(--theme-primary-text)]'
                        : 'text-[var(--theme-text-muted)]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
              );
            })}
          </aside>

          {/* Mock Main Content */}
          <div className="lg:col-span-9 min-w-0 space-y-5">
            {/* Mock Greeting + Primary CTA */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[var(--theme-primary-text)]">
                  전체 화면 테마 미리보기
                </p>
                <h3 className="mt-1 text-xl sm:text-2xl font-bold text-[var(--theme-text)]">
                  오늘의 과제를 깔끔하게 정리해 볼까요?
                </h3>
              </div>
              <span className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs sm:text-sm font-semibold shadow-sm self-start sm:self-auto whitespace-nowrap shrink-0">
                <Plus className="w-4 h-4" />
                <span>과제 추가</span>
              </span>
            </div>

            {/* Mock KPI Row */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
              <div className="min-w-0 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-4">
                <p className="text-xs text-[var(--theme-text-muted)]">남은 과제</p>
                <p className="mt-1.5 text-2xl font-bold text-[var(--theme-text)] tabular-nums">
                  4개
                </p>
              </div>
              <div className="min-w-0 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-4">
                <p className="text-xs text-[var(--theme-text-muted)]">마감 임박</p>
                <p className="mt-1.5 text-2xl font-bold text-[#C83246] dark:text-rose-400 tabular-nums">
                  2개
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 min-w-0 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--theme-text-muted)]">완료율</span>
                  <span className="font-bold text-[var(--theme-primary-text)] tabular-nums">
                    72%
                  </span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-[var(--theme-soft)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--theme-primary)]"
                    style={{ width: '72%' }}
                  />
                </div>
              </div>
            </div>

            {/* Mock Assignment Cards + Mini Calendar */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              {/* Tasks */}
              <div className="md:col-span-7 min-w-0 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[var(--theme-text)]">
                    다가오는 마감일 목록
                  </h4>
                  <span className="px-2.5 py-1 rounded-lg bg-[var(--theme-soft)] text-[var(--theme-soft-text)] text-[11px] font-semibold shrink-0">
                    진행 중 3
                  </span>
                </div>

                <div className="divide-y divide-[var(--theme-divider)]">
                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-[var(--theme-primary)] text-[var(--theme-on-primary)] flex items-center justify-center shrink-0">
                        <CompletionIcon themeId={theme.id} className="w-3.5 h-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--theme-primary-text)] truncate">
                          데이터베이스 설계
                        </p>
                        <p className="text-sm font-bold text-[var(--theme-text)] truncate">
                          ER 다이어그램 및 정규화 보고서
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#FFF0F1] text-[#C83246] border border-[#FACDD3] dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70 shrink-0 tabular-nums">
                      D-Day
                    </span>
                  </div>

                  <div className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-5 h-5 rounded-md border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[var(--theme-primary-text)] truncate">
                          현대사회와 윤리
                        </p>
                        <p className="text-sm font-bold text-[var(--theme-text)] truncate">
                          생성형 AI 저작권 판례 분석 에세이
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[var(--theme-soft)] text-[var(--theme-soft-text)] shrink-0 tabular-nums">
                      D-2
                    </span>
                  </div>
                </div>
              </div>

              {/* Mini Calendar Preview */}
              <div className="md:col-span-5 min-w-0 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-bold text-[var(--theme-text)]">
                    캘린더 선택 날짜
                  </h4>
                  <span className="text-[11px] font-semibold text-[var(--theme-primary-text)] shrink-0">
                    이번 주
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1 sm:gap-1.5 text-center text-xs tabular-nums">
                  {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
                    <span key={d} className="text-[11px] text-[var(--theme-text-muted)] py-1 min-w-0">
                      {d}
                    </span>
                  ))}
                  {[16, 17, 18, 19, 20, 21, 22].map((num) => {
                    const isToday = num === 17;
                    const isSelected = num === 19;
                    return (
                      <div
                        key={num}
                        className={`min-w-0 h-8 rounded-lg flex items-center justify-center font-semibold ${
                          isToday
                            ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                            : isSelected
                              ? 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)] ring-1 ring-[var(--theme-primary)] font-bold'
                              : 'text-[var(--theme-text)] bg-[var(--theme-surface-muted)]'
                        }`}
                      >
                        {num}
                      </div>
                    );
                  })}
                </div>

                {/* Mock Mobile Bottom Nav */}
                <div className="pt-3 border-t border-[var(--theme-divider)]">
                  <p className="text-[11px] text-[var(--theme-text-muted)] mb-2">
                    모바일 하단 내비게이션 활성 상태
                  </p>
                  <div className="rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] px-2 py-2 grid grid-cols-4 text-center">
                    <div className="min-w-0 flex flex-col items-center gap-0.5 text-[var(--theme-primary-text)] font-bold text-[10px]">
                      <LayoutDashboard className="w-3.5 h-3.5" />
                      <span className="truncate w-full">대시보드</span>
                    </div>
                    <div className="min-w-0 flex flex-col items-center gap-0.5 text-[var(--theme-text-muted)] text-[10px]">
                      <ListTodo className="w-3.5 h-3.5" />
                      <span className="truncate w-full">내 과제</span>
                    </div>
                    <div className="min-w-0 flex flex-col items-center gap-0.5 text-[var(--theme-text-muted)] text-[10px]">
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span className="truncate w-full">캘린더</span>
                    </div>
                    <div className="min-w-0 flex flex-col items-center gap-0.5 text-[var(--theme-text-muted)] text-[10px]">
                      <Bell className="w-3.5 h-3.5" />
                      <span className="truncate w-full">알림</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Apply Bar */}
            <div className="rounded-2xl bg-[var(--theme-surface)] backdrop-blur-md border border-[var(--theme-border)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <p className="text-xs text-[var(--theme-text-muted)] min-w-0">
                마음에 드신다면 <strong className="text-[var(--theme-text)]">적용하기</strong>를 눌러 앱 전체에 저장하세요.
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-xs font-semibold text-[var(--theme-text)] cursor-pointer whitespace-nowrap"
                >
                  다른 테마 보기
                </button>
                <button
                  type="button"
                  onClick={() => onApply(theme, previewMode)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-bold shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>이 테마 적용하기</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
