import React, { useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import {
  getCurrentWeekDays,
  toDateInputString,
} from '../../utils/dateUtils';

const WEEKDAY_SHORT = ['일', '월', '화', '수', '목', '금', '토'];

export const StatsView: React.FC = () => {
  const { assignments } = useAppContext();

  const analytics = useMemo(() => {
    const total = assignments.length;
    const completed = assignments.filter((a) => a.status === '완료').length;
    const inProgress = assignments.filter((a) => a.status === '진행 중').length;
    const notStarted = assignments.filter((a) => a.status === '시작 전').length;
    const remaining = total - completed;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

    // Subject breakdown
    const subjectMap = new Map<
      string,
      { subject: string; total: number; completed: number; remaining: number }
    >();
    for (const item of assignments) {
      const entry = subjectMap.get(item.subject) ?? {
        subject: item.subject,
        total: 0,
        completed: 0,
        remaining: 0,
      };
      entry.total += 1;
      if (item.status === '완료') entry.completed += 1;
      else entry.remaining += 1;
      subjectMap.set(item.subject, entry);
    }
    const bySubject = Array.from(subjectMap.values()).sort(
      (a, b) => b.total - a.total
    );

    // Current week breakdown (Mon-Sun)
    const weekDays = getCurrentWeekDays(new Date());
    const weekly = weekDays.map((d) => {
      const dStr = toDateInputString(d);
      const dayItems = assignments.filter((a) => a.dueDate === dStr);
      const dayDone = dayItems.filter((a) => a.status === '완료').length;
      const dayTodo = dayItems.length - dayDone;
      return {
        dateStr: dStr,
        label: `${d.getMonth() + 1}/${d.getDate()} (${WEEKDAY_SHORT[d.getDay()]})`,
        shortDay: WEEKDAY_SHORT[d.getDay()],
        total: dayItems.length,
        done: dayDone,
        todo: dayTodo,
      };
    });
    const maxWeekly = Math.max(1, ...weekly.map((w) => w.total));

    return {
      total,
      completed,
      inProgress,
      notStarted,
      remaining,
      completionRate,
      bySubject,
      weekly,
      maxWeekly,
    };
  }, [assignments]);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (analytics.completionRate / 100) * circumference;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--theme-text)]">
          통계
        </h1>
        <p className="mt-1 text-sm text-[var(--theme-text-muted)]">
          전체 과제 완료율과 과목별·주간별 과제 현황을 한눈에 확인하세요.
        </p>
      </div>

      {/* Top Row: Overall Completion + Status Ratio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Completion Gauge Card */}
        <section className="lg:col-span-5 min-w-0 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--theme-text)]">
              전체 과제 완료율
            </h2>
            <p className="mt-0.5 text-xs text-[var(--theme-text-muted)]">
              등록된 전체 과제 중 완료 처리된 비율입니다.
            </p>
          </div>

          <div className="my-6 flex items-center justify-center gap-8">
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 128 128">
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="var(--theme-soft)"
                  strokeWidth="12"
                />
                <circle
                  cx="64"
                  cy="64"
                  r={radius}
                  fill="none"
                  stroke="var(--theme-primary)"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[var(--theme-text)] tabular-nums">
                  {analytics.completionRate}%
                </span>
                <span className="text-[11px] text-[var(--theme-text-muted)]">완료율</span>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="text-xs text-[var(--theme-text-muted)]">전체 과제</p>
                <p className="text-lg font-bold text-[var(--theme-text)] tabular-nums">
                  {analytics.total}건
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--theme-text-muted)]">완료 / 미완료</p>
                <p className="text-sm font-semibold text-[var(--theme-text)] tabular-nums">
                  <span className="text-[var(--theme-primary-text)]">{analytics.completed}건</span>
                  {' / '}
                  <span>{analytics.remaining}건</span>
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--theme-border)] flex items-center justify-between text-xs text-[var(--theme-text-muted)]">
            <span>완료 및 미완료 비율</span>
            <span className="font-semibold text-[var(--theme-text)] tabular-nums">
              완료 {analytics.completionRate}% · 미완료{' '}
              {analytics.total === 0 ? 0 : 100 - analytics.completionRate}%
            </span>
          </div>
        </section>

        {/* Status Distribution & Weekly Overview */}
        <section className="lg:col-span-7 min-w-0 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-[var(--theme-text)]">
              진행 상태별 비율 및 주간 과제 현황
            </h2>
            <p className="mt-0.5 text-xs text-[var(--theme-text-muted)]">
              이번 주(월~일) 마감 예정 과제와 완료 분포입니다.
            </p>
          </div>

          {/* Status Bar */}
          <div className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2">
              <span className="font-medium text-[var(--theme-text)]">상태 분포</span>
              <div className="flex flex-wrap items-center gap-3 text-[var(--theme-text-muted)] tabular-nums">
                <span>완료 {analytics.completed}</span>
                <span>진행 중 {analytics.inProgress}</span>
                <span>시작 전 {analytics.notStarted}</span>
              </div>
            </div>
            <div className="h-3 rounded-full bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] overflow-hidden flex">
              {analytics.total > 0 && (
                <>
                  <div
                    className="h-full bg-[var(--theme-primary)] transition-all duration-300"
                    style={{
                      width: `${(analytics.completed / analytics.total) * 100}%`,
                    }}
                    title={`완료 ${analytics.completed}건`}
                  />
                  <div
                    className="h-full bg-[var(--theme-primary)] opacity-55 transition-all duration-300"
                    style={{
                      width: `${(analytics.inProgress / analytics.total) * 100}%`,
                    }}
                    title={`진행 중 ${analytics.inProgress}건`}
                  />
                  <div
                    className="h-full bg-[var(--theme-border)] transition-all duration-300"
                    style={{
                      width: `${(analytics.notStarted / analytics.total) * 100}%`,
                    }}
                    title={`시작 전 ${analytics.notStarted}건`}
                  />
                </>
              )}
            </div>
          </div>

          {/* Weekly Bar Chart */}
          <div className="mt-6 pt-5 border-t border-[var(--theme-border)]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold text-[var(--theme-text)]">
                이번 주 요일별 마감 현황
              </span>
              <div className="flex items-center gap-3 text-[11px] text-[var(--theme-text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[var(--theme-primary)]" />
                  완료
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[var(--theme-soft)] border border-[var(--theme-border)]" />
                  남음
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
              {analytics.weekly.map((day) => {
                const totalHeightPct = Math.round(
                  (day.total / analytics.maxWeekly) * 100
                );
                const doneRatio =
                  day.total === 0 ? 0 : Math.round((day.done / day.total) * 100);

                return (
                  <div
                    key={day.dateStr}
                    className="flex flex-col items-center h-full justify-end gap-1.5"
                    title={`${day.label}: 총 ${day.total}건 (완료 ${day.done}, 남음 ${day.todo})`}
                  >
                    <span className="text-[11px] font-semibold text-[var(--theme-text-muted)] tabular-nums">
                      {day.total > 0 ? day.total : ''}
                    </span>
                    <div className="w-full max-w-[36px] flex-1 flex items-end justify-center">
                      <div
                        className="w-full rounded-t-lg overflow-hidden flex flex-col justify-end transition-all duration-300"
                        style={{
                          height:
                            day.total === 0 ? '4px' : `${Math.max(18, totalHeightPct)}%`,
                          backgroundColor:
                            day.total === 0 ? 'var(--theme-divider)' : 'var(--theme-soft)',
                        }}
                      >
                        {day.done > 0 && (
                          <div
                            className="w-full bg-[var(--theme-primary)] transition-all duration-300"
                            style={{ height: `${doneRatio}%` }}
                          />
                        )}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-[var(--theme-text)]">
                      {day.shortDay}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Subject-wise Breakdown */}
      <section className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-6">
        <div className="flex items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="text-base font-bold text-[var(--theme-text)]">
              과목별 과제 수 및 진행률
            </h2>
            <p className="mt-0.5 text-xs text-[var(--theme-text-muted)]">
              수강 중인 과목별로 등록된 과제 수와 완료 비율을 확인하세요.
            </p>
          </div>
          <span className="text-xs font-semibold text-[var(--theme-primary-text)] tabular-nums">
            총 {analytics.bySubject.length}개 과목
          </span>
        </div>

        {analytics.bySubject.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--theme-text-muted)]">
            등록된 과제가 없어 과목별 통계를 표시할 수 없습니다.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
            {analytics.bySubject.map((sub) => {
              const rate =
                sub.total === 0 ? 0 : Math.round((sub.completed / sub.total) * 100);
              return (
                <div key={sub.subject} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold text-[var(--theme-text)] truncate">
                      {sub.subject}
                    </span>
                    <span className="text-xs text-[var(--theme-text-muted)] tabular-nums shrink-0">
                      완료 {sub.completed} / 전체 {sub.total}건 ({rate}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[var(--theme-soft)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--theme-primary)] transition-all duration-300"
                      style={{ width: `${rate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
