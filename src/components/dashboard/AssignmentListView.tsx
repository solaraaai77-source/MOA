import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Bell,
  BookOpen,
} from 'lucide-react';
import { Assignment, AssignmentStatus } from '../../types/assignment';
import { useAppContext } from '../../context/AppContext';
import {
  calculateDDay,
  formatDateTimeKorean,
  formatDueShort,
  getReminderMinutesList,
  parseDueDateTime,
  sortAssignmentsByPriority,
} from '../../utils/dateUtils';
import { DDayBadge, PriorityText } from '../common/StatusBadges';
import { CompletionIcon } from '../common/CompletionIcon';

interface AssignmentListViewProps {
  initialViewMode?: 'active' | 'completed';
  onOpenNewModal: () => void;
  onEditAssignment: (assignment: Assignment) => void;
  onDeleteRequest: (assignment: Assignment) => void;
}

type ActiveSubFilter = 'active' | 'urgent';
type SortMode = 'priority' | 'dueDate' | 'importance';

const PRIORITY_VAL = { 높음: 3, 보통: 2, 낮음: 1 };

export const AssignmentListView: React.FC<AssignmentListViewProps> = ({
  initialViewMode = 'active',
  onOpenNewModal,
  onEditAssignment,
  onDeleteRequest,
}) => {
  const { assignments, settings, toggleComplete, changeStatus } = useAppContext();

  const [viewMode, setViewMode] = useState<'active' | 'completed'>(initialViewMode);
  const [query, setQuery] = useState('');
  const [subFilter, setSubFilter] = useState<ActiveSubFilter>('active');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [sortMode, setSortMode] = useState<SortMode>('priority');

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [initialViewMode]);

  const counts = useMemo(() => {
    const activeCount = assignments.filter((a) => a.status !== '완료').length;
    const completedCount = assignments.length - activeCount;
    return { activeCount, completedCount };
  }, [assignments]);

  const subjects = useMemo(() => {
    const unique = Array.from(new Set(assignments.map((a) => a.subject)));
    return unique.sort((a, b) => a.localeCompare(b, 'ko'));
  }, [assignments]);

  const filteredList = useMemo(() => {
    const now = new Date();
    const q = query.trim().toLowerCase();

    const filtered = assignments.filter((item) => {
      if (viewMode === 'active' && item.status === '완료') return false;
      if (viewMode === 'completed' && item.status !== '완료') return false;

      if (subjectFilter !== 'all' && item.subject !== subjectFilter) return false;

      if (q) {
        const hit =
          item.title.toLowerCase().includes(q) ||
          item.subject.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        if (!hit) return false;
      }

      if (viewMode === 'active' && subFilter === 'urgent') {
        return calculateDDay(item.dueDate, item.dueTime, item.status, now).isUrgent;
      }
      return true;
    });

    if (viewMode === 'completed') {
      return [...filtered].sort((a, b) => {
        const aTime = new Date(a.completedAt || a.updatedAt).getTime();
        const bTime = new Date(b.completedAt || b.updatedAt).getTime();
        return bTime - aTime;
      });
    }

    if (sortMode === 'priority') {
      return sortAssignmentsByPriority(filtered, now);
    }

    if (sortMode === 'dueDate') {
      return [...filtered].sort(
        (a, b) =>
          parseDueDateTime(a.dueDate, a.dueTime).getTime() -
          parseDueDateTime(b.dueDate, b.dueTime).getTime()
      );
    }

    return [...filtered].sort(
      (a, b) => PRIORITY_VAL[b.priority] - PRIORITY_VAL[a.priority]
    );
  }, [assignments, viewMode, query, subFilter, subjectFilter, sortMode]);

  const renderRow = (item: Assignment) => {
    const dDay = calculateDDay(item.dueDate, item.dueTime, item.status);
    const done = item.status === '완료';
    const reminderRules = getReminderMinutesList(item.reminders);

    return (
      <div
        key={item.id}
        className={`w-full min-w-0 p-4 sm:p-5 flex flex-col gap-3.5 transition-colors ${
          done
            ? 'bg-[var(--theme-surface-muted)]/60'
            : 'bg-[var(--theme-surface)] hover:bg-[var(--theme-surface-muted)]/50'
        }`}
      >
        {/* 1. 상단: 과제 제목, 설명, 제출 기한 */}
        <div className="w-full min-w-0 flex items-start gap-3.5">
          <button
            type="button"
            onClick={() => toggleComplete(item.id)}
            aria-label={`${item.title} 완료 전환`}
            className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              done
                ? 'bg-[var(--theme-primary)] border-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                : 'bg-[var(--theme-surface)] border-[var(--theme-border)] hover:border-[var(--theme-primary)]'
            }`}
          >
            {done && <CompletionIcon themeId={settings.themeId} className="w-3.5 h-3.5" />}
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-xs font-semibold text-[var(--theme-primary-text)] break-words">
                {item.subject}
              </span>
              <span aria-hidden="true" className="text-xs text-[var(--theme-border)]">
                ·
              </span>
              <PriorityText priority={item.priority} />
              {!done && reminderRules.length > 0 && (
                <>
                  <span aria-hidden="true" className="text-xs text-[var(--theme-border)]">
                    ·
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--theme-text-muted)] whitespace-nowrap">
                    <Bell className="w-3 h-3 text-[var(--theme-primary-text)] shrink-0" />
                    <span>알림 {reminderRules.length}건</span>
                  </span>
                </>
              )}
            </div>

            <h3
              className={`mt-1.5 text-base font-bold leading-snug break-words [overflow-wrap:anywhere] ${
                done ? 'line-through text-[var(--theme-text-muted)]' : 'text-[var(--theme-text)]'
              }`}
            >
              {item.title}
            </h3>

            {item.description && (
              <p className="mt-1.5 text-xs text-[var(--theme-text-muted)] leading-relaxed break-words [overflow-wrap:anywhere]">
                {item.description}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--theme-text-muted)] tabular-nums">
              <span>제출 기한: {formatDueShort(item.dueDate, item.dueTime)}</span>
              {done && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    완료 시각: {formatDateTimeKorean(item.completedAt || item.updatedAt)}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 2. 중단: 과제 상태(완료됨 / 진행 중) 및 상태 변경 버튼 */}
        <div className="w-full min-w-0 pl-0 sm:pl-[34px] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <DDayBadge dDay={dDay} status={item.status} />
            {!done && (
              <>
                <span aria-hidden="true" className="text-xs text-[var(--theme-border)]">
                  ·
                </span>
                <span className="text-xs font-semibold text-[var(--theme-text)] whitespace-nowrap">
                  {item.status}
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            {done ? (
              <button
                type="button"
                onClick={() => toggleComplete(item.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap max-w-full cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[var(--theme-primary-text)] shrink-0" />
                <span>진행 중으로 되돌리기</span>
              </button>
            ) : (
              <select
                aria-label={`${item.title} 진행 상태`}
                value={item.status}
                onChange={(e) =>
                  changeStatus(item.id, e.target.value as AssignmentStatus)
                }
                className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-2.5 py-1.5 text-xs font-medium text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] max-w-full cursor-pointer"
              >
                <option value="시작 전">시작 전</option>
                <option value="진행 중">진행 중</option>
                <option value="완료">완료</option>
              </select>
            )}
          </div>
        </div>

        {/* 3. 하단: 수정 및 삭제 버튼 별도 가로줄 오른쪽 정렬 */}
        <div className="w-full min-w-0 pt-2.5 border-t border-[var(--theme-divider)] flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => onEditAssignment(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] hover:text-[var(--theme-primary-text)] text-xs font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
            aria-label={`${item.title} 수정`}
          >
            <Edit3 className="w-3.5 h-3.5 shrink-0" />
            <span>수정</span>
          </button>

          <button
            type="button"
            onClick={() => onDeleteRequest(item)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-900/60 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold text-[var(--theme-text-muted)] transition-colors whitespace-nowrap cursor-pointer"
            aria-label={`${item.title} 삭제`}
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>삭제</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--theme-text)]">
            내 과제
          </h1>
          <p className="mt-1 text-sm text-[var(--theme-text-muted)]">
            {viewMode === 'active'
              ? '완료된 과제는 기본 목록에서 숨겨집니다. 상단 토글로 완료된 과제 뷰로 전환할 수 있습니다.'
              : '완료한 과제를 별도 뷰에서 확인하고, 필요 시 진행 중으로 되돌리거나 정리하세요.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 max-w-full">
          <div
            role="group"
            aria-label="과제 뷰 전환"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)] max-w-full"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'active'}
              onClick={() => setViewMode('active')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                viewMode === 'active'
                  ? 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)]'
                  : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
              }`}
            >
              진행 중 목록 ({counts.activeCount})
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'completed'}
              onClick={() => setViewMode('completed')}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
                viewMode === 'completed'
                  ? 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)]'
                  : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
              }`}
            >
              완료된 과제 ({counts.completedCount})
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenNewModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>새 과제 등록</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="w-full min-w-0 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {viewMode === 'active' ? (
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] max-w-full">
            {[
              { id: 'active' as const, label: '전체 진행 중' },
              { id: 'urgent' as const, label: '마감 임박만' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  subFilter === tab.id
                    ? 'bg-[var(--theme-surface)] text-[var(--theme-primary-text)] shadow-sm'
                    : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--theme-primary-text)] min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="break-words">완료된 과제 전용 뷰 · 최신 완료 순 정렬</span>
          </div>
        )}

        {/* Search, Subject & Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 min-w-0 max-w-full">
          <div className="relative flex-1 min-w-0 sm:min-w-[180px] sm:max-w-xs">
            <Search className="w-4 h-4 text-[var(--theme-text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="과제명 또는 과목 검색"
              className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] pl-9 pr-3 py-2 text-xs text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)]"
            />
          </div>

          <select
            aria-label="과목 필터"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="w-full sm:w-auto max-w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3 py-2 text-xs font-medium text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] cursor-pointer"
          >
            <option value="all">모든 과목</option>
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>

          {viewMode === 'active' && (
            <select
              aria-label="정렬 기준"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="w-full sm:w-auto max-w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3 py-2 text-xs font-medium text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] cursor-pointer"
            >
              <option value="priority">우선순위순</option>
              <option value="dueDate">마감일 빠른순</option>
              <option value="importance">중요도순</option>
            </select>
          )}
        </div>
      </div>

      {/* Empty State */}
      {filteredList.length === 0 ? (
        <div className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] py-16 px-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[var(--theme-soft)] text-[var(--theme-primary-text)] flex items-center justify-center mx-auto mb-3">
            {viewMode === 'completed' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <BookOpen className="w-5 h-5" />
            )}
          </div>
          <p className="text-base font-bold text-[var(--theme-text)]">
            {viewMode === 'completed'
              ? '표시할 완료된 과제가 없습니다'
              : '조건에 맞는 진행 중 과제가 없습니다'}
          </p>
          <p className="mt-1 text-sm text-[var(--theme-text-muted)]">
            {viewMode === 'completed'
              ? '진행 중인 과제를 완료 체크하면 이곳에 분리되어 표시됩니다.'
              : '검색어나 필터를 초기화하거나 새 과제를 추가해 보세요.'}
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            {(query || subFilter !== 'active' || subjectFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setSubFilter('active');
                  setSubjectFilter('all');
                }}
                className="px-4 py-2 rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] text-xs font-semibold text-[var(--theme-text)] hover:bg-[var(--theme-soft)] cursor-pointer"
              >
                필터 초기화
              </button>
            )}
            {viewMode === 'completed' ? (
              <button
                type="button"
                onClick={() => setViewMode('active')}
                className="px-4 py-2 rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-semibold hover:bg-[var(--theme-primary-hover)] cursor-pointer"
              >
                진행 중 목록으로 이동
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenNewModal}
                className="px-4 py-2 rounded-xl bg-[var(--theme-primary)] text-[var(--theme-on-primary)] text-xs font-semibold hover:bg-[var(--theme-primary-hover)] cursor-pointer"
              >
                새 과제 등록
              </button>
            )}
          </div>
        </div>
      ) : (
        <section className="w-full min-w-0 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] overflow-hidden">
          <div className="px-5 py-3.5 bg-[var(--theme-surface-muted)] border-b border-[var(--theme-border)] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[var(--theme-text)]">
              {viewMode === 'active' ? '진행 중 및 예정 과제' : '완료된 과제 목록'}
            </h2>
            <span className="text-xs font-semibold text-[var(--theme-primary-text)] tabular-nums">
              {filteredList.length}건
            </span>
          </div>
          <div className="divide-y divide-[var(--theme-divider)]">
            {filteredList.map(renderRow)}
          </div>
        </section>
      )}
    </div>
  );
};
