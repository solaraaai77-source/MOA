import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  CheckCheck,
  Clock,
  Info,
  Trash2,
} from 'lucide-react';
import { useAppContext } from '../../context/AppContext';
import {
  buildScheduledReminders,
  formatDateTimeKorean,
  formatDueShort,
} from '../../utils/dateUtils';

export const NotificationCenterView: React.FC = () => {
  const {
    assignments,
    notifications,
    settings,
    browserPermission,
    markNotificationRead,
    markAllNotificationsRead,
    clearNotificationHistory,
    requestBrowserNotificationPermission,
    sendTestNotification,
  } = useAppContext();

  const [tab, setTab] = useState<'scheduled' | 'history'>('scheduled');

  const scheduled = useMemo(
    () => buildScheduledReminders(assignments, new Date()),
    [assignments]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--theme-text)]">
            알림 센터
          </h1>
          <p className="mt-1 text-sm text-[var(--theme-text-muted)]">
            예정된 마감 알림 일정과 이미 발송된 알림 내역을 확인하세요.
          </p>
        </div>

        <button
          type="button"
          onClick={sendTestNotification}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:border-[var(--theme-primary)] hover:bg-[var(--theme-soft)] text-sm font-semibold text-[var(--theme-text)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BellRing className="w-4 h-4 text-[var(--theme-primary-text)]" />
          <span>알림 테스트 보내기</span>
        </button>
      </div>

      {/* Browser Permission & Honest Foreground Scope Notice */}
      <div className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] p-5 space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--theme-soft)] text-[var(--theme-primary-text)] flex items-center justify-center shrink-0">
              {browserPermission === 'granted' && settings.browserNotificationsEnabled ? (
                <Bell className="w-5 h-5" />
              ) : (
                <BellOff className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-sm font-bold text-[var(--theme-text)]">
                브라우저 시스템 알림{' '}
                <span className="font-semibold text-[var(--theme-primary-text)]">
                  {browserPermission === 'granted'
                    ? settings.browserNotificationsEnabled
                      ? '· 허용됨'
                      : '· 일시 중지됨'
                    : browserPermission === 'denied'
                      ? '· 차단됨'
                      : browserPermission === 'unsupported'
                        ? '· 미지원 환경'
                        : '· 권한 미설정'}
                </span>
              </h2>
              <p className="mt-1 text-xs text-[var(--theme-text-muted)] leading-relaxed">
                브라우저 알림을 허용하면 MOA 탭이 열려 있는 동안 마감 시점에 맞춰 시스템 알림을 함께 받을 수 있습니다. 완료한 과제는 알림 대상에서 자동 제외되며, 동일한 알림은 중복 표시되지 않습니다.
              </p>
            </div>
          </div>

          {browserPermission === 'default' && (
            <button
              type="button"
              onClick={requestBrowserNotificationPermission}
              className="px-4 py-2 rounded-xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              브라우저 알림 허용하기
            </button>
          )}
        </div>

        <div className="rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] px-3.5 py-2.5 flex items-start gap-2">
          <Info className="w-4 h-4 text-[var(--theme-primary-text)] shrink-0 mt-0.5" />
          <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed">
            안내: 현재 알림은 앱이 브라우저에 열려 있는 동안 동작합니다. 브라우저를 완전히 종료한 상태에서도 도착하는 백그라운드 웹 푸시 기능은 추후 확장 기능으로 제공될 예정입니다.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)] max-w-full">
          <button
            type="button"
            onClick={() => setTab('scheduled')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              tab === 'scheduled'
                ? 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)]'
                : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
            }`}
          >
            예정된 알림 ({scheduled.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer tabular-nums ${
              tab === 'history'
                ? 'bg-[var(--theme-soft)] text-[var(--theme-soft-text)]'
                : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
            }`}
          >
            알림 내역 ({notifications.length}
            {unreadCount > 0 ? ` · 읽지 않음 ${unreadCount}` : ''})
          </button>
        </div>

        {tab === 'history' && notifications.length > 0 && (
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:bg-[var(--theme-surface-muted)] text-xs font-medium text-[var(--theme-text)] cursor-pointer transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5 text-[var(--theme-primary-text)]" />
                <span>모두 읽음 처리</span>
              </button>
            )}
            <button
              type="button"
              onClick={clearNotificationHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--theme-surface)] border border-[var(--theme-border)] hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 text-xs font-medium text-[var(--theme-text-muted)] cursor-pointer transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>내역 비우기</span>
            </button>
          </div>
        )}
      </div>

      {/* Tab Content */}
      {tab === 'scheduled' ? (
        <section className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] overflow-hidden">
          {scheduled.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <Clock className="w-8 h-8 text-[var(--theme-text-muted)]/60 mx-auto mb-3" />
              <p className="text-sm font-bold text-[var(--theme-text)]">
                예정된 마감 알림이 없습니다
              </p>
              <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
                미완료 과제에 알림 시점을 설정하면 이곳에 시간순으로 표시됩니다.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--theme-divider)]">
              {scheduled.map((item) => (
                <div
                  key={item.key}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[var(--theme-primary-text)]">
                        {item.assignment.subject}
                      </span>
                      <span aria-hidden="true" className="text-[var(--theme-text-muted)]/50">
                        ·
                      </span>
                      <span className="font-medium text-[var(--theme-text)]">
                        {item.label}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-bold text-[var(--theme-text)] truncate">
                      {item.assignment.title}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--theme-text-muted)] tabular-nums">
                      과제 마감: {formatDueShort(item.assignment.dueDate, item.assignment.dueTime)}
                    </p>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-xs font-semibold text-[var(--theme-text)] tabular-nums">
                      {formatDateTimeKorean(item.triggerAt.toISOString())}
                    </p>
                    <p className="text-[11px] text-[var(--theme-text-muted)] mt-0.5">
                      {item.isPastDue ? '알림 시점 도달됨' : '알림 예정'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] overflow-hidden">
          {notifications.length === 0 ? (
            <div className="py-14 px-6 text-center">
              <Bell className="w-8 h-8 text-[var(--theme-text-muted)]/60 mx-auto mb-3" />
              <p className="text-sm font-bold text-[var(--theme-text)]">
                도착한 알림 내역이 없습니다
              </p>
              <p className="mt-1 text-xs text-[var(--theme-text-muted)]">
                설정된 마감 알림 시점이 되면 알림 내역이 자동으로 기록됩니다.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--theme-divider)]">
              {notifications.map((log) => (
                <div
                  key={log.id}
                  onClick={() => !log.read && markNotificationRead(log.id)}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                    log.read
                      ? 'bg-[var(--theme-surface)]'
                      : 'bg-[var(--theme-soft)]/60 cursor-pointer'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[var(--theme-primary-text)]">
                        {log.subject}
                      </span>
                      <span aria-hidden="true" className="text-[var(--theme-text-muted)]/50">
                        ·
                      </span>
                      <span className="font-medium text-[var(--theme-text)]">
                        {log.reminderLabel}
                      </span>
                      {!log.read && (
                        <>
                          <span aria-hidden="true" className="text-[var(--theme-text-muted)]/50">
                            ·
                          </span>
                          <span className="font-semibold text-[var(--theme-primary-text)]">
                            새 알림
                          </span>
                        </>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-bold text-[var(--theme-text)]">
                      {log.assignmentTitle}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--theme-text-muted)] tabular-nums">
                      마감 일시: {log.dueDateTimeLabel}
                    </p>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <p className="text-xs text-[var(--theme-text-muted)] tabular-nums">
                      {formatDateTimeKorean(log.triggeredAt)}
                    </p>
                    {!log.read && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationRead(log.id);
                        }}
                        className="mt-1 text-xs font-semibold text-[var(--theme-primary-text)] hover:underline cursor-pointer"
                      >
                        읽음 표시
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
