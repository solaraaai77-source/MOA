import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, BookOpenCheck, Sparkles } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAppContext } from '../../context/AppContext';

const GRADE_OPTIONS = ['', '1학년', '2학년', '3학년', '4학년', '5학년 이상', '대학원'];

export const LandingPage: React.FC = () => {
  const { settings, completeUserProfile } = useAppContext();

  const [step, setStep] = useState<'welcome' | 'profile'>('welcome');
  const [nickname, setNickname] = useState(settings.nickname || '');
  const [school, setSchool] = useState(settings.school || '');
  const [department, setDepartment] = useState(settings.department || '');
  const [grade, setGrade] = useState(settings.grade || '');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedNickname = nickname.trim();
    if (!trimmedNickname) {
      setError('대시보드에서 사용할 닉네임을 입력해 주세요.');
      return;
    }
    completeUserProfile({
      nickname: trimmedNickname,
      school,
      department,
      grade,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative z-10 min-h-screen w-full text-[var(--theme-text)] flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md min-w-0">
        {step === 'welcome' ? (
          <motion.section
            key="welcome-step"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full min-w-0 rounded-3xl bg-[var(--theme-surface)]/95 backdrop-blur-md border border-[var(--theme-border)] shadow-[0_18px_45px_-20px_rgba(36,35,59,0.16)] p-7 sm:p-10 text-center space-y-6"
          >
            <div className="flex justify-center">
              <BrandLogo />
            </div>

            <div className="mx-auto w-14 h-14 rounded-2xl bg-[var(--theme-soft)] border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-primary-text)]">
              <BookOpenCheck className="w-7 h-7" />
            </div>

            <div className="space-y-2.5">
              <h1
                className="text-2xl sm:text-[26px] font-bold tracking-tight text-[var(--theme-text)] leading-snug"
                style={{ textWrap: 'balance' }}
              >
                흩어진 과제, 한곳에 모아.
              </h1>
              <p className="text-sm font-semibold text-[var(--theme-primary-text)]">
                나의 과제, 나의 일정, 나만의 공간.
              </p>
              <p className="text-xs sm:text-sm text-[var(--theme-text-muted)] leading-relaxed break-words">
                흩어진 과제와 일정을 한곳에 모아 관리하는 MOA(모아)를 시작해 보세요.
              </p>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setStep('profile')}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-sm sm:text-base font-bold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>시작하기</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="profile-step"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="w-full min-w-0 rounded-3xl bg-[var(--theme-surface)]/95 backdrop-blur-md border border-[var(--theme-border)] shadow-[0_18px_45px_-20px_rgba(36,35,59,0.16)] p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep('welcome');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] transition-colors whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                <span>이전</span>
              </button>
              <BrandLogo size="sm" />
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--theme-primary-text)]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>개인 프로필 설정</span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-[var(--theme-text)]">
                반가워요! MOA 프로필을 설정해 주세요
              </h1>
              <p className="text-xs text-[var(--theme-text-muted)] leading-relaxed break-words">
                나의 과제와 일정을 한곳에 모아 관리하기 전에 간단한 정보를 입력해 주세요. 브라우저에 저장되며 언제든 수정할 수 있어요.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="min-w-0">
                <label
                  htmlFor="onboarding-nickname"
                  className="block text-xs font-semibold text-[var(--theme-text)] mb-1.5"
                >
                  닉네임 <span className="text-red-500">*</span>
                </label>
                <input
                  id="onboarding-nickname"
                  type="text"
                  autoFocus
                  maxLength={24}
                  value={nickname}
                  onChange={(e) => {
                    setNickname(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="예: 서연"
                  className="w-full rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-4 py-2.5 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)] transition-colors"
                />
                {error && (
                  <p className="mt-1.5 text-xs text-red-600 dark:text-red-400">
                    {error}
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="onboarding-school"
                  className="block text-xs font-semibold text-[var(--theme-text)] mb-1.5"
                >
                  학교명{' '}
                  <span className="font-normal text-[var(--theme-text-muted)]">
                    (선택)
                  </span>
                </label>
                <input
                  id="onboarding-school"
                  type="text"
                  maxLength={40}
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder="예: 한국대학교"
                  className="w-full rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-4 py-2.5 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)] transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="min-w-0">
                  <label
                    htmlFor="onboarding-department"
                    className="block text-xs font-semibold text-[var(--theme-text)] mb-1.5"
                  >
                    학과명{' '}
                    <span className="font-normal text-[var(--theme-text-muted)]">
                      (선택)
                    </span>
                  </label>
                  <input
                    id="onboarding-department"
                    type="text"
                    maxLength={40}
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="예: 컴퓨터공학부"
                    className="w-full rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-4 py-2.5 text-sm text-[var(--theme-text)] placeholder:text-[var(--theme-text-muted)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)] transition-colors"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="onboarding-grade"
                    className="block text-xs font-semibold text-[var(--theme-text)] mb-1.5"
                  >
                    학년{' '}
                    <span className="font-normal text-[var(--theme-text-muted)]">
                      (선택)
                    </span>
                  </label>
                  <select
                    id="onboarding-grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full rounded-2xl border border-[var(--theme-border)] bg-[var(--theme-surface-muted)] px-3.5 py-2.5 text-sm text-[var(--theme-text)] focus:outline-none focus:ring-2 focus:ring-[var(--theme-primary)] focus:bg-[var(--theme-surface)] transition-colors cursor-pointer"
                  >
                    <option value="">선택 안 함</option>
                    {GRADE_OPTIONS.filter(Boolean).map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--theme-primary)] hover:bg-[var(--theme-primary-hover)] text-[var(--theme-on-primary)] text-sm sm:text-base font-bold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>시작하기</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </div>
    </div>
  );
};
