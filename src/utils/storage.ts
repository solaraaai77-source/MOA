import {
  Assignment,
  NotificationLog,
  ReminderPresetCode,
  UserSettings,
} from '../types/assignment';
import { addDays, REMINDER_PRESET_OPTIONS, toDateInputString } from './dateUtils';
import {
  ALL_THEMES,
  DEFAULT_COLOR_MODE,
  DEFAULT_PATTERN_THEME_ID,
  DEFAULT_THEME_ID,
  isPatternThemeId,
  isSolidThemeId,
} from './themes';

const KEYS = {
  ASSIGNMENTS: 'gwajeon_assignments_v1',
  NOTIFICATIONS: 'gwajeon_notifications_v1',
  NOTIFIED_KEYS: 'gwajeon_notified_keys_v1',
  SETTINGS: 'gwajeon_settings_v1',
};

export const DEFAULT_SETTINGS: UserSettings = {
  nickname: '',
  school: '',
  department: '',
  grade: '',
  major: '',
  profileCompleted: false,
  browserNotificationsEnabled: false,
  defaultPresets: ['1d', '3h'],
  themeId: DEFAULT_THEME_ID,
  lastSolidThemeId: DEFAULT_THEME_ID,
  lastPatternThemeId: DEFAULT_PATTERN_THEME_ID,
  colorMode: DEFAULT_COLOR_MODE,
};

export function createSeedAssignments(now: Date = new Date()): Assignment[] {
  const todayStr = toDateInputString(now);
  const tomorrowStr = toDateInputString(addDays(now, 1));
  const in2DaysStr = toDateInputString(addDays(now, 2));
  const in3DaysStr = toDateInputString(addDays(now, 3));
  const in5DaysStr = toDateInputString(addDays(now, 5));
  const yesterdayStr = toDateInputString(addDays(now, -1));
  const twoDaysAgoStr = toDateInputString(addDays(now, -2));

  const createdIso = now.toISOString();

  return [
    {
      id: 'seed-1',
      subject: '데이터베이스 설계',
      title: 'ER 다이어그램 및 BCNF 정규화 보고서',
      description:
        '수강신청 시스템 요구사항을 바탕으로 개념적 ER 모델링과 3NF/BCNF 정규화 과정을 PDF로 정리해 LMS에 제출합니다.',
      dueDate: todayStr,
      dueTime: '23:59',
      priority: '높음',
      status: '진행 중',
      reminders: { presets: ['3d', '1d', '3h'], customEnabled: false },
      createdAt: createdIso,
      updatedAt: createdIso,
      isSample: true,
    },
    {
      id: 'seed-2',
      subject: '운영체제',
      title: 'MLFQ CPU 스케줄링 시뮬레이터 구현',
      description:
        'C++ 또는 Python으로 Multi-Level Feedback Queue 알고리즘을 구현하고 평균 대기시간 비교 그래프를 첨부합니다.',
      dueDate: tomorrowStr,
      dueTime: '18:00',
      priority: '높음',
      status: '시작 전',
      reminders: { presets: ['3d', '1d', '3h'], customEnabled: true, customMinutesBefore: 60 },
      createdAt: createdIso,
      updatedAt: createdIso,
      isSample: true,
    },
    {
      id: 'seed-3',
      subject: '현대사회와 윤리',
      title: '생성형 AI 저작권 판례 분석 에세이',
      description:
        '최근 국내외 AI 학습 데이터 저작권 분쟁 사례 2건을 비교하고 본인의 관점을 A4 3매 내외로 작성합니다.',
      dueDate: in2DaysStr,
      dueTime: '23:59',
      priority: '보통',
      status: '진행 중',
      reminders: { presets: ['1d', '3h'], customEnabled: false },
      createdAt: createdIso,
      updatedAt: createdIso,
      isSample: true,
    },
    {
      id: 'seed-4',
      subject: '소프트웨어공학',
      title: '팀 프로젝트 유스케이스 명세서 초안',
      description:
        '액터별 유스케이스 다이어그램 및 예외 흐름 명세를 팀 노션과 과제함에 함께 업로드합니다.',
      dueDate: yesterdayStr,
      dueTime: '17:00',
      priority: '높음',
      status: '진행 중',
      reminders: { presets: ['1d'], customEnabled: false },
      createdAt: createdIso,
      updatedAt: createdIso,
      isSample: true,
    },
    {
      id: 'seed-5',
      subject: '데이터사이언스입문',
      title: '서울시 공공자전거 수요 EDA 노트북',
      description:
        '날씨·시간대별 대여량 상관관계를 시각화하고 결측치 처리 근거를 Markdown 셀로 서술합니다.',
      dueDate: in3DaysStr,
      dueTime: '22:00',
      priority: '보통',
      status: '시작 전',
      reminders: { presets: ['3d', '1d'], customEnabled: false },
      createdAt: createdIso,
      updatedAt: createdIso,
      isSample: true,
    },
    {
      id: 'seed-6',
      subject: '선형대수학',
      title: '고윳값과 대각화 연습문제 7장 풀이',
      description:
        '교재 7.1~7.3 홀수 번 문항 손글씨 풀이 스캔본을 단일 PDF로 병합해 제출합니다.',
      dueDate: in5DaysStr,
      dueTime: '15:00',
      priority: '낮음',
      status: '시작 전',
      reminders: { presets: ['1d'], customEnabled: false },
      createdAt: createdIso,
      updatedAt: createdIso,
      isSample: true,
    },
    {
      id: 'seed-7',
      subject: '컴퓨터네트워크',
      title: 'Wireshark TCP 3-Way Handshake 패킷 분석',
      description:
        '로컬 HTTP 요청 캡처 후 SYN, SYN-ACK, ACK 시퀀스 번호 변화를 캡처해 정리 완료.',
      dueDate: yesterdayStr,
      dueTime: '23:59',
      priority: '보통',
      status: '완료',
      reminders: { presets: ['1d', '3h'], customEnabled: false },
      createdAt: createdIso,
      updatedAt: createdIso,
      completedAt: createdIso,
      isSample: true,
    },
    {
      id: 'seed-8',
      subject: '대학글쓰기',
      title: '인문 고전 독서 비평문 최종본',
      description:
        '피드백 반영 및 각주 양식 통일 후 최종 제출 완료.',
      dueDate: twoDaysAgoStr,
      dueTime: '20:00',
      priority: '낮음',
      status: '완료',
      reminders: { presets: ['1d'], customEnabled: false },
      createdAt: createdIso,
      updatedAt: createdIso,
      completedAt: createdIso,
      isSample: true,
    },
  ];
}

export function createSeedNotifications(assignments: Assignment[]): NotificationLog[] {
  const first = assignments[0];
  if (!first) return [];
  const oneHourAgo = new Date(Date.now() - 45 * 60 * 1000).toISOString();
  return [
    {
      id: 'notif-seed-1',
      assignmentId: first.id,
      assignmentTitle: first.title,
      subject: first.subject,
      reminderKey: `${first.id}__seed_preview`,
      reminderLabel: '마감 하루 전 안내',
      dueDateTimeLabel: `${first.dueDate} ${first.dueTime}`,
      triggeredAt: oneHourAgo,
      read: false,
    },
  ];
}

export function loadAssignments(): Assignment[] {
  try {
    const raw = localStorage.getItem(KEYS.ASSIGNMENTS);
    if (!raw) {
      const seeded = createSeedAssignments();
      saveAssignments(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
    return createSeedAssignments();
  } catch {
    return createSeedAssignments();
  }
}

export function saveAssignments(assignments: Assignment[]): void {
  try {
    localStorage.setItem(KEYS.ASSIGNMENTS, JSON.stringify(assignments));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadNotifications(assignments: Assignment[]): NotificationLog[] {
  try {
    const raw = localStorage.getItem(KEYS.NOTIFICATIONS);
    if (!raw) {
      const seeded = createSeedNotifications(assignments);
      saveNotifications(seeded);
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotifications(logs: NotificationLog[]): void {
  try {
    localStorage.setItem(KEYS.NOTIFICATIONS, JSON.stringify(logs));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadNotifiedKeys(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.NOTIFIED_KEYS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotifiedKeys(keys: string[]): void {
  try {
    localStorage.setItem(KEYS.NOTIFIED_KEYS, JSON.stringify(keys));
  } catch {
    // Ignore
  }
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.themeId === 'lavender-star') {
      parsed.themeId = 'lavender-cat';
    }
    if (parsed && parsed.lastPatternThemeId === 'lavender-star') {
      parsed.lastPatternThemeId = 'lavender-cat';
    }
    const merged: UserSettings = { ...DEFAULT_SETTINGS, ...parsed };
    const validTheme = ALL_THEMES.some((t) => t.id === merged.themeId);
    if (!validTheme) merged.themeId = DEFAULT_THEME_ID;
    if (!isSolidThemeId(merged.lastSolidThemeId)) {
      merged.lastSolidThemeId = isSolidThemeId(merged.themeId)
        ? merged.themeId
        : DEFAULT_THEME_ID;
    }
    if (!isPatternThemeId(merged.lastPatternThemeId)) {
      merged.lastPatternThemeId = isPatternThemeId(merged.themeId)
        ? merged.themeId
        : DEFAULT_PATTERN_THEME_ID;
    }
    if (merged.colorMode !== 'light' && merged.colorMode !== 'dark') {
      merged.colorMode = DEFAULT_COLOR_MODE;
    }
    const validPresetCodes = new Set<ReminderPresetCode>(
      REMINDER_PRESET_OPTIONS.map((o) => o.code)
    );
    if (Array.isArray(merged.defaultPresets)) {
      merged.defaultPresets = Array.from(
        new Set(
          merged.defaultPresets.filter((p): p is ReminderPresetCode =>
            validPresetCodes.has(p as ReminderPresetCode)
          )
        )
      );
    } else {
      merged.defaultPresets = DEFAULT_SETTINGS.defaultPresets;
    }

    // Migrate legacy settings saved before onboarding profile fields existed
    if (typeof parsed?.profileCompleted === 'boolean') {
      merged.profileCompleted = parsed.profileCompleted;
    } else {
      merged.profileCompleted = Boolean(
        typeof parsed?.nickname === 'string' && parsed.nickname.trim().length > 0
      );
    }
    if (!merged.department && typeof parsed?.major === 'string' && parsed.major.trim()) {
      merged.department = parsed.major.trim();
    }
    merged.nickname = typeof merged.nickname === 'string' ? merged.nickname : '';
    merged.school = typeof merged.school === 'string' ? merged.school : '';
    merged.department = typeof merged.department === 'string' ? merged.department : '';
    merged.grade = typeof merged.grade === 'string' ? merged.grade : '';

    return merged;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}
