import { Award, Coins, Medal, Star, Trophy } from 'lucide-react';
import type { SkillSwapState } from '../types/skillswap';
import { getMentorLeaderboard } from '../engine/skillSwapEngine';
import { AnimeAvatar } from './AnimeAvatar';

interface LeaderboardViewProps {
  state: SkillSwapState;
  activeMemberId: string;
}

export function LeaderboardView({ state, activeMemberId }: LeaderboardViewProps) {
  const entries = getMentorLeaderboard(state);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5">
            <Trophy className="h-7 w-7 text-amber-400" />
            Top Mentors Leaderboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Ranked by completed mentoring sessions, then average rating and credits earned.
          </p>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {entries.slice(0, 3).map((entry, idx) => {
          const rank = idx + 1;
          const podiumStyle =
            rank === 1
              ? 'border-amber-400/50 bg-gradient-to-br from-amber-400/15 via-white to-white dark:from-amber-400/15 dark:via-[#111827] dark:to-[#111827]'
              : rank === 2
                ? 'border-slate-300 dark:border-slate-500/40 bg-gradient-to-br from-slate-300/20 via-white to-white dark:from-slate-400/10 dark:via-[#111827] dark:to-[#111827]'
                : 'border-orange-400/40 bg-gradient-to-br from-orange-400/15 via-white to-white dark:from-orange-400/10 dark:via-[#111827] dark:to-[#111827]';

          const rankBadge =
            rank === 1
              ? 'bg-amber-400 text-slate-950'
              : rank === 2
                ? 'bg-slate-300 text-slate-950'
                : 'bg-orange-400 text-slate-950';

          return (
            <div
              key={entry.memberId}
              className={`rounded-3xl border p-5 space-y-4 ${podiumStyle} ${
                entry.memberId === activeMemberId ? 'ring-2 ring-cyan-400/50' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-bold ${rankBadge}`}
                >
                  <Medal className="h-3.5 w-3.5" />#{rank}
                </span>
                {entry.memberId === activeMemberId && (
                  <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
                    You
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <AnimeAvatar
                  memberId={entry.memberId}
                  name={entry.name}
                  gradient={entry.avatarGradient}
                  className="h-12 w-12"
                />
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white truncate">
                    {entry.name}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {entry.role}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-200/70 dark:border-white/[0.08] text-center">
                <div>
                  <div className="font-mono text-lg font-bold text-slate-900 dark:text-white">
                    {entry.completedSessions}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Completed
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold text-amber-500 dark:text-amber-400 flex items-center justify-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {entry.averageRating > 0 ? entry.averageRating : '—'}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Avg Rating
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-bold text-lime-600 dark:text-lime-400">
                    +{entry.creditsEarned}
                  </div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Earned
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Rankings Table */}
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827]/85 overflow-hidden">
        <div className="border-b border-slate-200 dark:border-white/[0.08] px-6 py-4 flex items-center gap-2">
          <Award className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
            All Campus Mentors
          </h3>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-white/[0.05]">
          {entries.map((entry, idx) => (
            <div
              key={entry.memberId}
              className={`flex flex-wrap items-center justify-between gap-4 px-6 py-4 ${
                entry.memberId === activeMemberId ? 'bg-cyan-500/[0.05]' : ''
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="font-mono text-sm font-bold text-slate-400 w-6">#{idx + 1}</span>
                <AnimeAvatar
                  memberId={entry.memberId}
                  name={entry.name}
                  gradient={entry.avatarGradient}
                  className="h-9 w-9"
                />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    {entry.name}
                    {entry.memberId === activeMemberId && (
                      <span className="rounded-full bg-cyan-500/15 px-2 py-0.5 text-[10px] font-bold text-cyan-700 dark:text-cyan-300">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {entry.offerCount} offer{entry.offerCount === 1 ? '' : 's'} listed
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 font-mono text-xs sm:text-sm">
                <div className="text-right">
                  <div className="font-bold text-slate-900 dark:text-white">
                    {entry.completedSessions}
                  </div>
                  <div className="text-[10px] text-slate-400">sessions</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-amber-500 dark:text-amber-400 inline-flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    {entry.averageRating > 0 ? entry.averageRating : '—'}
                  </div>
                  <div className="text-[10px] text-slate-400">rating</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-lime-600 dark:text-lime-400 inline-flex items-center gap-1">
                    <Coins className="h-3.5 w-3.5" />+{entry.creditsEarned}
                  </div>
                  <div className="text-[10px] text-slate-400">earned</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
