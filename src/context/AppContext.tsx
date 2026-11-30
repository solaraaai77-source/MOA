import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  Assignment,
  AssignmentStatus,
  ColorMode,
  NotificationLog,
  ThemeId,
  ToastItem,
  UserSettings,
} from '../types/assignment';
import {
  getReminderMinutesList,
  parseDueDateTime,
} from '../utils/dateUtils';
import {
  createSeedAssignments,
  createSeedNotifications,
  DEFAULT_SETTINGS,
  loadAssignments,
  loadNotifications,
  loadNotifiedKeys,
  loadSettings,
  saveAssignments,
  saveNotifications,
  saveNotifiedKeys,
  saveSettings,
} from '../utils/storage';
import {
  applyThemeToDocument,
  DEFAULT_COLOR_MODE,
  DEFAULT_THEME_ID,
  getThemeDefinition,
  isPatternThemeId,
  isSolidThemeId,
} from '../utils/themes';

interface AppContextValue {
  assignments: Assignment[];
  notifications: NotificationLog[];
  settings: UserSettings;
  toasts: ToastItem[];
  browserPermission: NotificationPermission | 'unsupported';
  addAssignment: (
    input: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>
  ) => Assignment;
  updateAssignment: (
    id: string,
    patch: Partial<Omit<Assignment, 'id' | 'createdAt'>>
  ) => void;
  deleteAssignment: (id: string) => void;
  toggleComplete: (id: string) => void;
  changeStatus: (id: string, status: AssignmentStatus) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotificationHistory: () => void;
  updateSettings: (patch: Partial<UserSettings>) => void;
  completeUserProfile: (profile: {
    nickname: string;
    school: string;
    department: string;
    grade: string;
  }) => void;
  resetUserProfile: () => void;
  setTheme: (themeId: ThemeId) => void;
  setColorMode: (colorMode: ColorMode) => void;
  resetTheme: () => void;
  requestBrowserNotificationPermission: () => Promise<void>;
  sendTestNotification: () => void;
  resetToSampleData: () => void;
  clearAllAssignments: () => void;
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [assignments, setAssignments] = useState<Assignment[]>(() => loadAssignments());
  const [notifications, setNotifications] = useState<NotificationLog[]>(() =>
    loadNotifications(loadAssignments())
  );
  const [notifiedKeys, setNotifiedKeys] = useState<string[]>(() => loadNotifiedKeys());
  const [settings, setSettings] = useState<UserSettings>(() => {
    const initial = loadSettings();
    applyThemeToDocument(initial.themeId, initial.colorMode);
    return initial;
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [browserPermission, setBrowserPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const notifiedKeysRef = useRef(notifiedKeys);
  notifiedKeysRef.current = notifiedKeys;

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const assignmentsRef = useRef(assignments);
  assignmentsRef.current = assignments;

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 5000);
    },
    [dismissToast]
  );

  // Sync changes to LocalStorage
  useEffect(() => {
    saveAssignments(assignments);
  }, [assignments]);

  useEffect(() => {
    saveNotifications(notifications);
  }, [notifications]);

  useEffect(() => {
    saveNotifiedKeys(notifiedKeys);
  }, [notifiedKeys]);

  useEffect(() => {
    saveSettings(settings);
    applyThemeToDocument(settings.themeId, settings.colorMode);
  }, [settings]);

  // Trigger browser system notification when allowed
  const fireSystemNotification = useCallback((title: string, body: string) => {
    if (
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted' &&
      settingsRef.current.browserNotificationsEnabled
    ) {
      try {
        new Notification(title, {
          body,
          tag: `gwajeon-${title}`,
        });
      } catch {
        // Fallback cleanly when Notification constructor is restricted in iframe
      }
    }
  }, []);

  // Foreground reminder polling loop (runs while app is open)
  const checkDueReminders = useCallback(() => {
    const now = new Date();
    const nowMs = now.getTime();
    const currentAssignments = assignmentsRef.current;
    const currentNotified = new Set(notifiedKeysRef.current);

    const newLogs: NotificationLog[] = [];
    const newlyNotifiedKeys: string[] = [];

    for (const assignment of currentAssignments) {
      // Completed assignments are strictly excluded from notifications
      if (assignment.status === '완료') continue;

      const dueDt = parseDueDateTime(assignment.dueDate, assignment.dueTime);
      const dueMs = dueDt.getTime();
      // Do not fire stale alerts for assignments that passed more than 24 hours ago
      if (nowMs - dueMs > 24 * 60 * 60 * 1000) continue;

      const rules = getReminderMinutesList(assignment.reminders);
      for (const rule of rules) {
        const triggerMs = dueMs - rule.minutesBefore * 60 * 1000;
        const uniqueKey = `${assignment.id}__${rule.code}__${assignment.dueDate}T${assignment.dueTime}`;
        const labelKey = `${assignment.id}__label_${rule.label}__${assignment.dueDate}T${assignment.dueTime}`;

        // Only trigger once when current time reaches triggerMs (and before 24h after due)
        if (
          nowMs >= triggerMs &&
          !currentNotified.has(uniqueKey) &&
          !currentNotified.has(labelKey)
        ) {
          currentNotified.add(uniqueKey);
          currentNotified.add(labelKey);
          newlyNotifiedKeys.push(uniqueKey, labelKey);

          const log: NotificationLog = {
            id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            assignmentId: assignment.id,
            assignmentTitle: assignment.title,
            subject: assignment.subject,
            reminderKey: uniqueKey,
            reminderLabel: rule.label,
            dueDateTimeLabel: `${assignment.dueDate} ${assignment.dueTime}`,
            triggeredAt: now.toISOString(),
            read: false,
          };
          newLogs.push(log);

          addToast({
            type: 'reminder',
            title: `${rule.label} · ${assignment.subject}`,
            message: `${assignment.title} 마감 예정 (${assignment.dueTime})`,
          });

          fireSystemNotification(
            `[MOA] ${rule.label} 알림`,
            `${assignment.subject} — ${assignment.title} (${assignment.dueDate} ${assignment.dueTime} 마감)`
          );
        }
      }
    }

    if (newlyNotifiedKeys.length > 0) {
      setNotifiedKeys((prev) => [...prev, ...newlyNotifiedKeys]);
      setNotifications((prev) => [...newLogs, ...prev]);
    }
  }, [addToast, fireSystemNotification]);

  useEffect(() => {
    const initialTimer = window.setTimeout(checkDueReminders, 1500);
    const interval = window.setInterval(checkDueReminders, 15000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(interval);
    };
  }, [checkDueReminders]);

  const addAssignment = useCallback(
    (input: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt' | 'completedAt'>) => {
      const nowIso = new Date().toISOString();
      const newItem: Assignment = {
        ...input,
        id: `asg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: nowIso,
        updatedAt: nowIso,
        completedAt: input.status === '완료' ? nowIso : undefined,
      };
      setAssignments((prev) => [newItem, ...prev]);
      addToast({
        type: 'success',
        title: '새 과제가 등록되었습니다',
        message: `${newItem.subject} · ${newItem.title}`,
      });
      return newItem;
    },
    [addToast]
  );

  const updateAssignment = useCallback(
    (id: string, patch: Partial<Omit<Assignment, 'id' | 'createdAt'>>) => {
      const nowIso = new Date().toISOString();
      setAssignments((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextStatus = patch.status ?? item.status;
          const completedAt =
            nextStatus === '완료'
              ? item.completedAt ?? nowIso
              : undefined;
          return {
            ...item,
            ...patch,
            updatedAt: nowIso,
            completedAt,
          };
        })
      );
      addToast({
        type: 'success',
        title: '과제 정보가 수정되었습니다',
        message: '변경 사항이 안전하게 저장되었습니다.',
      });
    },
    [addToast]
  );

  const deleteAssignment = useCallback(
    (id: string) => {
      const target = assignmentsRef.current.find((a) => a.id === id);
      setAssignments((prev) => prev.filter((item) => item.id !== id));
      addToast({
        type: 'info',
        title: '과제가 삭제되었습니다',
        message: target ? `${target.subject} · ${target.title}` : '항목이 제거되었습니다.',
      });
    },
    [addToast]
  );

  const toggleComplete = useCallback(
    (id: string) => {
      const nowIso = new Date().toISOString();
      let toggledToDone = false;
      let title = '';
      setAssignments((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          title = item.title;
          const nextDone = item.status !== '완료';
          toggledToDone = nextDone;
          return {
            ...item,
            status: nextDone ? '완료' : '진행 중',
            completedAt: nextDone ? nowIso : undefined,
            updatedAt: nowIso,
          };
        })
      );
      addToast({
        type: toggledToDone ? 'success' : 'info',
        title: toggledToDone ? '과제를 완료했습니다' : '진행 중으로 변경했습니다',
        message: title,
      });
    },
    [addToast]
  );

  const changeStatus = useCallback((id: string, status: AssignmentStatus) => {
    const nowIso = new Date().toISOString();
    setAssignments((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              completedAt: status === '완료' ? item.completedAt ?? nowIso : undefined,
              updatedAt: nowIso,
            }
          : item
      )
    );
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const clearNotificationHistory = useCallback(() => {
    setNotifications([]);
    addToast({
      type: 'info',
      title: '알림 내역을 비웠습니다',
      message: '모든 지나간 알림 기록이 삭제되었습니다.',
    });
  }, [addToast]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const completeUserProfile = useCallback(
    (profile: {
      nickname: string;
      school: string;
      department: string;
      grade: string;
    }) => {
      const nickname = profile.nickname.trim();
      const school = profile.school.trim();
      const department = profile.department.trim();
      const grade = profile.grade.trim();
      const major = [department, grade].filter(Boolean).join(' ');
      setSettings((prev) => ({
        ...prev,
        nickname,
        school,
        department,
        grade,
        major,
        profileCompleted: true,
      }));
    },
    []
  );

  const resetUserProfile = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      nickname: '',
      school: '',
      department: '',
      grade: '',
      major: '',
      profileCompleted: false,
    }));
    addToast({
      type: 'info',
      title: '사용자 정보를 초기화했습니다',
      message: '새 프로필 정보를 입력해 다시 시작할 수 있습니다. 과제와 테마는 유지됩니다.',
    });
  }, [addToast]);

  const setTheme = useCallback((themeId: ThemeId) => {
    setSettings((prev) => ({
      ...prev,
      themeId,
      lastSolidThemeId: isSolidThemeId(themeId) ? themeId : prev.lastSolidThemeId,
      lastPatternThemeId: isPatternThemeId(themeId) ? themeId : prev.lastPatternThemeId,
    }));
  }, []);

  const setColorMode = useCallback((colorMode: ColorMode) => {
    setSettings((prev) => ({ ...prev, colorMode }));
  }, []);

  const resetTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      themeId: DEFAULT_THEME_ID,
      lastSolidThemeId: DEFAULT_THEME_ID,
      colorMode: DEFAULT_COLOR_MODE,
    }));
    const def = getThemeDefinition(DEFAULT_THEME_ID);
    addToast({
      type: 'info',
      title: '기본 테마로 초기화했습니다',
      message: `${def.name} · 라이트 모드가 적용되었습니다.`,
    });
  }, [addToast]);

  const requestBrowserNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setBrowserPermission('unsupported');
      addToast({
        type: 'warning',
        title: '브라우저 알림 미지원',
        message: '현재 환경에서는 시스템 알림을 지원하지 않습니다. 앱 내 알림은 계속 제공됩니다.',
      });
      return;
    }

    try {
      const perm = await Notification.requestPermission();
      setBrowserPermission(perm);
      if (perm === 'granted') {
        setSettings((prev) => ({ ...prev, browserNotificationsEnabled: true }));
        addToast({
          type: 'success',
          title: '브라우저 알림이 허용되었습니다',
          message: '앱이 열려 있는 동안 마감 시점에 맞춰 시스템 알림을 보내드립니다.',
        });
      } else {
        setSettings((prev) => ({ ...prev, browserNotificationsEnabled: false }));
        addToast({
          type: 'warning',
          title: '브라우저 알림이 거부되었습니다',
          message: '브라우저 설정에서 권한을 허용하면 시스템 알림을 받을 수 있습니다.',
        });
      }
    } catch {
      addToast({
        type: 'warning',
        title: '알림 권한 요청을 완료할 수 없습니다',
        message: '앱 내 알림 센터에서는 정상적으로 알림이 기록됩니다.',
      });
    }
  }, [addToast]);

  const sendTestNotification = useCallback(() => {
    const now = new Date();
    const log: NotificationLog = {
      id: `notif-test-${Date.now()}`,
      assignmentId: 'test',
      assignmentTitle: '테스트 마감 알림 확인',
      subject: 'MOA 알림 테스트',
      reminderKey: `test_${Date.now()}`,
      reminderLabel: '테스트 알림',
      dueDateTimeLabel: `${now.getHours()}:${String(now.getMinutes()).padStart(2, '0')} 발송`,
      triggeredAt: now.toISOString(),
      read: false,
    };
    setNotifications((prev) => [log, ...prev]);
    addToast({
      type: 'reminder',
      title: 'MOA 마감 알림 테스트',
      message: '앱이 열려 있는 동안 이처럼 마감 알림이 표시됩니다.',
    });
    fireSystemNotification(
      '[MOA] 테스트 마감 알림',
      '브라우저 시스템 알림이 정상적으로 연결되었습니다.'
    );
  }, [addToast, fireSystemNotification]);

  const resetToSampleData = useCallback(() => {
    const seeded = createSeedAssignments();
    const seededNotifs = createSeedNotifications(seeded);
    setAssignments(seeded);
    setNotifications(seededNotifs);
    setNotifiedKeys([]);
    setSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      nickname: prev.nickname,
      school: prev.school,
      department: prev.department,
      grade: prev.grade,
      major: prev.major,
      profileCompleted: prev.profileCompleted,
      themeId: prev.themeId,
      lastSolidThemeId: prev.lastSolidThemeId,
      lastPatternThemeId: prev.lastPatternThemeId,
      colorMode: prev.colorMode,
    }));
    addToast({
      type: 'info',
      title: '예시 데이터로 초기화했습니다',
      message: '대학생 과제 샘플 데이터가 다시 불러와졌습니다.',
    });
  }, [addToast]);

  const clearAllAssignments = useCallback(() => {
    setAssignments([]);
    setNotifications([]);
    setNotifiedKeys([]);
    addToast({
      type: 'info',
      title: '모든 과제를 삭제했습니다',
      message: '새 과제를 등록해 나만의 학기를 시작해 보세요.',
    });
  }, [addToast]);

  return (
    <AppContext.Provider
      value={{
        assignments,
        notifications,
        settings,
        toasts,
        browserPermission,
        addAssignment,
        updateAssignment,
        deleteAssignment,
        toggleComplete,
        changeStatus,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotificationHistory,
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
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used inside AppProvider');
  return ctx;
}
