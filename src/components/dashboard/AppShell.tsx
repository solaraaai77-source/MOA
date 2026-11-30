import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  CalendarDays,
  LayoutDashboard,
  ListTodo,
  Moon,
  Plus,
  Sun,
} from 'lucide-react';
import { Assignment, DashboardTab } from '../../types/assignment';
import { useAppContext } from '../../context/AppContext';
import { BrandLogo } from '../common/BrandLogo';
import { ConfirmModal } from '../common/ConfirmModal';
import { AssignmentModal } from './AssignmentModal';
import { DashboardOverview } from './DashboardOverview';
import { AssignmentListView } from './AssignmentListView';
import { CalendarView } from './CalendarView';
import { NotificationCenterView } from './NotificationCenterView';
import { StatsView } from './StatsView';
import { SettingsView } from './SettingsView';
import { ProfileMenu, ProfileMenuTarget } from './ProfileMenu';

const PRIMARY_NAV_ITEMS: {
  id: Exclude<DashboardTab, 'settings'>;
  label: string;
  bottomLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: '대시보드', bottomLabel: '대시보드', icon: LayoutDashboard },
  { id: 'assignments', label: '내 과제', bottomLabel: '내 과제', icon: ListTodo },
  { id: 'calendar', label: '캘린더', bottomLabel: '캘린더', icon: CalendarDays },
  { id: 'notifications', label: '알림 센터', bottomLabel: '알림', icon: Bell },
  { id: 'stats', label: '통계', bottomLabel: '통계', icon: BarChart3 },
];

const TAB_TITLES: Record<DashboardTab, string> = {
  dashboard: '대시보드',
  assignments: '내 과제',
  calendar: '캘린더',
  notifications: '알림 센터',
  stats: '통계',
  settings: '설정',
};

export const AppShell: React.FC = () => {
  const { notifications, settings, deleteAssignment, setColorMode } = useAppContext();

  const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard');
  const [assignmentListMode, setAssignmentListMode] = useState<'active' | 'completed'>('active');
  const [settingsFocusRequest, setSettingsFocusRequest] = useState<{
    target: ProfileMenuTarget;
    nonce: number;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [defaultModalDate, setDefaultModalDate] = useState<string | undefined>(
    undefined
  );

  const [deletingTarget, setDeletingTarget] = useState<Assignment | null>(null);

  const unreadNotifications = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const openNewModal = (dateStr?: string) => {
    setEditingAssignment(null);
    setDefaultModalDate(dateStr);
    setModalOpen(true);
  };

  const openEditModal = (assignment: Assignment) => {
    setEditingAssignment(assignment);
    setDefaultModalDate(undefined);
    setModalOpen(true);
  };

  const handleSelectTab = (
    tab: DashboardTab,
    initialFilter?: 'active' | 'completed'
  ) => {
    if (initialFilter) {
      setAssignmentListMode(initialFilter);
    } else if (tab === 'assignments') {
      setAssignmentListMode('active');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSettingsFromProfile = (target: ProfileMenuTarget) => {
    setActiveTab('settings');
    setSettingsFocusRequest({
      target,
      nonce: Date.now(),
    });
  };

  const toggleBrightness = () => {
    setColorMode(settings.colorMode === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="relative z-10 w-full min-h-screen text-[var(--theme-text)] flex flex-col lg:flex-row">
      {/* Desktop / iPad Landscape Sidebar (>= 1024px) */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col bg-[var(--theme-surface)] backdrop-blur-md border-r border-[var(--theme-border)] sticky top-0 h-screen">
        <div className="h-16 px-6 flex items-center justify-between border-b border-[var(--theme-border)]">
          <BrandLogo onClick={() => handleSelectTab('dashboard')} />
        </div>

        <nav
          aria-label="주 메뉴"
          className="flex-1 px-3 py-5 space-y-1 overflow-y-auto"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)] font-semibold'
                    : 'text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-muted)] hover:text-[var(--theme-text)]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active
                        ? 'text-[var(--theme-primary-text)]'
                        : 'text-[var(--theme-text-muted)]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'notifications' && unreadNotifications > 0 && (
                  <span className="text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--theme-primary)] text-[var(--theme-on-primary)] tabular-nums shrink-0">
                    {unreadNotifications}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--theme-border)]">
          <button
            type="button"
            onClick={() => handleOpenSettingsFromProfile('account')}
            className="w-full px-2.5 py-2 rounded-xl hover:bg-[var(--theme-surface-muted)] transition-colors text-left cursor-pointer"
          >
            <p className="text-sm font-bold text-[var(--theme-text)] truncate">
              {settings.nickname}
            </p>
            <p className="text-xs text-[var(--theme-text-muted)] truncate">
              {[settings.school, settings.department, settings.grade]
                .filter(Boolean)
                .join(' · ') || '내 계정 설정'}
            </p>
          </button>
        </div>
      </aside>

      {/* Right Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile & Tablet Portrait Top Bar (< 1024px) */}
        <header className="lg:hidden relative z-30 w-full bg-[var(--theme-surface)] backdrop-blur-md border-b border-[var(--theme-border)] px-4 h-14 flex items-center justify-between gap-2">
          <BrandLogo size="sm" onClick={() => handleSelectTab('dashboard')} />
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleBrightness}
              aria-label={
                settings.colorMode === 'dark'
                  ? '라이트 모드로 전환'
                  : '다크 모드로 전환'
              }
              className="p-2 rounded-lg text-[var(--theme-text)] hover:bg-[var(--theme-surface-muted)] cursor-pointer"
            >
              {settings.colorMode === 'dark' ? (
                <Sun className="w-4 h-4 text-[var(--theme-primary-text)]" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--theme-primary-text)]" />
              )}
            </button>
            <button
              type="button"
              onClick={() => openNewModal()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-semibold whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>등록</span>
            </button>
            <ProfileMenu
              nickname={settings.nickname}
              school={settings.school}
              department={settings.department}
              grade={settings.grade}
              isSettingsActive={activeTab === 'settings'}
              onSelectTarget={handleOpenSettingsFromProfile}
            />
          </div>
        </header>

        {/* Desktop / iPad Landscape Top Header Bar (>= 1024px) */}
        <header className="hidden lg:flex sticky top-0 z-30 w-full h-16 px-10 bg-[var(--theme-surface)]/90 backdrop-blur-md border-b border-[var(--theme-border)] items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span
              className="text-[var(--theme-text-muted)] font-bold tracking-[0.08em] whitespace-nowrap"
              style={{
                fontFamily:
                  "'Plus Jakarta Sans', 'Pretendard Variable', 'Noto Sans KR', sans-serif",
              }}
            >
              MOA
            </span>
            <span aria-hidden="true" className="text-[var(--theme-text-muted)]">
              /
            </span>
            <span className="font-semibold text-[var(--theme-text)] truncate">
              {TAB_TITLES[activeTab]}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleBrightness}
              aria-label={
                settings.colorMode === 'dark'
                  ? '라이트 모드로 전환'
                  : '다크 모드로 전환'
              }
              title={
                settings.colorMode === 'dark'
                  ? '라이트 모드로 전환'
                  : '다크 모드로 전환'
              }
              className="w-9 h-9 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] flex items-center justify-center text-[var(--theme-text)] transition-colors cursor-pointer"
            >
              {settings.colorMode === 'dark' ? (
                <Sun className="w-4 h-4 text-[var(--theme-primary-text)]" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--theme-primary-text)]" />
              )}
            </button>
            <ProfileMenu
              nickname={settings.nickname}
              school={settings.school}
              department={settings.department}
              grade={settings.grade}
              isSettingsActive={activeTab === 'settings'}
              onSelectTarget={handleOpenSettingsFromProfile}
            />
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 w-full min-w-0 px-4 sm:px-6 lg:px-10 py-6 sm:py-8 main-bottom-safe">
          <div className="w-full max-w-6xl mx-auto min-w-0">
            {activeTab === 'dashboard' && (
              <DashboardOverview
                onOpenNewModal={() => openNewModal()}
                onEditAssignment={openEditModal}
                onDeleteRequest={setDeletingTarget}
                onNavigateTab={handleSelectTab}
              />
            )}
            {activeTab === 'assignments' && (
              <AssignmentListView
                initialViewMode={assignmentListMode}
                onOpenNewModal={() => openNewModal()}
                onEditAssignment={openEditModal}
                onDeleteRequest={setDeletingTarget}
              />
            )}
            {activeTab === 'calendar' && (
              <CalendarView
                onOpenNewModalForDate={(dStr) => openNewModal(dStr)}
                onEditAssignment={openEditModal}
                onDeleteRequest={setDeletingTarget}
              />
            )}
            {activeTab === 'notifications' && <NotificationCenterView />}
            {activeTab === 'stats' && <StatsView />}
            {activeTab === 'settings' && (
              <SettingsView focusRequest={settingsFocusRequest} />
            )}
          </div>
        </main>
      </div>

      {/* Mobile & Tablet Bottom Navigation (< 1024px) — 5 Equal Items */}
      <nav
        aria-label="하단 내비게이션"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bottom-nav-safe w-full bg-[var(--theme-surface)]/95 backdrop-blur-md border-t border-[var(--theme-border)] grid grid-cols-5"
      >
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`min-w-0 px-1 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'text-[var(--theme-primary-text)] font-semibold'
                  : 'text-[var(--theme-text-muted)]'
              }`}
            >
              <span className="relative inline-flex items-center justify-center">
                <Icon className="w-4 h-4 shrink-0" />
                {item.id === 'notifications' && unreadNotifications > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-[9px] font-bold leading-none flex items-center justify-center tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </span>
              <span className="w-full text-center truncate">
                {item.bottomLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Create / Edit Assignment Modal */}
      <AssignmentModal
        open={modalOpen}
        editingAssignment={editingAssignment}
        defaultDate={defaultModalDate}
        onClose={() => setModalOpen(false)}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={Boolean(deletingTarget)}
        title="과제를 삭제할까요?"
        description={
          deletingTarget
            ? `'${deletingTarget.subject} · ${deletingTarget.title}' 과제를 삭제하면 복구할 수 없습니다.`
            : ''
        }
        confirmLabel="삭제하기"
        destructive={true}
        onConfirm={() => {
          if (deletingTarget) {
            deleteAssignment(deletingTarget.id);
          }
          setDeletingTarget(null);
        }}
        onCancel={() => setDeletingTarget(null)}
      />
    </div>
  );
};
