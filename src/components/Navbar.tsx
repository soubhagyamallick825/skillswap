import {
  CalendarCheck,
  ChevronDown,
  Coins,
  Compass,
  GraduationCap,
  Moon,
  RotateCcw,
  Sun,
  Trophy,
  Wallet,
} from 'lucide-react';
import type { Member } from '../types/skillswap';
import { ROLL_NUMBER } from '../utils/formatters';
import { SkillSwapLogo } from './SkillSwapLogo';
import { AnimeAvatar } from './AnimeAvatar';

export type NavTab = 'marketplace' | 'wallet' | 'sessions' | 'mentor' | 'leaderboard';

interface NavbarProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  members: Member[];
  activeMember: Member;
  activeBalance: number;
  onSwitchMember: (memberId: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenResetModal: () => void;
}

const NAV_ITEMS: { id: NavTab; label: string; mobileLabel: string; icon: typeof Compass }[] = [
  { id: 'marketplace', label: 'Marketplace', mobileLabel: 'Market', icon: Compass },
  { id: 'wallet', label: 'Credit Wallet', mobileLabel: 'Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', mobileLabel: 'Sessions', icon: CalendarCheck },
  { id: 'mentor', label: 'Mentor Desk', mobileLabel: 'Mentor', icon: GraduationCap },
  { id: 'leaderboard', label: 'Leaderboard', mobileLabel: 'Ranks', icon: Trophy },
];

export function Navbar({
  activeTab,
  onTabChange,
  members,
  activeMember,
  activeBalance,
  onSwitchMember,
  darkMode,
  onToggleDarkMode,
  onOpenResetModal,
}: NavbarProps) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-white/85 dark:bg-[#090D16]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-3">
            {/* Brand + Roll No */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onTabChange('marketplace')}
                className="flex items-center gap-2 group focus:outline-none shrink-0"
              >
                <SkillSwapLogo className="h-8 w-8 sm:h-9 sm:w-9 shadow-md shadow-cyan-500/20 rounded-xl group-hover:scale-105 transition-transform" />
                <div className="text-left">
                  <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
                    Skill<span className="text-cyan-500 dark:text-cyan-400">Swap</span>
                  </span>
                </div>
              </button>

              <span className="hidden 2xl:inline-flex items-center whitespace-nowrap rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cyan-700 dark:text-cyan-300 shrink-0">
                Roll No: {ROLL_NUMBER}
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-100/70 dark:bg-white/[0.03] p-1 shrink-0">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onTabChange(item.id)}
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 xl:px-3 py-1.5 text-xs xl:text-sm font-semibold transition-all ${
                      active
                        ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 xl:h-4 xl:w-4 shrink-0 ${active ? 'text-cyan-500 dark:text-cyan-400' : ''}`}
                    />
                    {item.label}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls: Member Switcher + Balance Pill + Theme + Reset */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Demo Member Switcher */}
              <div className="relative flex items-center gap-1.5 sm:gap-2 rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#111827] pl-2 pr-1.5 sm:pr-2 py-1">
                <AnimeAvatar
                  memberId={activeMember.id}
                  name={activeMember.name}
                  gradient={activeMember.avatarGradient}
                  className="hidden sm:inline-flex h-7 w-7"
                />

                <div className="relative flex items-center">
                  <select
                    aria-label="Switch demo member"
                    value={activeMember.id}
                    onChange={(e) => onSwitchMember(e.target.value)}
                    className="appearance-none bg-transparent pr-4 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:outline-none cursor-pointer max-w-[88px] sm:max-w-[130px] truncate"
                  >
                    {members.map((m) => (
                      <option
                        key={m.id}
                        value={m.id}
                        className="bg-white dark:bg-[#111827] text-slate-900 dark:text-white"
                      >
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-0 h-3.5 w-3.5 text-slate-400" />
                </div>

                <span
                  title="Live Credit Balance"
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl bg-lime-400/15 border border-lime-400/30 px-2 py-0.5 font-mono text-xs font-bold text-lime-700 dark:text-lime-300"
                >
                  <Coins className="h-3 w-3" />
                  {activeBalance}
                </span>
              </div>

              {/* Theme Toggle */}
              <button
                type="button"
                onClick={onToggleDarkMode}
                aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                title={darkMode ? 'Light Mode' : 'Dark Mode'}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827] text-slate-600 dark:text-slate-300 hover:border-cyan-400/50 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Reset Demo Data */}
              <button
                type="button"
                onClick={onOpenResetModal}
                aria-label="Reset Demo Data"
                title="Reset Demo Data"
                className="inline-flex h-8 sm:h-9 items-center gap-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827] px-2 sm:px-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-rose-400/50 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden 2xl:inline">Reset</span>
              </button>
            </div>
          </div>

          {/* Tablet secondary nav row (md to lg) */}
          <nav className="hidden md:flex lg:hidden items-center gap-1 pb-2.5 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-all ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#090D16]/95 backdrop-blur-xl px-2 py-1.5"
      >
        <div className="grid grid-cols-5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors ${
                  active
                    ? 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/10'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-full px-1">
                  {item.mobileLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
