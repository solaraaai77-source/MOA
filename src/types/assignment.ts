export type Priority = '높음' | '보통' | '낮음';

export type AssignmentStatus = '시작 전' | '진행 중' | '완료';

export type ReminderPresetCode = '3d' | '1d' | '3h' | '1h' | '30m';

export type ReminderPreset = ReminderPresetCode | 'custom';

export interface ReminderConfig {
  presets: ReminderPresetCode[];
  customEnabled: boolean;
  customMinutesBefore?: number;
}

export interface Assignment {
  id: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:MM
  priority: Priority;
  status: AssignmentStatus;
  reminders: ReminderConfig;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  isSample?: boolean;
  reminderBaselineAt?: string;
}

export interface NotificationLog {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  subject: string;
  reminderKey: string;
  reminderLabel: string;
  dueDateTimeLabel: string;
  triggeredAt: string;
  read: boolean;
}

export interface ScheduledReminderItem {
  key: string;
  assignment: Assignment;
  label: string;
  triggerAt: Date;
  isPastDue: boolean;
}

export type SolidThemeId =
  | 'mint'
  | 'sky'
  | 'pink'
  | 'lavender'
  | 'peach'
  | 'butter'
  | 'green'
  | 'dark';

export type PatternThemeId =
  | 'strawberry-milk'
  | 'mint-dot'
  | 'green-star'
  | 'sky-star'
  | 'cream-dot'
  | 'lavender-cat';

export type ThemeId = SolidThemeId | PatternThemeId;

export type ThemeCategory = 'solid' | 'pattern';

export type ColorMode = 'light' | 'dark';

export interface UserSettings {
  nickname: string;
  school: string;
  department: string;
  grade: string;
  major: string;
  profileCompleted: boolean;
  browserNotificationsEnabled: boolean;
  defaultPresets: ReminderPresetCode[];
  themeId: ThemeId;
  lastSolidThemeId: SolidThemeId;
  lastPatternThemeId: PatternThemeId;
  colorMode: ColorMode;
}

export type DashboardTab =
  | 'dashboard'
  | 'assignments'
  | 'calendar'
  | 'notifications'
  | 'stats'
  | 'settings';

export interface ToastItem {
  id: string;
  assignmentId?: string;
  title: string;
  message: string;
  type: 'reminder' | 'success' | 'info' | 'warning';
}
