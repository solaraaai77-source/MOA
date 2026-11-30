import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Edit3,
  Plus,
  RotateCcw,
  Trash2,
  BookOpen,
} from 'lucide-react';
import { Assignment, DashboardTab } from '../../types/assignment';
import { useAppContext } from '../../context/AppContext';
import {
  calculateDDay,
  formatDateTimeKorean,
  formatDueShort,
  formatKoreanDateFull,
  sortAssignmentsByPriority,
} from '../../utils/dateUtils';
import { DDayBadge, PriorityText } from '../common/StatusBadges';
import { CompletionIcon } from '../common/CompletionIcon';

interface DashboardOverviewProps {
  onOpenNewModal: () => void;
  onEditAssignment: (assignment: Assignment) => void;
  onDeleteRequest: (assignment: Assignment) => void;
  onNavigateTab: (tab: DashboardTab, initialFilter?: 'active' | 'completed') => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  onOpenNewModal,
  onEditAssignment,
  onDeleteRequest,
  onNavigateTab,
}) => {
  const { assignments, settings, toggleComplete } = useAppContext();
  const [listMode, setListMode] = useState<'active' | 'completed'>('active');

  const stats = useMemo(() => {
    const now = new Date();
    const total = assignments.length;
    const completedList = assignments
      .filter((a) => a.status === '완료')
      .sort((a, b) => {
        const aTime = new Date(a.completedAt || a.updatedAt).getTime();
        const bTime = new Date(b.completedAt || b.updatedAt).getTime();
        return bTime - aTime;
      });
    const completed = completedList.length;
    const remainingList = assignments.filter((a) => a.status !== '완료');
    const remaining = remainingList.length;
    const urgent = remainingList.filter(
      (a) => calculateDDay(a.dueDate, a.dueTime, a.status, now).isUrgent
    ).length;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    const sortedActive = sortAssignmentsByPriority(remainingList, now);
    const recommended = sortedActive.slice(0, 2);
    const upcoming = sortedActive.slice(0, 6);

    return {
      total,
      completed,
      completedList,
      remaining,
      urgent,
      completionRate,
      recommended,
      upcoming,
    };
  }, [assignments]);

  const todayFormatted = formatKoreanDateFull(new Date());

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium text-[var(--theme-primary-text)] tabular-nums">
            {todayFormatted}
          </p>
          <h1 className="mt-1 text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--theme-text)] break-words">
            안녕하세요, {settings.nickname}님!
          </h1>
          <p className="mt-1 text-sm text-[var(--theme-text-muted)]">
            오늘도 MOA와 함께 시작해 볼까요?
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenNewModal}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>과제 추가</span>
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <section aria-label="과제 요약 지표" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--theme-text-muted)]">전체 과제 수</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--theme-text)] tabular-nums">
            {stats.total}
            <span className="text-sm font-medium text-[var(--theme-text-muted)] ml-1">개</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--theme-text-muted)]">남은 과제 수</p>
          <p className="mt-2 text-2xl sm:text-3xl font-bold text-[var(--theme-text)] tabular-nums">
            {stats.remaining}
            <span className="text-sm font-medium text-[var(--theme-text-muted)] ml-1">개</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--theme-text-muted)]">마감 임박 과제</p>
          <p
            className={`mt-2 text-2xl sm:text-3xl font-bold tabular-nums ${
              stats.urgent > 0
                ? 'text-[#C83246] dark:text-rose-400'
                : 'text-[var(--theme-text)]'
            }`}
          >
            {stats.urgent}
            <span className="text-sm font-medium text-[var(--theme-text-muted)] ml-1">개</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-4 sm:p-5">
          <p className="text-xs font-medium text-[var(--theme-text-muted)]">전체 과제 완료율</p>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <p className="text-2xl sm:text-3xl font-bold text-[var(--theme-primary-text)] tabular-nums">
              {stats.completionRate}%
            </p>
            <span className="text-xs text-[var(--theme-text-muted)] tabular-nums">
              {stats.completed}/{stats.total}
            </span>
          </div>
          <div className="mt-2.5 h-1.5 rounded-full bg-[var(--theme-soft)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--theme-primary)] transition-all duration-300"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>
        </div>
      </section>

      {/* Main Two-Column Content */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Today's Recommended Assignments */}
        <section className="xl:col-span-5 min-w-0 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[var(--theme-text)]">
                오늘의 추천 과제
              </h2>
              <p className="mt-0.5 text-xs text-[var(--theme-text-muted)]">
                마감일과 중요도를 기준으로 가장 먼저 챙길 과제입니다.
              </p>
            </div>
            <CalendarClock className="w-5 h-5 text-[var(--theme-primary-text)] shrink-0" />
          </div>

          {stats.recommended.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
              <div className="w-11 h-11 rounded-2xl bg-[var(--theme-soft)] text-[var(--theme-primary-text)] flex items-center justify-center mb-3">
                <BookOpen className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-[var(--theme-text)]">
                남은 과제가 없습니다
              </p>
              <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
                새로운 과제를 등록하면 우선순위에 따라 추천해 드립니다.
              </p>
              <button
                type="button"
                onClick={onOpenNewModal}
                className="mt-4 px-4 py-2 rounded-xl bg-[var(--theme-soft)] text-[var(--theme-soft-text)] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                새 과제 등록하기
              </button>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-[var(--theme-divider)]">
              {stats.recommended.map((item) => {
                const dDay = calculateDDay(item.dueDate, item.dueTime, item.status);
                return (
                  <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--theme-primary-text)] truncate">
                        {item.subject}
                      </span>
                      <DDayBadge dDay={dDay} status={item.status} />
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[var(--theme-text)]">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-1 text-xs text-[var(--theme-text-muted)] line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-[var(--theme-text-muted)]">
                        <span className="tabular-nums">
                          {formatDueShort(item.dueDate, item.dueTime)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <PriorityText priority={item.priority} />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleComplete(item.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--theme-soft)] hover:bg-[var(--theme-primary)] text-[var(--theme-soft-text)] hover:text-[var(--theme-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>완료 체크</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Upcoming / Completed Toggleable List */}
        <section className="xl:col-span-7 min-w-0 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[var(--theme-text)]">
                {listMode === 'active' ? '다가오는 마감일 목록' : '완료된 과제'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--theme-text-muted)]">
                {listMode === 'active'
                  ? '완료된 과제는 숨겨지며, 우선순위가 높은 과제부터 표시됩니다.'
                  : '완료 처리한 과제를 모아보고 다시 진행 중으로 되돌리거나 삭제할 수 있습니다.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3 max-w-full">
              <div
                role="group"
                aria-label="과제 목록 보기 전환"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] max-w-full"
              >
                <button
                  type="button"
                  aria-pressed={listMode === 'active'}
                  onClick={() => setListMode('active')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    listMode === 'active'
                      ? 'bg-[var(--theme-surface)] text-[var(--theme-primary-text)] shadow-sm'
                      : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  진행 중 ({stats.remaining})
                </button>
                <button
                  type="button"
                  aria-pressed={listMode === 'completed'}
                  onClick={() => setListMode('completed')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    listMode === 'completed'
                      ? 'bg-[var(--theme-surface)] text-[var(--theme-primary-text)] shadow-sm'
                      : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                  }`}
                >
                  완료된 과제 ({stats.completed})
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onNavigateTab(
                    'assignments',
                    listMode === 'completed' ? 'completed' : 'active'
                  )
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--theme-primary-text)] hover:opacity-80 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>전체 보기</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {listMode === 'active' ? (
            stats.upcoming.length === 0 ? (
              <div className="py-12 text-center">
                <p className="text-sm font-medium text-[var(--theme-text)]">
                  예정된 마감이 없습니다
                </p>
                <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
                  진행 중인 과제를 모두 마쳤습니다. 상단의 &lsquo;완료된 과제&rsquo; 탭에서 기록을 확인할 수 있어요.
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[var(--theme-divider)]">
                {stats.upcoming.map((item) => {
                  const dDay = calculateDDay(item.dueDate, item.dueTime, item.status);
                  return (
                    <div
                      key={item.id}
                      className="py-3.5 flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          type="button"
                          onClick={() => toggleComplete(item.id)}
                          aria-label={`${item.title} 완료 표시`}
                          className="mt-0.5 w-5 h-5 rounded-md border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:border-[var(--theme-primary)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-semibold text-[var(--theme-text)] truncate">
                              {item.title}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--theme-text-muted)]">
                            <span className="font-medium text-[var(--theme-text)]">
                              {item.subject}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="tabular-nums">
                              {formatDueShort(item.dueDate, item.dueTime)}
                            </span>
                            <span aria-hidden="true">·</span>
                            <PriorityText priority={item.priority} />
                            <span aria-hidden="true">·</span>
                            <span>{item.status}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <DDayBadge dDay={dDay} status={item.status} />
                        <div className="hidden sm:flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onEditAssignment(item)}
                            className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-[var(--theme-primary-text)] hover:bg-[var(--theme-surface-muted)] transition-colors cursor-pointer"
                            aria-label={`${item.title} 수정`}
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRequest(item)}
                            className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                            aria-label={`${item.title} 삭제`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : stats.completedList.length === 0 ? (
            <div className="py-12 text-center">
              <div className="w-10 h-10 rounded-2xl bg-[var(--theme-soft)] text-[var(--theme-primary-text)] flex items-center justify-center mx-auto mb-3">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-sm font-medium text-[var(--theme-text)]">
                완료된 과제가 아직 없습니다
              </p>
              <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
                진행 중인 과제를 완료 체크하면 이곳에 분리되어 저장됩니다.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[var(--theme-divider)]">
              {stats.completedList.slice(0, 6).map((item) => {
                const dDay = calculateDDay(item.dueDate, item.dueTime, item.status);
                return (
                  <div
                    key={item.id}
                    className="py-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleComplete(item.id)}
                        aria-label={`${item.title} 진행 중으로 복원`}
                        className="mt-0.5 w-5 h-5 rounded-md border bg-[var(--theme-primary)] border-[var(--theme-primary)] text-[var(--theme-on-primary)] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <CompletionIcon themeId={settings.themeId} className="w-3.5 h-3.5" />
                      </button>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[var(--theme-text-muted)] line-through truncate">
                          {item.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--theme-text-muted)]">
                          <span className="font-medium text-[var(--theme-text)]">
                            {item.subject}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            완료: {formatDateTimeKorean(item.completedAt || item.updatedAt)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">
                            마감: {formatDueShort(item.dueDate, item.dueTime)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <div className="hidden sm:block">
                        <DDayBadge dDay={dDay} status={item.status} />
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleComplete(item.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] hover:bg-[var(--theme-soft)] text-xs font-medium text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
                        aria-label={`${item.title} 진행 중으로 되돌리기`}
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[var(--theme-primary-text)]" />
                        <span className="hidden sm:inline">되돌리기</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditAssignment(item)}
                        className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-[var(--theme-primary-text)] hover:bg-[var(--theme-surface-muted)] transition-colors cursor-pointer"
                        aria-label={`${item.title} 수정`}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRequest(item)}
                        className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                        aria-label={`${item.title} 삭제`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
