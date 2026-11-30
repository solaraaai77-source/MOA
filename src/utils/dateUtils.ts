import {
  Assignment,
  Priority,
  ReminderConfig,
  ReminderPresetCode,
  ScheduledReminderItem,
} from '../types/assignment';

export interface DDayInfo {
  label: string;
  daysDiff: number;
  isOverdue: boolean;
  isToday: boolean;
  isUrgent: boolean; // D-3 이내 또는 기한 초과 (미완료 시 강조)
  dueTimestamp: number;
}

const PRIORITY_RANK: Record<Priority, number> = {
  높음: 3,
  보통: 2,
  낮음: 1,
};

export function padZero(n: number): string {
  return String(n).padStart(2, '0');
}

export function toDateInputString(date: Date): string {
  return `${date.getFullYear()}-${padZero(date.getMonth() + 1)}-${padZero(date.getDate())}`;
}

export function addDays(base: Date, days: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  d.setDate(d.getDate() + days);
  return d;
}

export function parseDueDateTime(dueDate: string, dueTime: string): Date {
  const [y, m, d] = dueDate.split('-').map(Number);
  const [hh, mm] = (dueTime || '23:59').split(':').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0);
}

export function calculateDDay(
  dueDate: string,
  dueTime: string,
  status?: string,
  now: Date = new Date()
): DDayInfo {
  const dueDt = parseDueDateTime(dueDate, dueTime);
  const dueTimestamp = dueDt.getTime();

  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = dueDate.split('-').map(Number);
  const dueMidnight = new Date(y, (m || 1) - 1, d || 1).getTime();

  const daysDiff = Math.round((dueMidnight - todayMidnight) / (1000 * 60 * 60 * 24));
  const isCompleted = status === '완료';
  const isPastTime = dueTimestamp < now.getTime();
  const isOverdue = !isCompleted && isPastTime;
  const isToday = daysDiff === 0;

  let label = '';
  if (isOverdue) {
    label = '기한 초과';
  } else if (daysDiff === 0) {
    label = 'D-Day';
  } else if (daysDiff > 0) {
    label = `D-${daysDiff}`;
  } else {
    label = `D+${Math.abs(daysDiff)}`;
  }

  const isUrgent = !isCompleted && (isOverdue || (daysDiff >= 0 && daysDiff <= 3));

  return {
    label,
    daysDiff,
    isOverdue,
    isToday,
    isUrgent,
    dueTimestamp,
  };
}

export function sortAssignmentsByPriority(
  list: Assignment[],
  now: Date = new Date()
): Assignment[] {
  return [...list].sort((a, b) => {
    const aDone = a.status === '완료';
    const bDone = b.status === '완료';
    if (aDone !== bDone) return aDone ? 1 : -1;

    if (aDone && bDone) {
      return (
        parseDueDateTime(b.dueDate, b.dueTime).getTime() -
        parseDueDateTime(a.dueDate, a.dueTime).getTime()
      );
    }

    const aDDay = calculateDDay(a.dueDate, a.dueTime, a.status, now);
    const bDDay = calculateDDay(b.dueDate, b.dueTime, b.status, now);

    // 1) Overdue items rise to the top, ordered by priority then earliest due date
    if (aDDay.isOverdue !== bDDay.isOverdue) {
      return aDDay.isOverdue ? -1 : 1;
    }

    // 2) Within active items, closer due date first; if same calendar day, higher priority first
    if (aDDay.daysDiff !== bDDay.daysDiff) {
      return aDDay.daysDiff - bDDay.daysDiff;
    }

    const prioDiff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
    if (prioDiff !== 0) return prioDiff;

    return aDDay.dueTimestamp - bDDay.dueTimestamp;
  });
}

export function formatKoreanDateFull(date: Date = new Date()): string {
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 ${
    weekdays[date.getDay()]
  }요일`;
}

export function formatDueShort(dueDate: string, dueTime: string): string {
  const [y, m, d] = dueDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
  return `${m}월 ${d}일 (${weekdays[dt.getDay()]}) ${dueTime}`;
}

export function formatDateTimeKorean(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${padZero(d.getHours())}:${padZero(
    d.getMinutes()
  )}`;
}

export function formatMinutesBeforeLabel(minutes: number): string {
  if (minutes >= 1440 && minutes % 1440 === 0) {
    return `마감 ${minutes / 1440}일 전`;
  }
  if (minutes >= 60 && minutes % 60 === 0) {
    return `마감 ${minutes / 60}시간 전`;
  }
  return `마감 ${minutes}분 전`;
}

export const REMINDER_PRESET_OPTIONS: {
  code: ReminderPresetCode;
  label: string;
  minutesBefore: number;
}[] = [
  { code: '3d', label: '마감 3일 전', minutesBefore: 3 * 24 * 60 },
  { code: '1d', label: '마감 하루 전', minutesBefore: 24 * 60 },
  { code: '3h', label: '마감 3시간 전', minutesBefore: 3 * 60 },
  { code: '1h', label: '마감 1시간 전', minutesBefore: 60 },
  { code: '30m', label: '마감 30분 전', minutesBefore: 30 },
];

export function getReminderMinutesList(reminders: ReminderConfig): {
  code: string;
  label: string;
  minutesBefore: number;
}[] {
  const items: { code: string; label: string; minutesBefore: number }[] = [];
  const seenMinutes = new Set<number>();

  for (const opt of REMINDER_PRESET_OPTIONS) {
    if (reminders.presets.includes(opt.code)) {
      items.push({
        code: opt.code,
        label: opt.label,
        minutesBefore: opt.minutesBefore,
      });
      seenMinutes.add(opt.minutesBefore);
    }
  }

  if (
    reminders.customEnabled &&
    reminders.customMinutesBefore &&
    reminders.customMinutesBefore > 0 &&
    !seenMinutes.has(reminders.customMinutesBefore)
  ) {
    items.push({
      code: `custom_${reminders.customMinutesBefore}`,
      label: formatMinutesBeforeLabel(reminders.customMinutesBefore),
      minutesBefore: reminders.customMinutesBefore,
    });
  }

  return items;
}

export function buildScheduledReminders(
  assignments: Assignment[],
  now: Date = new Date()
): ScheduledReminderItem[] {
  const result: ScheduledReminderItem[] = [];

  for (const assignment of assignments) {
    if (assignment.status === '완료') continue;

    const dueDt = parseDueDateTime(assignment.dueDate, assignment.dueTime);
    const rules = getReminderMinutesList(assignment.reminders);

    for (const rule of rules) {
      const triggerAt = new Date(dueDt.getTime() - rule.minutesBefore * 60 * 1000);
      const key = `${assignment.id}__${rule.code}__${assignment.dueDate}T${assignment.dueTime}`;

      // Show upcoming reminders (and recently active ones before the due date passes)
      if (dueDt.getTime() > now.getTime() - 60 * 60 * 1000) {
        result.push({
          key,
          assignment,
          label: rule.label,
          triggerAt,
          isPastDue: triggerAt.getTime() <= now.getTime(),
        });
      }
    }
  }

  return result.sort((a, b) => a.triggerAt.getTime() - b.triggerAt.getTime());
}

export function getMonthCalendarDays(year: number, monthIndex: number): Date[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startDayOfWeek = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
  const startDate = new Date(year, monthIndex, 1 - startDayOfWeek);

  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + i);
    days.push(d);
  }
  return days;
}

export function getCurrentWeekDays(baseDate: Date = new Date()): Date[] {
  const day = baseDate.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = addDays(baseDate, diffToMonday);
  return Array.from({ length: 7 }, (_, idx) => addDays(monday, idx));
}
