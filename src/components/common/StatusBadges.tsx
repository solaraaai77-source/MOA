import React from 'react';
import { AlertCircle, Clock, CheckCircle2 } from 'lucide-react';
import { AssignmentStatus, Priority } from '../../types/assignment';
import { DDayInfo } from '../../utils/dateUtils';

export const DDayBadge: React.FC<{
  dDay: DDayInfo;
  status: AssignmentStatus;
}> = ({ dDay, status }) => {
  if (status === '완료') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/45 border border-emerald-200/80 dark:border-emerald-800/70 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 tabular-nums">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>완료됨</span>
      </span>
    );
  }

  if (dDay.isOverdue) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/55 border border-red-200 dark:border-red-800/80 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 tabular-nums">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>기한 초과</span>
      </span>
    );
  }

  if (dDay.isToday) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/55 border border-red-200 dark:border-red-800/80 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 tabular-nums">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>D-Day</span>
      </span>
    );
  }

  if (dDay.isUrgent) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C83246] dark:text-rose-300 bg-[#FFF0F2] dark:bg-rose-950/55 border border-[#FBCAD2] dark:border-rose-800/80 rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 tabular-nums">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{dDay.label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center text-xs font-semibold text-[var(--theme-soft-text)] bg-[var(--theme-soft)] rounded-md px-2 py-0.5 whitespace-nowrap shrink-0 tabular-nums">
      {dDay.label}
    </span>
  );
};

export const PriorityText: React.FC<{ priority: Priority }> = ({ priority }) => {
  const colorClass =
    priority === '높음'
      ? 'text-[#C83246] dark:text-rose-400 font-semibold'
      : priority === '보통'
        ? 'text-[var(--theme-primary-text)] font-medium'
        : 'text-[var(--theme-text-muted)] font-normal';

  return (
    <span className={`text-xs whitespace-nowrap ${colorClass}`}>
      중요도 {priority}
    </span>
  );
};
