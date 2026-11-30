import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { Assignment } from '../../types/assignment';
import { useAppContext } from '../../context/AppContext';
import {
  calculateDDay,
  getMonthCalendarDays,
  toDateInputString,
} from '../../utils/dateUtils';
import { DDayBadge, PriorityText } from '../common/StatusBadges';
import { CompletionIcon } from '../common/CompletionIcon';

interface CalendarViewProps {
  onOpenNewModalForDate: (dateStr: string) => void;
  onEditAssignment: (assignment: Assignment) => void;
  onDeleteRequest: (assignment: Assignment) => void;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  onOpenNewModalForDate,
  onEditAssignment,
  onDeleteRequest,
}) => {
  const { assignments, settings, toggleComplete } = useAppContext();
  const today = new Date();
  const todayStr = toDateInputString(today);

  const [currentMonth, setCurrentMonth] = useState(
    () => new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  const year = currentMonth.getFullYear();
  const monthIndex = currentMonth.getMonth();

  const calendarDays = useMemo(
    () => getMonthCalendarDays(year, monthIndex),
    [year, monthIndex]
  );

  const assignmentsByDate = useMemo(() => {
    const map = new Map<string, Assignment[]>();
    for (const item of assignments) {
      const list = map.get(item.dueDate) ?? [];
      list.push(item);
      map.set(item.dueDate, list);
    }
    return map;
  }, [assignments]);

  const selectedDayAssignments = useMemo(() => {
    const list = assignmentsByDate.get(selectedDateStr) ?? [];
    return [...list].sort((a, b) => a.dueTime.localeCompare(b.dueTime));
  }, [assignmentsByDate, selectedDateStr]);

  const moveMonth = (delta: number) => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const goToday = () => {
    setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDateStr(todayStr);
  };

  const formatSelectedHeader = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return `${y}년 ${m}월 ${d}일 (${WEEKDAYS[dt.getDay()]})`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--theme-text)]">
            캘린더
          </h1>
          <p className="mt-1 text-sm text-[var(--theme-text-muted)]">
            날짜를 클릭해 마감 예정 과제를 확인하고 바로 등록하세요.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenNewModalForDate(selectedDateStr)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-sm font-semibold shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>선택 날짜에 과제 추가</span>
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Monthly Grid */}
        <section className="xl:col-span-8 min-w-0 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-3.5 sm:p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-[var(--theme-text)] tabular-nums">
              {year}년 {monthIndex + 1}월
            </h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goToday}
                className="px-3 py-1.5 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] hover:bg-[var(--theme-soft)] text-xs font-semibold text-[var(--theme-text)] transition-colors cursor-pointer"
              >
                오늘
              </button>
              <button
                type="button"
                onClick={() => moveMonth(-1)}
                className="p-2 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:bg-[var(--theme-surface-muted)] text-[var(--theme-text)] transition-colors cursor-pointer"
                aria-label="이전 달"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => moveMonth(1)}
                className="p-2 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] hover:bg-[var(--theme-surface-muted)] text-[var(--theme-text)] transition-colors cursor-pointer"
                aria-label="다음 달"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map((day, idx) => (
              <div
                key={day}
                className={`py-1.5 text-center text-xs font-semibold ${
                  idx === 0
                    ? 'text-[#C83246] dark:text-rose-400'
                    : idx === 6
                      ? 'text-[var(--theme-primary-text)]'
                      : 'text-[var(--theme-text-muted)]'
                }`}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {calendarDays.map((dateObj) => {
              const dStr = toDateInputString(dateObj);
              const inMonth = dateObj.getMonth() === monthIndex;
              const isToday = dStr === todayStr;
              const isSelected = dStr === selectedDateStr;
              const dayTasks = assignmentsByDate.get(dStr) ?? [];

              return (
                <button
                  key={dStr}
                  type="button"
                  onClick={() => setSelectedDateStr(dStr)}
                  className={`min-w-0 overflow-hidden min-h-[64px] sm:min-h-[88px] p-1.5 sm:p-2 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-[var(--theme-primary)] bg-[var(--theme-soft)] ring-1 ring-[var(--theme-primary)]'
                      : 'border-[var(--theme-divider)] bg-[var(--theme-surface)] hover:bg-[var(--theme-surface-muted)]'
                  } ${!inMonth ? 'opacity-45' : ''}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-semibold tabular-nums ${
                        isToday
                          ? 'bg-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                          : isSelected
                            ? 'text-[var(--theme-soft-text)] font-bold'
                            : 'text-[var(--theme-text)]'
                      }`}
                    >
                      {dateObj.getDate()}
                    </span>
                    {dayTasks.length > 0 && (
                      <span className="text-[10px] font-semibold text-[var(--theme-primary-text)] tabular-nums sm:hidden">
                        {dayTasks.length}
                      </span>
                    )}
                  </div>

                  {/* Desktop mini labels */}
                  <div className="hidden sm:flex flex-col gap-1 w-full mt-1">
                    {dayTasks.slice(0, 2).map((t) => {
                      const dDay = calculateDDay(t.dueDate, t.dueTime, t.status);
                      const done = t.status === '완료';
                      return (
                        <span
                          key={t.id}
                          className={`block truncate text-[11px] px-1.5 py-0.5 rounded font-medium ${
                            done
                              ? 'bg-emerald-50 dark:bg-emerald-950/45 text-emerald-700 dark:text-emerald-300 line-through'
                              : dDay.isUrgent
                                ? 'bg-[#FFF0F2] dark:bg-rose-950/55 text-[#C83246] dark:text-rose-300'
                                : 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)]'
                          }`}
                        >
                          {t.subject}
                        </span>
                      );
                    })}
                    {dayTasks.length > 2 && (
                      <span className="text-[10px] text-[var(--theme-text-muted)] pl-1 tabular-nums">
                        +{dayTasks.length - 2}건 더
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Selected Day Drawer */}
        <section className="xl:col-span-4 min-w-0 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--theme-border)]">
            <div>
              <p className="text-xs font-medium text-[var(--theme-primary-text)]">선택한 날짜</p>
              <h2 className="mt-0.5 text-base font-bold text-[var(--theme-text)] tabular-nums">
                {formatSelectedHeader(selectedDateStr)}
              </h2>
            </div>
            <span className="text-xs font-semibold text-[var(--theme-text-muted)] tabular-nums">
              {selectedDayAssignments.length}건
            </span>
          </div>

          {selectedDayAssignments.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
              <p className="text-sm font-semibold text-[var(--theme-text)]">
                마감 예정 과제가 없습니다
              </p>
              <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
                이 날짜에 제출해야 할 과제가 있다면 바로 등록하세요.
              </p>
              <button
                type="button"
                onClick={() => onOpenNewModalForDate(selectedDateStr)}
                className="mt-4 px-4 py-2 rounded-xl bg-[var(--theme-soft)] text-[var(--theme-soft-text)] text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer"
              >
                이 날짜로 과제 추가
              </button>
            </div>
          ) : (
            <div className="mt-2 divide-y divide-[var(--theme-divider)]">
              {selectedDayAssignments.map((item) => {
                const dDay = calculateDDay(item.dueDate, item.dueTime, item.status);
                const done = item.status === '완료';
                return (
                  <div key={item.id} className="py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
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
                        <div className="min-w-0">
                          <span className="text-xs font-semibold text-[var(--theme-primary-text)]">
                            {item.subject}
                          </span>
                          <h3
                            className={`text-sm font-bold mt-0.5 ${
                              done
                                ? 'line-through text-[var(--theme-text-muted)]'
                                : 'text-[var(--theme-text)]'
                            }`}
                          >
                            {item.title}
                          </h3>
                        </div>
                      </div>
                      <DDayBadge dDay={dDay} status={item.status} />
                    </div>

                    <div className="mt-2.5 pl-7 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-[var(--theme-text-muted)]">
                        <span className="tabular-nums">{item.dueTime} 마감</span>
                        <span aria-hidden="true">·</span>
                        <PriorityText priority={item.priority} />
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEditAssignment(item)}
                          className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-[var(--theme-primary-text)] hover:bg-[var(--theme-surface-muted)] cursor-pointer"
                          aria-label={`${item.title} 수정`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteRequest(item)}
                          className="p-1.5 rounded-lg text-[var(--theme-text-muted)] hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 cursor-pointer"
                          aria-label={`${item.title} 삭제`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
