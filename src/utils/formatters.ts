import type { SkillCategory, SkillLevel } from '../types/skillswap';

export const ROLL_NUMBER = '2601040011';

export const ALL_CATEGORIES: SkillCategory[] = [
  'Coding & AI',
  'Design & Video',
  'Music',
  'Languages',
  'Academics',
  'Productivity',
];

export const ALL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const CATEGORY_STYLES: Record<
  SkillCategory,
  { badge: string; dot: string }
> = {
  'Coding & AI': {
    badge: 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30',
    dot: 'bg-cyan-400',
  },
  'Design & Video': {
    badge: 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30',
    dot: 'bg-purple-400',
  },
  Music: {
    badge: 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30',
    dot: 'bg-lime-400',
  },
  Languages: {
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    dot: 'bg-rose-400',
  },
  Academics: {
    badge: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
    dot: 'bg-amber-400',
  },
  Productivity: {
    badge: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30',
    dot: 'bg-indigo-400',
  },
};

export const LEVEL_STYLES: Record<SkillLevel, string> = {
  Beginner: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  Intermediate: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
  Advanced: 'bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-500/30',
};

export function formatDateTime(ms: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ms));
}

export function formatTimeRange(startMs: number, endMs: number): string {
  const datePart = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(startMs));

  const timeFmt = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });

  return `${datePart} • ${timeFmt.format(new Date(startMs))} – ${timeFmt.format(new Date(endMs))}`;
}

export function formatDayKey(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function formatHoursRemaining(hours: number): string {
  if (hours <= 0) return 'Started';
  if (hours < 1) {
    const mins = Math.max(1, Math.round(hours * 60));
    return `${mins} min${mins === 1 ? '' : 's'} away`;
  }
  const rounded = Math.round(hours * 10) / 10;
  return `${rounded} hr${rounded === 1 ? '' : 's'} away`;
}
