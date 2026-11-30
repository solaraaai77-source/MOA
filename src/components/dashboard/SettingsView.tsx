import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  Bell,
  Check,
  Download,
  Info,
  Maximize2,
  Moon,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import { ColorMode, PatternThemeId, ReminderPresetCode, ThemeCategory } from '../../types/assignment';
import { REMINDER_PRESET_OPTIONS } from '../../utils/dateUtils';
import {
  DEFAULT_COLOR_MODE,
  DEFAULT_THEME_ID,
  getThemeDefinition,
  getThemeTokens,
  PATTERN_THEMES,
  SOLID_THEMES,
  ThemeDefinition,
} from '../../utils/themes';
import { CompletionIcon } from '../common/CompletionIcon';
import { ConfirmModal } from '../common/ConfirmModal';
import { ThemeFullScreenPreviewModal } from './ThemeFullScreenPreviewModal';
import type { ProfileMenuTarget } from './ProfileMenu';

interface SettingsViewProps {
  focusRequest?: {
    target: ProfileMenuTarget;
    nonce: number;
  } | null;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ focusRequest }) => {
  const {
    assignments,
    settings,
    browserPermission,
    updateSettings,
    completeUserProfile,
    resetUserProfile,
    setTheme,
    setColorMode,
    resetTheme,
    requestBrowserNotificationPermission,
    sendTestNotification,
    resetToSampleData,
    clearAllAssignments,
    addToast,
  } = useAppContext();

  const activeTheme = getThemeDefinition(settings.themeId);
  const rememberedSolidTheme = getThemeDefinition(settings.lastSolidThemeId);
  const rememberedPatternTheme = getThemeDefinition(settings.lastPatternThemeId);

  const [themeTab, setThemeTab] = useState<ThemeCategory>(activeTheme.category);
  const [selectedPatternId, setSelectedPatternId] = useState<PatternThemeId>(
    activeTheme.category === 'pattern'
      ? (activeTheme.id as PatternThemeId)
      : settings.lastPatternThemeId
  );
  const [fullScreenPreviewTheme, setFullScreenPreviewTheme] =
    useState<ThemeDefinition | null>(null);

  const [nickname, setNickname] = useState(settings.nickname);
  const [school, setSchool] = useState(settings.school);
  const [department, setDepartment] = useState(settings.department);
  const [grade, setGrade] = useState(settings.grade);
  const [confirmResetProfileOpen, setConfirmResetProfileOpen] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [highlightedSection, setHighlightedSection] = useState<
    'account' | 'theme' | 'notifications' | null
  >(null);

  const themeSectionRef = useRef<HTMLElement>(null);
  const accountSectionRef = useRef<HTMLElement>(null);
  const notificationsSectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setNickname(settings.nickname);
    setSchool(settings.school);
    setDepartment(settings.department);
    setGrade(settings.grade);
  }, [settings.nickname, settings.school, settings.department, settings.grade]);

  useEffect(() => {
    if (!focusRequest) return;
    if (focusRequest.target === 'all') {
      setHighlightedSection(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const sectionMap = {
      theme: themeSectionRef.current,
      account: accountSectionRef.current,
      notifications: notificationsSectionRef.current,
    };
    const el = sectionMap[focusRequest.target];
    setHighlightedSection(focusRequest.target);
    const rafId = window.requestAnimationFrame(() => {
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    const timer = window.setTimeout(() => {
      setHighlightedSection(null);
    }, 1800);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timer);
    };
  }, [focusRequest]);

  const isDefaultTheme =
    settings.themeId === DEFAULT_THEME_ID && settings.colorMode === DEFAULT_COLOR_MODE;

  const handleApplyPreviewTheme = (theme: ThemeDefinition, mode: ColorMode) => {
    setTheme(theme.id);
    if (mode !== settings.colorMode) {
      setColorMode(mode);
    }
    if (theme.category === 'pattern') {
      setSelectedPatternId(theme.id as PatternThemeId);
    }
    setFullScreenPreviewTheme(null);
    addToast({
      type: 'success',
      title: `${theme.name} 테마가 적용되었습니다`,
      message: '선택한 테마와 배경 패턴이 저장되어 다음 접속에도 유지됩니다.',
    });
  };

  const handleSelectPatternCard = (theme: ThemeDefinition) => {
    setSelectedPatternId(theme.id as PatternThemeId);
    setFullScreenPreviewTheme(theme);
  };

  const handleQuickSwitchCategory = () => {
    if (activeTheme.category === 'pattern') {
      setTheme(rememberedSolidTheme.id);
      setThemeTab('solid');
      addToast({
        type: 'info',
        title: `${rememberedSolidTheme.name} 색상 테마로 전환했습니다`,
        message: '이전에 선택했던 색상 테마를 바로 불러왔습니다.',
      });
    } else {
      setTheme(rememberedPatternTheme.id);
      setSelectedPatternId(rememberedPatternTheme.id as PatternThemeId);
      setThemeTab('pattern');
      addToast({
        type: 'info',
        title: `${rememberedPatternTheme.name} 꾸미기 테마로 전환했습니다`,
        message: '이전에 선택했던 꾸미기 테마를 바로 불러왔습니다.',
      });
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    if (!trimmed) {
      addToast({
        type: 'warning',
        title: '닉네임을 입력해 주세요',
        message: '대시보드 환영 문구에 표시할 닉네임이 필요합니다.',
      });
      return;
    }
    completeUserProfile({
      nickname: trimmed,
      school,
      department,
      grade,
    });
    addToast({
      type: 'success',
      title: '프로필 정보를 저장했습니다',
      message: `${trimmed}님의 개인 프로필이 저장되었습니다.`,
    });
  };

  const toggleDefaultPreset = (code: ReminderPresetCode) => {
    const exists = settings.defaultPresets.includes(code);
    const rawNext = exists
      ? settings.defaultPresets.filter((p) => p !== code)
      : [...settings.defaultPresets, code];
    const next = REMINDER_PRESET_OPTIONS.map((o) => o.code).filter((c) =>
      rawNext.includes(c)
    );
    updateSettings({ defaultPresets: next });
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      service: 'MOA',
      assignments,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gwajeon-assignments-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    addToast({
      type: 'success',
      title: '과제 데이터를 내보냈습니다',
      message: 'JSON 파일 다운로드가 시작되었습니다.',
    });
  };

  const selectedPatternDef = getThemeDefinition(selectedPatternId);

  return (
    <div className="w-full min-w-0 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--theme-text)]">
          설정
        </h1>
        <p className="mt-1 text-sm text-[var(--theme-text-muted)]">
          나만의 테마 색상·배경 패턴과 화면 모드, 프로필 및 알림 기본값을 설정하세요.
        </p>
      </div>

      {/* Theme Customization Section */}
      <section
        ref={themeSectionRef}
        id="settings-theme"
        className={`w-full min-w-0 scroll-mt-20 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border p-4 sm:p-6 space-y-6 transition-all duration-300 ${
          highlightedSection === 'theme'
            ? 'border-[var(--theme-primary)] ring-2 ring-[var(--theme-primary)]/45'
            : 'border-[var(--theme-border)]'
        }`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <Palette className="w-5 h-5 text-[var(--theme-primary-text)] shrink-0 mt-0.5 sm:mt-0" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--theme-text)]">
                테마 꾸미기
              </h2>
              <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                깔끔한 단색 테마와 패턴 꾸미기 테마를 자유롭게 전환해 보세요.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0 max-w-full">
            <button
              type="button"
              onClick={handleQuickSwitchCategory}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors max-w-full cursor-pointer"
            >
              <span className="truncate">
                {activeTheme.category === 'pattern'
                  ? `이전 색상 테마 (${rememberedSolidTheme.name})`
                  : `이전 꾸미기 테마 (${rememberedPatternTheme.name})`}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--theme-primary-text)] shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => {
                resetTheme();
                setThemeTab('solid');
              }}
              disabled={isDefaultTheme}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[var(--theme-primary-text)]" />
              <span>기본 테마로 초기화</span>
            </button>
          </div>
        </div>

        {/* Light / Dark Mode Toggle */}
        <div className="pt-4 border-t border-[var(--theme-divider)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[var(--theme-text)]">
              화면 밝기 모드
            </p>
            <p className="mt-0.5 text-xs text-[var(--theme-text-muted)] leading-relaxed">
              라이트 모드와 다크 모드를 선택할 수 있으며, 선택한 테마 색상은 그대로 유지됩니다.
            </p>
          </div>

          <div
            role="radiogroup"
            aria-label="화면 밝기 모드"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] self-start sm:self-auto max-w-full shrink-0"
          >
            <button
              type="button"
              role="radio"
              aria-checked={settings.colorMode === 'light'}
              onClick={() => setColorMode('light')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                settings.colorMode === 'light'
                  ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] shadow-xs'
                  : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>라이트 모드</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={settings.colorMode === 'dark'}
              onClick={() => setColorMode('dark')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                settings.colorMode === 'dark'
                  ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)] shadow-xs'
                  : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>다크 모드</span>
            </button>
          </div>
        </div>

        {/* Two Category Tabs: 색상 테마 / 꾸미기 테마 */}
        <div className="pt-4 border-t border-[var(--theme-divider)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
            <div
              role="tablist"
              aria-label="테마 종류 선택"
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] self-start max-w-full"
            >
              <button
                type="button"
                role="tab"
                aria-selected={themeTab === 'solid'}
                onClick={() => setThemeTab('solid')}
                className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  themeTab === 'solid'
                    ? 'bg-[var(--theme-surface)] text-[var(--theme-primary-text)] shadow-sm'
                    : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>색상 테마 ({SOLID_THEMES.length})</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={themeTab === 'pattern'}
                onClick={() => setThemeTab('pattern')}
                className={`inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  themeTab === 'pattern'
                    ? 'bg-[var(--theme-surface)] text-[var(--theme-primary-text)] shadow-sm'
                    : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>꾸미기 테마 ({PATTERN_THEMES.length})</span>
              </button>
            </div>

            <p className="text-xs text-[var(--theme-text-muted)]">
              현재 적용 중:{' '}
              <span className="font-semibold text-[var(--theme-primary-text)]">
                {activeTheme.name} ({activeTheme.swatchHex})
              </span>
            </p>
          </div>

          {themeTab === 'solid' ? (
            /* Tab 1: Existing 8 Solid Color Themes */
            <div className="space-y-4">
              <p className="text-xs text-[var(--theme-text-muted)]">
                색상 버튼을 누르면 앱 전체 색상이 즉시 변경됩니다.
              </p>

              <div
                role="radiogroup"
                aria-label="색상 테마 팔레트"
                className="grid grid-cols-4 md:grid-cols-8 gap-x-2 sm:gap-x-3 gap-y-4"
              >
                {SOLID_THEMES.map((theme) => {
                  const selected = settings.themeId === theme.id;
                  const checkColorClass =
                    theme.id === 'dark' ? 'text-white' : 'text-[#24233B]';

                  return (
                    <button
                      key={theme.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      aria-label={`${theme.name} 테마 (${theme.swatchHex})`}
                      onClick={() => setTheme(theme.id)}
                      className="group min-w-0 w-full flex flex-col items-center gap-2 focus:outline-none cursor-pointer"
                    >
                      <span
                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full flex items-center justify-center border border-black/10 dark:border-white/15 transition-all duration-200 ${
                          selected
                            ? 'ring-2 ring-offset-2 ring-[var(--theme-primary)] ring-offset-[var(--theme-surface)] scale-105 shadow-sm'
                            : 'group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-[var(--theme-primary)]'
                        }`}
                        style={{ backgroundColor: theme.swatchHex }}
                      >
                        {selected && (
                          <Check className={`w-5 h-5 stroke-[2.6] ${checkColorClass}`} />
                        )}
                      </span>
                      <span
                        className={`text-[11px] sm:text-xs text-center leading-tight break-keep transition-colors ${
                          selected
                            ? 'font-bold text-[var(--theme-primary-text)]'
                            : 'font-medium text-[var(--theme-text-muted)] group-hover:text-[var(--theme-text)]'
                        }`}
                      >
                        {theme.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Tab 2: 6 Decorative Pattern Themes */
            <div className="space-y-4">
              <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
                카드를 누르면 전체 화면 미리보기가 열리며, &lsquo;적용하기&rsquo; 버튼으로 바로 적용할 수 있습니다.
              </p>

              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-4">
                {PATTERN_THEMES.map((theme) => {
                  const isApplied = settings.themeId === theme.id;
                  const isSelected = selectedPatternId === theme.id;
                  const cardTokens = getThemeTokens(theme.id, settings.colorMode);

                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => handleSelectPatternCard(theme)}
                      aria-pressed={isApplied}
                      className={`group min-w-0 w-full text-left rounded-2xl border overflow-hidden flex flex-col transition-all duration-200 bg-[var(--theme-surface)] cursor-pointer ${
                        isApplied
                          ? 'border-[var(--theme-primary)] ring-2 ring-[var(--theme-primary)]/40 shadow-sm'
                          : isSelected
                            ? 'border-[var(--theme-primary)]/70'
                            : 'border-[var(--theme-border)] hover:border-[var(--theme-primary)]/60'
                      }`}
                    >
                      {/* Pattern Canvas Preview */}
                      <div
                        className="relative w-full h-28 p-3.5 flex flex-col justify-between border-b"
                        style={{
                          backgroundColor: cardTokens.bg,
                          backgroundImage: cardTokens.patternImage,
                          backgroundSize: cardTokens.patternSize,
                          backgroundRepeat: 'repeat',
                          borderColor: cardTokens.border,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 min-w-0">
                          <span
                            className="px-2 py-0.5 rounded-md text-[10px] font-bold truncate max-w-[75%]"
                            style={{
                              backgroundColor: cardTokens.primary,
                              color: cardTokens.onPrimary,
                            }}
                          >
                            {theme.patternLabel}
                          </span>

                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center border shrink-0 transition-transform ${
                              isApplied
                                ? 'scale-100 shadow-xs'
                                : 'opacity-80 group-hover:opacity-100'
                            }`}
                            style={{
                              backgroundColor: isApplied
                                ? cardTokens.primary
                                : cardTokens.surface,
                              borderColor: isApplied
                                ? cardTokens.primary
                                : cardTokens.border,
                              color: isApplied ? cardTokens.onPrimary : cardTokens.textMuted,
                            }}
                            aria-label={isApplied ? '현재 적용된 테마' : '미리보기'}
                          >
                            {isApplied ? (
                              <Check className="w-3.5 h-3.5 stroke-[2.6]" />
                            ) : (
                              <Maximize2 className="w-3 h-3" />
                            )}
                          </span>
                        </div>

                        {/* Mini Translucent Task Card Inside Pattern */}
                        <div
                          className="rounded-xl px-2.5 py-2 border flex items-center justify-between gap-2 backdrop-blur-[2px] min-w-0"
                          style={{
                            backgroundColor: cardTokens.surface,
                            borderColor: cardTokens.border,
                          }}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-4 h-4 rounded flex items-center justify-center shrink-0"
                              style={{
                                backgroundColor: cardTokens.primary,
                                color: cardTokens.onPrimary,
                              }}
                            >
                              <CompletionIcon themeId={theme.id} className="w-2.5 h-2.5" />
                            </span>
                            <span
                              className="text-[11px] font-bold truncate"
                              style={{ color: cardTokens.text }}
                            >
                              과제 일정 정리
                            </span>
                          </div>
                          <span
                            className="text-[10px] font-bold tabular-nums shrink-0"
                            style={{ color: cardTokens.primaryText }}
                          >
                            80%
                          </span>
                        </div>
                      </div>

                      {/* Card Footer: Theme Name, Swatch Colors, Description */}
                      <div className="p-3.5 flex items-start justify-between gap-2.5 w-full min-w-0 flex-1">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                            <h3 className="text-sm font-bold text-[var(--theme-text)]">
                              {theme.name}
                            </h3>
                            {isApplied && (
                              <span className="text-[11px] font-bold text-[var(--theme-primary-text)] whitespace-nowrap">
                                · 적용 중
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] text-[var(--theme-text-muted)] leading-relaxed break-words">
                            {theme.description}
                          </p>
                        </div>

                        {/* Representative Color Swatches */}
                        <div
                          className="flex items-center gap-1 shrink-0 pt-0.5"
                          title={`대표 색상 ${theme.swatchHex}`}
                        >
                          <span
                            className="w-4 h-4 rounded-full border border-black/10 dark:border-white/15"
                            style={{ backgroundColor: theme.light.bg }}
                          />
                          <span
                            className="w-5 h-5 rounded-full border border-black/10 dark:border-white/15"
                            style={{ backgroundColor: theme.swatchHex }}
                          />
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Selected Pattern Quick Action Strip */}
              <div className="rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className="w-6 h-6 rounded-full border border-black/10 shrink-0"
                    style={{ backgroundColor: selectedPatternDef.swatchHex }}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--theme-text)] break-words">
                      선택한 꾸미기 테마: {selectedPatternDef.name} ({selectedPatternDef.swatchHex})
                    </p>
                    <p className="text-[11px] text-[var(--theme-text-muted)] break-words">
                      {selectedPatternDef.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setFullScreenPreviewTheme(selectedPatternDef)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[var(--theme-primary-text)]" />
                    <span>전체 화면 미리보기</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleApplyPreviewTheme(selectedPatternDef, settings.colorMode)
                    }
                    disabled={settings.themeId === selectedPatternDef.id}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-bold disabled:opacity-50 disabled:pointer-events-none transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                    <span>
                      {settings.themeId === selectedPatternDef.id
                        ? '적용됨'
                        : '적용하기'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Live Theme Preview */}
        <div className="pt-4 border-t border-[var(--theme-divider)]">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <p className="text-sm font-semibold text-[var(--theme-text)]">
              현재 적용 테마 미리보기
            </p>
            <div className="flex items-center gap-3">
              <span className="text-[11px] font-medium text-[var(--theme-text-muted)]">
                {activeTheme.name} · {settings.colorMode === 'dark' ? '다크 모드' : '라이트 모드'}
              </span>
              <button
                type="button"
                onClick={() => setFullScreenPreviewTheme(activeTheme)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--theme-primary-text)] hover:underline whitespace-nowrap cursor-pointer"
              >
                <Maximize2 className="w-3 h-3" />
                <span>전체 화면</span>
              </button>
            </div>
          </div>

          <div
            className="rounded-2xl border border-[var(--theme-border)] p-4 sm:p-5 space-y-3.5"
            style={{
              backgroundColor: 'var(--theme-bg)',
              backgroundImage: 'var(--theme-pattern-image)',
              backgroundSize: 'var(--theme-pattern-size)',
              backgroundRepeat: 'repeat',
            }}
          >
            {/* Preview Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)]">
                <span className="px-2.5 py-1 rounded-lg bg-[var(--theme-soft)] text-[var(--theme-soft-text)] text-[11px] font-semibold">
                  진행 중 2
                </span>
                <span className="px-2.5 py-1 rounded-lg text-[var(--theme-text-muted)] text-[11px] font-medium">
                  완료됨 4
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5">
                <span className="w-7 h-7 rounded-lg bg-[var(--theme-soft)] ring-1 ring-[var(--theme-primary)] text-[var(--theme-soft-text)] text-[11px] font-bold flex items-center justify-center tabular-nums">
                  18
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-[11px] font-semibold whitespace-nowrap">
                  <Plus className="w-3.5 h-3.5" />
                  <span>과제 추가</span>
                </span>
              </div>
            </div>

            {/* Preview Sample Card + Urgent Coral/Red Badge Contrast */}
            <div className="rounded-xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-5 h-5 rounded-md bg-[var(--theme-primary)] text-[var(--theme-on-primary)] flex items-center justify-center shrink-0">
                  <CompletionIcon themeId={settings.themeId} className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[var(--theme-primary-text)] truncate">
                    운영체제
                  </p>
                  <p className="text-xs font-bold text-[var(--theme-text)] truncate">
                    프로세스 스케줄링 비교 보고서
                  </p>
                </div>
              </div>

              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#FFF0F1] text-[#C83246] border border-[#FACDD3] dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/70 shrink-0 tabular-nums">
                D-Day
              </span>
            </div>

            {/* Preview Progress Bar */}
            <div className="rounded-xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-[var(--theme-text-muted)]">
                  이번 주 과제 진행률
                </span>
                <span className="font-bold text-[var(--theme-primary-text)] tabular-nums">
                  68%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--theme-soft)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--theme-primary)] transition-all duration-300"
                  style={{ width: '68%' }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Local Personal Profile */}
      <section
        ref={accountSectionRef}
        id="settings-account"
        className={`w-full min-w-0 scroll-mt-20 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border p-4 sm:p-6 transition-all duration-300 ${
          highlightedSection === 'account'
            ? 'border-[var(--theme-primary)] ring-2 ring-[var(--theme-primary)]/45'
            : 'border-[var(--theme-border)]'
        }`}
      >
        <div className="flex items-center gap-2.5 mb-4">
          <User className="w-5 h-5 text-[var(--theme-primary-text)] shrink-0" />
          <h2 className="text-base font-bold text-[var(--theme-text)]">
            내 계정 · 개인 프로필 설정
          </h2>
        </div>

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="min-w-0">
              <label
                htmlFor="settings-nickname"
                className="block text-xs font-semibold text-[var(--theme-text)] mb-1.5"
              >
                닉네임 <span className="text-red-500">*</span>
              </label>
              <input
                id="settings-nickname"
                type="text"
                maxLength={24}
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="예: 서연"
                className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)]"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="settings-school"
                className="block text-xs font-semibold text-[var(--theme-text)] mb-1.5"
              >
                학교명{' '}
                <span className="font-normal text-[var(--theme-text-muted)]">
                  (선택)
                </span>
              </label>
              <input
                id="settings-school"
                type="text"
                maxLength={40}
                value={school}
                onChange={(e) => setSchool(e.target.value)}
                placeholder="예: 한국대학교"
                className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)]"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="settings-department"
                className="block text-xs font-semibold text-[var(--theme-text)] mb-1.5"
              >
                학과명{' '}
                <span className="font-normal text-[var(--theme-text-muted)]">
                  (선택)
                </span>
              </label>
              <input
                id="settings-department"
                type="text"
                maxLength={40}
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="예: 컴퓨터공학부"
                className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)]"
              />
            </div>
            <div className="min-w-0">
              <label
                htmlFor="settings-grade"
                className="block text-xs font-semibold text-[var(--theme-text)] mb-1.5"
              >
                학년{' '}
                <span className="font-normal text-[var(--theme-text-muted)]">
                  (선택)
                </span>
              </label>
              <select
                id="settings-grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)] cursor-pointer"
              >
                <option value="">선택 안 함</option>
                <option value="1학년">1학년</option>
                <option value="2학년">2학년</option>
                <option value="3학년">3학년</option>
                <option value="4학년">4학년</option>
                <option value="5학년 이상">5학년 이상</option>
                <option value="대학원">대학원</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed break-words">
              입력한 프로필 정보는 브라우저 LocalStorage에 저장되며, 수정하거나 초기화해도 기존 과제와 테마 설정은 유지됩니다.
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setConfirmResetProfileOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[var(--theme-primary-text)] shrink-0" />
                <span>사용자 정보 초기화</span>
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
              >
                프로필 저장
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Notification Preferences */}
      <section
        ref={notificationsSectionRef}
        id="settings-notifications"
        className={`w-full min-w-0 scroll-mt-20 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border p-4 sm:p-6 space-y-5 transition-all duration-300 ${
          highlightedSection === 'notifications'
            ? 'border-[var(--theme-primary)] ring-2 ring-[var(--theme-primary)]/45'
            : 'border-[var(--theme-border)]'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-[var(--theme-primary-text)]" />
          <h2 className="text-base font-bold text-[var(--theme-text)]">
            알림 및 기본 리마인더 설정
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--theme-border)]">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[var(--theme-text)]">
              브라우저 시스템 알림
            </p>
            <p className="mt-0.5 text-xs text-[var(--theme-text-muted)] leading-relaxed">
              앱이 열려 있는 동안 마감 시간에 맞춰 브라우저 알림 팝업을 표시합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {browserPermission === 'granted' ? (
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    browserNotificationsEnabled: !settings.browserNotificationsEnabled,
                  })
                }
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  settings.browserNotificationsEnabled
                    ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] text-[var(--theme-text-muted)]'
                }`}
              >
                {settings.browserNotificationsEnabled ? '사용 중' : '일시 중지됨'}
              </button>
            ) : (
              <button
                type="button"
                onClick={requestBrowserNotificationPermission}
                className="px-3.5 py-2 rounded-xl bg-[var(--theme-soft)] hover:brightness-95 text-[var(--theme-soft-text)] text-xs font-semibold transition-all whitespace-nowrap cursor-pointer"
              >
                권한 요청하기
              </button>
            )}
            <button
              type="button"
              onClick={sendTestNotification}
              className="px-3.5 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
            >
              테스트 알림
            </button>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-[var(--theme-text)]">
            새 과제 등록 시 기본 알림 시점
          </p>
          <p className="mt-0.5 text-xs text-[var(--theme-text-muted)] mb-3">
            새 과제를 추가할 때 미리 선택해 둘 알림 시점을 고르세요.
          </p>
          <div className="flex flex-wrap gap-2 w-full min-w-0">
            {REMINDER_PRESET_OPTIONS.map((opt) => {
              const active = settings.defaultPresets.includes(opt.code);
              return (
                <button
                  key={opt.code}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleDefaultPreset(opt.code)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap max-w-full cursor-pointer ${
                    active
                      ? 'bg-[var(--theme-primary)] border-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                      : 'bg-[var(--theme-surface-muted)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Data Management & Roadmap */}
      <section className="w-full min-w-0 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-4 sm:p-6 space-y-5">
        <h2 className="text-base font-bold text-[var(--theme-text)]">데이터 관리</h2>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Download className="w-4 h-4 text-[var(--theme-primary-text)]" />
            <span>과제 데이터 백업 (JSON)</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[var(--theme-primary-text)]" />
            <span>예시 데이터로 초기화</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/35 hover:bg-red-100 dark:hover:bg-red-950/60 text-xs font-semibold text-red-700 dark:text-red-300 transition-colors whitespace-nowrap cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            <span>전체 과제 삭제</span>
          </button>
        </div>

        <div className="rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] p-4 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--theme-primary-text)] shrink-0 mt-0.5" />
          <div className="min-w-0 text-xs text-[var(--theme-text-muted)] leading-relaxed space-y-1">
            <p className="font-semibold text-[var(--theme-text)]">추후 확장 기능 안내</p>
            <p className="break-words">
              현재 버전은 브라우저 LocalStorage를 사용하며, 앱이 열려 있는 동안 마감 알림을 제공합니다. 브라우저 종료 상태에서도 알림을 수신하는 서버 기반 백그라운드 웹 푸시와 학교별 LMS/계정 동기화 기능은 추후 확장 기능으로 분리되어 업데이트될 예정입니다.
            </p>
          </div>
        </div>
      </section>

      {/* Credits · 제작 정보 */}
      <section
        id="settings-credits"
        aria-labelledby="settings-credits-heading"
        className="w-full min-w-0 rounded-2xl bg-[var(--theme-surface)] backdrop-blur-sm border border-[var(--theme-border)] p-4 sm:p-6 space-y-5"
      >
        <div className="flex items-center gap-2.5">
          <Award className="w-5 h-5 text-[var(--theme-primary-text)] shrink-0" />
          <h2
            id="settings-credits-heading"
            className="text-base font-bold text-[var(--theme-text)]"
          >
            Credits · 제작 정보
          </h2>
        </div>

        {/* 프로젝트명 */}
        <div className="pt-4 border-t border-[var(--theme-divider)] space-y-1">
          <h3 className="text-xs font-semibold text-[var(--theme-primary-text)]">
            프로젝트명
          </h3>
          <p className="text-sm font-bold text-[var(--theme-text)] break-words">
            MOA (모아) · 대학생 과제 관리 및 마감 알림 웹앱
          </p>
          <p className="text-xs text-[var(--theme-text-muted)] break-words">
            흩어진 과제, 한곳에 모아. — 나의 과제, 나의 일정, 나만의 공간.
          </p>
        </div>

        {/* 제작자 역할 & AI 활용 */}
        <div className="pt-4 border-t border-[var(--theme-divider)] grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="min-w-0 space-y-2">
            <h3 className="text-xs font-semibold text-[var(--theme-primary-text)]">
              제작자 역할
            </h3>
            <ul className="space-y-1.5 text-xs text-[var(--theme-text)] leading-relaxed list-disc pl-4 break-words">
              <li>프로젝트 주제 선정 및 서비스 기획</li>
              <li>주요 기능 및 디자인 방향 결정</li>
              <li>색상과 꾸미기 테마 선정</li>
              <li>기능 테스트 및 오류 확인</li>
              <li>프롬프트 작성 및 반복적인 개선</li>
            </ul>
          </div>

          <div className="min-w-0 space-y-2">
            <h3 className="text-xs font-semibold text-[var(--theme-primary-text)]">
              AI 활용
            </h3>
            <ul className="space-y-2 text-xs text-[var(--theme-text)] leading-relaxed break-words">
              <li>
                <span className="font-semibold text-[var(--theme-text)]">
                  ChatGPT
                </span>
                <span className="text-[var(--theme-text-muted)]">
                  {' '}
                  · 아이디어 구상, 기획안 작성 지원, 디자인 제안, 프롬프트 작성 지원, 오류 해결 지원
                </span>
              </li>
              <li>
                <span className="font-semibold text-[var(--theme-text)]">
                  Google AI Studio(Gemini)
                </span>
                <span className="text-[var(--theme-text-muted)]">
                  {' '}
                  · 웹앱 코드 생성, 기능 구현, UI 디자인 및 코드 수정
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* 이미지 및 외부 자료 출처 */}
        <div className="pt-4 border-t border-[var(--theme-divider)] space-y-3">
          <h3 className="text-xs font-semibold text-[var(--theme-primary-text)]">
            이미지 및 외부 자료 출처
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
            <div className="min-w-0 space-y-1">
              <p className="font-semibold text-[var(--theme-text)]">
                이미지 · 패턴 · 자체 벡터 그래픽
              </p>
              <p className="text-[var(--theme-text-muted)] break-words">
                별도의 외부 이미지 파일이나 AI 생성 래스터 이미지는 사용하지 않았습니다. 브랜드 로고, 고양이 발바닥 완료 아이콘 및 꾸미기 테마 6종 배경 패턴(도트·별·딸기·고양이 실루엣 및 발바닥)은 앱 내 자체 작성 SVG·Data URI 벡터 그래픽으로 구현되었습니다.
              </p>
            </div>

            <div className="min-w-0 space-y-1">
              <p className="font-semibold text-[var(--theme-text)]">외부 아이콘</p>
              <p className="text-[var(--theme-text-muted)] break-words">
                Lucide Icons (lucide-react v0.546.0) · ISC License
              </p>
            </div>

            <div className="min-w-0 space-y-1">
              <p className="font-semibold text-[var(--theme-text)]">폰트</p>
              <ul className="space-y-0.5 text-[var(--theme-text-muted)] break-words">
                <li>Pretendard Variable (v1.3.9, jsDelivr CDN) · SIL OFL 1.1</li>
                <li>Noto Sans KR (Google Fonts) · SIL OFL 1.1</li>
                <li>Plus Jakarta Sans (Google Fonts) · SIL OFL 1.1</li>
                <li>JetBrains Mono (Google Fonts) · SIL OFL 1.1</li>
              </ul>
            </div>

            <div className="min-w-0 space-y-1">
              <p className="font-semibold text-[var(--theme-text)]">
                사용 라이브러리 및 도구
              </p>
              <ul className="space-y-0.5 text-[var(--theme-text-muted)] break-words">
                <li>React / React DOM (v19.3.1) · MIT License</li>
                <li>Motion (motion/react v12.43.0) · MIT License</li>
                <li>Tailwind CSS (v4.3.5) · MIT License</li>
                <li>Vite (v8.4.0) · MIT License</li>
                <li>TypeScript (v7.0.2) · Apache-2.0 License</li>
              </ul>
            </div>
          </div>
        </div>

        {/* 제작 목적 */}
        <div className="rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] p-4">
          <p className="text-xs font-semibold text-[var(--theme-primary-text)] mb-1">
            제작 목적
          </p>
          <p className="text-xs text-[var(--theme-text)] leading-relaxed break-words">
            본 웹앱은 AI아트코딩과 윤리 수업의 프로젝트 과제로 제작되었습니다.
          </p>
        </div>
      </section>

      <ThemeFullScreenPreviewModal
        open={Boolean(fullScreenPreviewTheme)}
        theme={fullScreenPreviewTheme}
        initialColorMode={settings.colorMode}
        isCurrentlyApplied={
          Boolean(fullScreenPreviewTheme) &&
          settings.themeId === fullScreenPreviewTheme?.id
        }
        onApply={handleApplyPreviewTheme}
        onClose={() => setFullScreenPreviewTheme(null)}
      />

      <ConfirmModal
        open={confirmResetProfileOpen}
        title="사용자 정보를 초기화할까요?"
        description="닉네임과 학교·학과·학년 정보만 초기화되어 시작 화면으로 이동합니다. 등록한 과제 데이터와 테마 설정은 그대로 유지됩니다."
        confirmLabel="초기화하기"
        destructive={false}
        onConfirm={() => {
          setConfirmResetProfileOpen(false);
          resetUserProfile();
        }}
        onCancel={() => setConfirmResetProfileOpen(false)}
      />

      <ConfirmModal
        open={confirmResetOpen}
        title="예시 데이터로 초기화할까요?"
        description="현재 저장된 과제 목록과 알림 기록이 대학생 기본 예시 데이터로 대체됩니다."
        confirmLabel="초기화하기"
        destructive={false}
        onConfirm={() => {
          resetToSampleData();
          setConfirmResetOpen(false);
        }}
        onCancel={() => setConfirmResetOpen(false)}
      />

      <ConfirmModal
        open={confirmClearOpen}
        title="모든 과제를 삭제할까요?"
        description="등록된 모든 과제와 알림 내역이 브라우저에서 영구 삭제됩니다. 이 작업은 되돌릴 수 없습니다."
        confirmLabel="모두 삭제"
        destructive={true}
        onConfirm={() => {
          clearAllAssignments();
          setConfirmClearOpen(false);
        }}
        onCancel={() => setConfirmClearOpen(false)}
      />
    </div>
  );
};
