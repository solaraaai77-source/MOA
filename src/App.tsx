import React from 'react';
import { AppProvider, useAppContext } from './context/AppContext';
import { LandingPage } from './components/landing/LandingPage';
import { AppShell } from './components/dashboard/AppShell';
import { ToastContainer } from './components/common/ToastContainer';

const AppRouter: React.FC = () => {
  const { settings } = useAppContext();
  const hasProfile =
    settings.profileCompleted && settings.nickname.trim().length > 0;

  return (
    <>
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-0 theme-pattern-layer"
      />
      {hasProfile ? <AppShell /> : <LandingPage />}
      {hasProfile && <ToastContainer />}
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
