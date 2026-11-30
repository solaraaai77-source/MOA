import React, { useEffect, useMemo, useState } from 'react';
import { Bell, X } from 'lucide-react';
import {
  Assignment,
  AssignmentStatus,
  Priority,
  ReminderConfig,
  ReminderPresetCode,
} from '../../types/assignment';
import { useAppContext } from '../../context/AppContext';
import { REMINDER_PRESET_OPTIONS, toDateInputString } from '../../utils/dateUtils';

interface AssignmentModalProps {
  open: boolean;
  editingAssignment: Assignment | null;
  defaultDate?: string;
  onClose: () => void;
}

const PRIORITIES: Priority[] = ['높음', '보통', '낮음'];
const STATUSES: AssignmentStatus[] = ['시작 전', '진행 중', '완료'];
const DEFAULT_SUBJECT_SUGGESTIONS = [
  '데이터베이스 설계',
  '운영체제',
  '소프트웨어공학',
  '현대사회와 윤리',
  '선형대수학',
  '컴퓨터네트워크',
];

export const AssignmentModal: React.FC<AssignmentModalProps> = ({
  open,
  editingAssignment,
  defaultDate,
  onClose,
}) => {
  const { assignments, settings, addAssignment, updateAssignment } = useAppContext();

  const [subject, setSubject] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('23:59');
  const [priority, setPriority] = useState<Priority>('보통');
  const [status, setStatus] = useState<AssignmentStatus>('시작 전');
  const [presets, setPresets] = useState<ReminderPresetCode[]>(['1d', '3h']);
  const [customEnabled, setCustomEnabled] = useState(false);
  const [customValue, setCustomValue] = useState(2);
  const [customUnit, setCustomUnit] = useState<'minutes' | 'hours'>('hours');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const subjectSuggestions = useMemo(() => {
    const set = new Set<string>(assignments.map((a) => a.subject).filter(Boolean));
    for (const s of DEFAULT_SUBJECT_SUGGESTIONS) {
      if (set.size < 6) set.add(s);
    }
    return Array.from(set).slice(0, 6);
  }, [assignments]);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingAssignment) {
      setSubject(editingAssignment.subject);
      setTitle(editingAssignment.title);
      setDescription(editingAssignment.description);
      setDueDate(editingAssignment.dueDate);
      setDueTime(editingAssignment.dueTime);
      setPriority(editingAssignment.priority);
      setStatus(editingAssignment.status);
      setPresets(editingAssignment.reminders.presets);
      setCustomEnabled(editingAssignment.reminders.customEnabled);
      const mins = editingAssignment.reminders.customMinutesBefore ?? 120;
      if (mins >= 60 && mins % 60 === 0) {
        setCustomUnit('hours');
        setCustomValue(mins / 60);
      } else {
        setCustomUnit('minutes');
        setCustomValue(mins);
      }
    } else {
      setSubject('');
      setTitle('');
      setDescription('');
      setDueDate(defaultDate || toDateInputString(new Date()));
      setDueTime('23:59');
      setPriority('보통');
      setStatus('시작 전');
      setPresets(settings.defaultPresets);
      setCustomEnabled(false);
      setCustomValue(2);
      setCustomUnit('hours');
    }
  }, [open, editingAssignment, defaultDate, settings.defaultPresets]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const togglePreset = (code: ReminderPresetCode) => {
    setPresets((prev) => {
      const rawNext = prev.includes(code)
        ? prev.filter((p) => p !== code)
        : [...prev, code];
      return REMINDER_PRESET_OPTIONS.map((o) => o.code).filter((c) =>
        rawNext.includes(c)
      );
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!subject.trim()) nextErrors.subject = '과목명을 입력해 주세요.';
    if (!title.trim()) nextErrors.title = '과제명을 입력해 주세요.';
    if (!dueDate) nextErrors.dueDate = '제출 날짜를 선택해 주세요.';
    if (!dueTime) nextErrors.dueTime = '제출 시간을 선택해 주세요.';
    if (customEnabled && (!Number.isFinite(customValue) || customValue <= 0)) {
      nextErrors.custom = '사용자 지정 알림 시간은 1 이상이어야 합니다.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const customMinutesBefore = customEnabled
      ? customUnit === 'hours'
        ? Math.round(customValue * 60)
        : Math.round(customValue)
      : undefined;

    const reminders: ReminderConfig = {
      presets,
      customEnabled,
      customMinutesBefore,
    };

    if (editingAssignment) {
      updateAssignment(editingAssignment.id, {
        subject: subject.trim(),
        title: title.trim(),
        description: description.trim(),
        dueDate,
        dueTime,
        priority,
        status,
        reminders,
      });
    } else {
      addAssignment({
        subject: subject.trim(),
        title: title.trim(),
        description: description.trim(),
        dueDate,
        dueTime,
        priority,
        status,
        reminders,
      });
    }

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="assignment-modal-title"
    >
      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] shadow-xl">
        <div className="sticky top-0 z-10 bg-[var(--theme-surface)] px-6 py-4 border-b border-[var(--theme-border)] flex items-center justify-between">
          <h2
            id="assignment-modal-title"
            className="text-lg font-bold text-[var(--theme-text)]"
          >
            {editingAssignment ? '과제 수정' : '새 과제 등록'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-surface-muted)] transition-colors cursor-pointer"
            aria-label="창 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Subject */}
          <div>
            <label
              htmlFor="asg-subject"
              className="block text-sm font-semibold text-[var(--theme-text)] mb-1.5"
            >
              과목명 <span className="text-red-500">*</span>
            </label>
            <input
              id="asg-subject"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (errors.subject) setErrors((p) => ({ ...p, subject: '' }));
              }}
              placeholder="예: 운영체제"
              className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)] transition-colors"
            />
            {errors.subject && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.subject}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {subjectSuggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSubject(s);
                    if (errors.subject) setErrors((p) => ({ ...p, subject: '' }));
                  }}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                    subject === s
                      ? 'bg-[var(--theme-soft)] border-[var(--theme-primary)] text-[var(--theme-soft-text)] font-semibold'
                      : 'bg-[var(--theme-surface)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:bg-[var(--theme-surface-muted)]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="asg-title"
              className="block text-sm font-semibold text-[var(--theme-text)] mb-1.5"
            >
              과제명 <span className="text-red-500">*</span>
            </label>
            <input
              id="asg-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((p) => ({ ...p, title: '' }));
              }}
              placeholder="예: 프로세스 동기화 구현 리포트"
              className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)] transition-colors"
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.title}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="asg-desc"
              className="block text-sm font-semibold text-[var(--theme-text)] mb-1.5"
            >
              과제 설명 <span className="font-normal text-[var(--theme-text-muted)]">(선택)</span>
            </label>
            <textarea
              id="asg-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="제출 형식, 참고 자료, 주의 사항 등을 간단히 기록하세요."
              className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)] transition-colors resize-none"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="asg-date"
                className="block text-sm font-semibold text-[var(--theme-text)] mb-1.5"
              >
                제출 날짜 <span className="text-red-500">*</span>
              </label>
              <input
                id="asg-date"
                type="date"
                value={dueDate}
                onChange={(e) => {
                  setDueDate(e.target.value);
                  if (errors.dueDate) setErrors((p) => ({ ...p, dueDate: '' }));
                }}
                className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)]"
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.dueDate}</p>
              )}
            </div>
            <div>
              <label
                htmlFor="asg-time"
                className="block text-sm font-semibold text-[var(--theme-text)] mb-1.5"
              >
                제출 시간 <span className="text-red-500">*</span>
              </label>
              <input
                id="asg-time"
                type="time"
                value={dueTime}
                onChange={(e) => {
                  setDueTime(e.target.value);
                  if (errors.dueTime) setErrors((p) => ({ ...p, dueTime: '' }));
                }}
                className="w-full rounded-xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)]"
              />
              {errors.dueTime && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">{errors.dueTime}</p>
              )}
            </div>
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm font-semibold text-[var(--theme-text)] mb-1.5">
                중요도
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)]">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      priority === p
                        ? 'bg-[var(--theme-surface)] text-[var(--theme-primary-text)] shadow-sm'
                        : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-[var(--theme-text)] mb-1.5">
                진행 상태
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)]">
                {STATUSES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setStatus(s)}
                    className={`py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      status === s
                        ? 'bg-[var(--theme-surface)] text-[var(--theme-primary-text)] shadow-sm'
                        : 'text-[var(--theme-text-muted)] hover:text-[var(--theme-text)]'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Reminders */}
          <div className="rounded-xl bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-[var(--theme-primary-text)]" />
              <span className="text-sm font-semibold text-[var(--theme-text)]">
                마감 알림 설정
              </span>
            </div>

            <div className="flex flex-wrap gap-2 w-full min-w-0">
              {REMINDER_PRESET_OPTIONS.map((opt) => {
                const active = presets.includes(opt.code);
                return (
                  <button
                    key={opt.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => togglePreset(opt.code)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap max-w-full cursor-pointer ${
                      active
                        ? 'bg-[var(--theme-primary)] border-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                        : 'bg-[var(--theme-surface)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-primary)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCustomEnabled((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                  customEnabled
                    ? 'bg-[var(--theme-primary)] border-[var(--theme-primary)] text-[var(--theme-on-primary)]'
                    : 'bg-[var(--theme-surface)] border-[var(--theme-border)] text-[var(--theme-text-muted)] hover:border-[var(--theme-primary)]'
                }`}
              >
                사용자 지정 시간
              </button>
            </div>

            {customEnabled && (
              <div className="mt-3 pt-3 border-t border-[var(--theme-border)] flex flex-wrap items-center gap-2">
                <span className="text-xs text-[var(--theme-text-muted)]">마감</span>
                <input
                  type="number"
                  min={1}
                  max={720}
                  value={customValue}
                  onChange={(e) => {
                    setCustomValue(Number(e.target.value));
                    if (errors.custom) setErrors((p) => ({ ...p, custom: '' }));
                  }}
                  className="w-20 rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-1.5 text-xs text-[var(--theme-text)] tabular-nums focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]"
                />
                <select
                  value={customUnit}
                  onChange={(e) =>
                    setCustomUnit(e.target.value as 'minutes' | 'hours')
                  }
                  className="rounded-lg border border-[var(--theme-border)] bg-[var(--theme-surface)] px-2.5 py-1.5 text-xs text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)]"
                >
                  <option value="hours">시간 전</option>
                  <option value="minutes">분 전</option>
                </select>
                <span className="text-xs text-[var(--theme-text-muted)]">알림 받기</span>
              </div>
            )}
            {errors.custom && (
              <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{errors.custom}</p>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-[var(--theme-text)] bg-[var(--theme-surface-muted)] border border-[var(--theme-border)] rounded-xl hover:bg-[var(--theme-soft)] transition-colors whitespace-nowrap cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-semibold text-[var(--theme-on-primary)] bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] rounded-xl shadow-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              {editingAssignment ? '수정 저장' : '과제 등록'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
