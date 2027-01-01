import React from 'react';
import {AppProvider, useApp} from './components/AppContext';
import {AuthScreen} from './components/AuthScreen';
import {LayoutShell} from './components/LayoutShell';
import {DashboardView} from './components/DashboardView';
import {BMICalculatorView} from './components/BMICalculatorView';
import {DailyHealthView} from './components/DailyHealthView';
import {NutritionView} from './components/NutritionView';
import {ClientsView} from './components/ClientsView';
import {AppointmentsView} from './components/AppointmentsView';
import {ReportsView} from './components/ReportsView';
import {ProfileSettingsView} from './components/ProfileSettingsView';

const AppRouter: React.FC = () => {
  const {isReady, currentUser, activeSection} = useApp();

  if (!isReady) {
    return (
      <div className="min-h-screen bg-[#0E3B2E] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl border border-[#C6A15B]/60 mx-auto flex items-center justify-center font-[var(--font-display)] text-lg font-semibold text-[#C6A15B]">
            RR
          </div>
          <p className="text-sm text-white/85">RR Wellness Team...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <AuthScreen />;
  }

  return (
    <LayoutShell>
      {activeSection === 'dashboard' && <DashboardView />}
      {activeSection === 'bmi' && <BMICalculatorView />}
      {activeSection === 'daily' && <DailyHealthView />}
      {activeSection === 'nutrition' && <NutritionView />}
      {activeSection === 'clients' && <ClientsView />}
      {activeSection === 'appointments' && <AppointmentsView />}
      {activeSection === 'reports' && <ReportsView />}
      {activeSection === 'profile' && <ProfileSettingsView />}
    </LayoutShell>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}
