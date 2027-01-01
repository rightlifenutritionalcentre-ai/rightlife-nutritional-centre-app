import React, {useState} from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  CalendarDays,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Scale,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import {useApp} from './AppContext';
import {BrandMark} from './BrandMark';
import {PWAInstallButton} from './PWAInstallButton';
import {OfflineIndicator} from './OfflineIndicator';
import {navLabels, t} from '../i18n';
import type {NavSection} from '../types';
import {buildWhatsAppUrl} from '../utils/bmi';

interface NavItem {
  id: NavSection;
  icon: React.FC<{className?: string}>;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {id: 'dashboard', icon: LayoutDashboard},
  {id: 'bmi', icon: Scale},
  {id: 'daily', icon: Activity},
  {id: 'nutrition', icon: BookOpen},
  {id: 'clients', icon: Users, adminOnly: true},
  {id: 'appointments', icon: CalendarDays},
  {id: 'reports', icon: BarChart3},
  {id: 'profile', icon: UserCircle},
];

export const LayoutShell: React.FC<{children: React.ReactNode}> = ({children}) => {
  const {db, currentUser, lang, setLang, activeSection, setActiveSection, logout, toast} = useApp();
  const [moreOpen, setMoreOpen] = useState(false);

  if (!currentUser || !db) return null;

  const isAdmin = currentUser.role === 'admin';
  const visibleNav = NAV_ITEMS.filter((item) => !item.adminOnly || isAdmin);
  const mobilePrimary: NavItem[] = isAdmin
    ? [
        {id: 'dashboard', icon: LayoutDashboard},
        {id: 'clients', icon: Users, adminOnly: true},
        {id: 'bmi', icon: Scale},
        {id: 'appointments', icon: CalendarDays},
      ]
    : [
        {id: 'dashboard', icon: LayoutDashboard},
        {id: 'bmi', icon: Scale},
        {id: 'daily', icon: Activity},
        {id: 'appointments', icon: CalendarDays},
      ];

  const whatsappUrl = buildWhatsAppUrl(
    db.settings.whatsappNumber,
    `${db.settings.whatsappMessage} (${currentUser.name})`
  );

  const handleNav = (id: NavSection) => {
    setActiveSection(id);
    setMoreOpen(false);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  return (
    <div className="min-h-screen bg-[#F6F8F6] flex flex-col lg:flex-row">
      {/* Desktop Deep Forest Green Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[258px] lg:shrink-0 bg-[#0E3B2E] text-white sticky top-0 h-screen print:hidden">
        <div className="px-6 py-6 border-b border-white/10">
          <BrandMark variant="light" />
        </div>

        <nav className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] cursor-pointer ${
                  active
                    ? 'bg-[#C6A15B] text-[#09261E] font-semibold'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="w-[18px] h-[18px] shrink-0" />
                <span className="truncate">{navLabels[item.id][lang]}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-white/10 space-y-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#C6A15B]/50 bg-[#165241] px-3.5 py-2.5 text-xs font-medium text-white hover:bg-[#1D6752] transition-colors min-h-[42px]"
          >
            <MessageCircle className="w-4 h-4 text-[#C6A15B] shrink-0" />
            <span className="whitespace-nowrap">{t(lang, 'WhatsApp સંપર્ક', 'WhatsApp Support')}</span>
          </a>

          <div className="flex items-center justify-between gap-2 pt-2">
            <div className="min-w-0">
              <p className="text-xs font-medium text-white truncate">{currentUser.name}</p>
              <p className="text-[11px] text-[#E5C98E] truncate">
                {isAdmin ? t(lang, 'એડમિન', 'Administrator') : t(lang, 'ક્લાયન્ટ', 'Wellness Client')}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title={t(lang, 'લોગઆઉટ', 'Logout')}
              className="p-2 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Compact Sticky Top Bar (≤56px on mobile) */}
        <header className="sticky top-0 z-30 h-14 lg:h-16 bg-white/95 backdrop-blur-md border-b border-[#E0E7E3] px-4 lg:px-8 flex items-center justify-between gap-4 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <div className="lg:hidden">
              <BrandMark variant="dark" compact />
            </div>
            <h2 className="text-base lg:text-lg font-semibold text-[#0E3B2E] truncate">
              {navLabels[activeSection][lang]}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === 'gu' ? 'en' : 'gu')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0E7E3] bg-[#F6F8F6] px-2.5 sm:px-3 py-2 text-xs font-medium text-[#0E3B2E] hover:bg-[#EBF1EE] transition-colors min-h-[40px] whitespace-nowrap cursor-pointer"
              aria-label="Toggle language"
            >
              <Globe className="w-3.5 h-3.5 text-[#8F6E2E]" />
              <span>{lang === 'gu' ? 'EN' : 'ગુજ'}</span>
            </button>
            <PWAInstallButton variant="header" />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0E3B2E] px-2.5 sm:px-3.5 py-2 text-xs font-medium text-white hover:bg-[#165241] transition-colors min-h-[40px] whitespace-nowrap"
              title="WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#C6A15B]" />
              <span className="hidden sm:inline">{t(lang, 'WhatsApp', 'WhatsApp')}</span>
            </a>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar (Thumb Zone) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E0E7E3] grid grid-cols-5 items-center h-16 pb-safe print:hidden">
        {mobilePrimary.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNav(item.id)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors cursor-pointer ${
                active ? 'text-[#0E3B2E] font-semibold' : 'text-[#4C6158]'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'text-[#8F6E2E]' : ''}`} />
              <span className="text-[10px] mt-1 truncate max-w-[70px]">
                {navLabels[item.id][lang].split(' ')[0]}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors cursor-pointer ${
            moreOpen ? 'text-[#0E3B2E]' : 'text-[#4C6158]'
          }`}
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] mt-1">{t(lang, 'વધુ', 'More')}</span>
        </button>
      </nav>

      {/* Mobile More Bottom Sheet */}
      {moreOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#09261E]/55 backdrop-blur-sm flex items-end">
          <div className="w-full rounded-t-3xl bg-white p-5 pb-safe max-h-[85vh] overflow-y-auto">
            <div className="w-10 h-1 rounded-full bg-[#E0E7E3] mx-auto mb-4" />
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-semibold text-[#0E3B2E]">{currentUser.name}</p>
                <p className="text-xs text-[#4C6158]">
                  {isAdmin ? t(lang, 'એડમિન એક્સેસ', 'Admin Access') : t(lang, 'ક્લાયન્ટ એક્સેસ', 'Client Access')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-2 rounded-lg text-[#4C6158] hover:bg-[#F6F8F6] min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium min-h-[48px] ${
                      active ? 'bg-[#0E3B2E] text-white' : 'text-[#11241D] hover:bg-[#F6F8F6]'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{navLabels[item.id][lang]}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-[#E0E7E3] flex flex-col gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0E3B2E] py-3 text-sm font-medium text-white min-h-[46px]"
              >
                <MessageCircle className="w-4 h-4 text-[#C6A15B]" />
                {t(lang, 'WhatsApp સંપર્ક કરો', 'Contact on WhatsApp')}
              </a>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  logout();
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#EBC4BE] bg-[#FDF2F0] py-3 text-sm font-medium text-[#9F2D20] min-h-[46px]"
              >
                <LogOut className="w-4 h-4" />
                {t(lang, 'લોગઆઉટ', 'Logout')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 lg:bottom-6 right-4 z-50 rounded-xl px-4 py-3 text-sm font-medium shadow-lg border transition-opacity max-w-sm ${
            toast.type === 'error'
              ? 'bg-[#FDF2F0] border-[#EBC4BE] text-[#9F2D20]'
              : 'bg-[#0E3B2E] border-[#C6A15B]/40 text-white'
          }`}
        >
          {toast.text}
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
};
