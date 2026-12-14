import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  Clock,
  Coins,
  Filter,
  Search,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import type { Member, SkillCategory, SkillLevel, SkillOffer, SkillSwapState } from '../types/skillswap';
import {
  getOfferAverageRating,
  getOfferOpenSlotCount,
  getRecommendedOffers,
} from '../engine/skillSwapEngine';
import {
  ALL_CATEGORIES,
  ALL_LEVELS,
  CATEGORY_STYLES,
  LEVEL_STYLES,
  ROLL_NUMBER,
} from '../utils/formatters';
import { AnimeAvatar } from './AnimeAvatar';

interface MarketplaceViewProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  onSelectOffer: (offer: SkillOffer) => void;
  onNotifyError: (msg: string) => void;
}

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

export function MarketplaceView({
  state,
  activeMember,
  activeBalance,
  onSelectOffer,
  onNotifyError,
}: MarketplaceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | SkillCategory>('All');
  const [levelFilter, setLevelFilter] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');

  const now = Date.now();

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of state.members) map.set(m.id, m);
    return map;
  }, [state.members]);

  const recommended = useMemo(
    () => getRecommendedOffers(state, activeMember.id, now),
    [state, activeMember.id, now],
  );

  const filteredOffers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return state.offers
      .filter((offer) => {
        if (categoryFilter !== 'All' && offer.category !== categoryFilter) return false;
        if (levelFilter !== 'All' && offer.level !== levelFilter) return false;
        if (q) {
          const mentorName = (memberMap.get(offer.mentorId)?.name ?? '').toLowerCase();
          const titleMatch = offer.title.toLowerCase().includes(q);
          const mentorMatch = mentorName.includes(q);
          if (!titleMatch && !mentorMatch) return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (sortBy === 'cost-asc') return a.creditCost - b.creditCost;
        if (sortBy === 'cost-desc') return b.creditCost - a.creditCost;
        return getOfferAverageRating(b) - getOfferAverageRating(a);
      });
  }, [state.offers, categoryFilter, levelFilter, searchQuery, sortBy, memberMap]);

  const totalOpenOffers = state.offers.filter((o) => getOfferOpenSlotCount(o, now) > 0).length;
  const completedCount = state.bookings.filter((b) => b.status === 'Completed').length;

  return (
    <div className="space-y-8">
      {/* Hero Bento Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-gradient-to-br from-white via-slate-50 to-cyan-50/60 dark:from-[#111827] dark:via-[#0F172A] dark:to-[#131C31] p-6 sm:p-8 shadow-xl shadow-slate-200/50 dark:shadow-none">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-purple-500/15 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-bold text-cyan-700 dark:text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                Roll No: {ROLL_NUMBER}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-500/30 bg-lime-500/10 px-3 py-1 text-xs font-semibold text-lime-700 dark:text-lime-300">
                Zero Sign-In Demo Ready
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
              Teach one hour. Learn one hour.{' '}
              <span className="bg-gradient-to-r from-cyan-500 via-purple-500 to-lime-500 dark:from-cyan-400 dark:via-purple-400 dark:to-lime-400 bg-clip-text text-transparent">
                Keep every credit honest.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Peer-to-peer skill exchange powered by an atomic time-credit ledger. Switch demo
              students in the top bar to test booking, 2-hour refund rules, mentor completions, and
              ratings.
            </p>
          </div>

          {/* Bento Stats */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.04] p-3.5 sm:p-4 text-center backdrop-blur-md">
              <div className="font-mono text-xl sm:text-2xl font-bold text-cyan-600 dark:text-cyan-400">
                {totalOpenOffers}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Open Skills
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.04] p-3.5 sm:p-4 text-center backdrop-blur-md">
              <div className="font-mono text-xl sm:text-2xl font-bold text-lime-600 dark:text-lime-400">
                {activeBalance}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Your Credits
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.04] p-3.5 sm:p-4 text-center backdrop-blur-md">
              <div className="font-mono text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400">
                {completedCount}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Completed
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bonus: Recommended for You Strip */}
      {recommended.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-purple-500 dark:text-purple-400" />
              Recommended for {activeMember.name.split(' ')[0]}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Based on booking history &amp; ratings
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recommended.map((offer) => {
              const mentor = memberMap.get(offer.mentorId);
              const avg = getOfferAverageRating(offer);
              const openCount = getOfferOpenSlotCount(offer, now);
              return (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => onSelectOffer(offer)}
                  className="group text-left rounded-2xl border border-purple-500/25 bg-gradient-to-br from-purple-500/[0.06] to-cyan-500/[0.05] dark:from-purple-500/10 dark:to-cyan-500/10 p-4 hover:border-cyan-400/60 hover:-translate-y-0.5 transition-all"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${CATEGORY_STYLES[offer.category].badge}`}
                    >
                      {offer.category}
                    </span>
                    <span className="font-mono text-xs font-bold text-cyan-600 dark:text-cyan-400">
                      {offer.creditCost} cr
                    </span>
                  </div>
                  <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-cyan-500 dark:group-hover:text-cyan-300 transition-colors">
                    {offer.title}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>{mentor?.name}</span>
                    <span className="inline-flex items-center gap-1 text-amber-500 dark:text-amber-400 font-semibold">
                      <Star className="h-3 w-3 fill-current" />
                      {avg > 0 ? avg : 'New'} • {openCount} open
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Filters & Sorting Bar */}
      <section className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-[#111827]/80 p-4 backdrop-blur-xl space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search */}
          <div className="md:col-span-5 relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              aria-label="Search offers by title or mentor name"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
          </div>

          {/* Category Filter */}
          <div className="md:col-span-3 relative">
            <Filter className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | SkillCategory)}
              className="w-full appearance-none rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] pl-10 pr-8 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="All">All Categories</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <select
              aria-label="Filter by level"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'All' | SkillLevel)}
              className="w-full rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="All">All Levels</option>
              {ALL_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2 relative">
            <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <select
              aria-label="Sort offers"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full appearance-none rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] pl-9 pr-4 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="rating-desc">Rating: High → Low</option>
              <option value="cost-asc">Cost: Low → High</option>
              <option value="cost-desc">Cost: High → Low</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
          <span>
            Showing <strong className="text-slate-800 dark:text-slate-200">{filteredOffers.length}</strong>{' '}
            of {state.offers.length} skill offers
          </span>
          {(searchQuery || categoryFilter !== 'All' || levelFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('All');
                setLevelFilter('All');
              }}
              className="font-semibold text-cyan-600 dark:text-cyan-400 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Offers Grid */}
      {filteredOffers.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 p-12 text-center space-y-3">
          <Users className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            No matching skill offers
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Try clearing your search query or switching category/level filters.
          </p>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffers.map((offer) => {
            const mentor = memberMap.get(offer.mentorId);
            const openSlots = getOfferOpenSlotCount(offer, now);
            const isFullyBooked = openSlots === 0;
            const isOwnOffer = offer.mentorId === activeMember.id;
            const avgRating = getOfferAverageRating(offer);

            return (
              <article
                key={offer.id}
                className={`group flex flex-col justify-between rounded-3xl border p-5 transition-all duration-200 ${
                  isFullyBooked
                    ? 'border-slate-200/80 dark:border-white/[0.06] bg-slate-100/70 dark:bg-[#111827]/40 opacity-85'
                    : 'border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827]/85 hover:-translate-y-1 hover:border-cyan-400/50 hover:shadow-xl hover:shadow-cyan-500/10'
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_STYLES[offer.category].badge}`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${CATEGORY_STYLES[offer.category].dot}`}
                      />
                      {offer.category}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEVEL_STYLES[offer.level]}`}
                      >
                        {offer.level}
                      </span>
                      {isFullyBooked && (
                        <span className="inline-flex items-center rounded-full border border-rose-500/40 bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-300">
                          Fully Booked
                        </span>
                      )}
                      {isOwnOffer && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-purple-500/40 bg-purple-500/15 px-2.5 py-0.5 text-[11px] font-bold text-purple-700 dark:text-purple-300">
                          <UserCheck className="h-3 w-3" />
                          Your Offer
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Description */}
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {offer.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {offer.description}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-white/[0.06] space-y-4">
                  {/* Mentor + Rating */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <AnimeAvatar
                        memberId={offer.mentorId}
                        name={mentor?.name ?? 'Mentor'}
                        gradient={mentor?.avatarGradient}
                        className="h-8 w-8"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                          {mentor?.name ?? 'Unknown Mentor'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {mentor?.major}
                        </p>
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1 rounded-xl bg-amber-500/10 border border-amber-500/20 px-2 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {avgRating > 0 ? `${avgRating} (${offer.ratingCount})` : 'New'}
                    </div>
                  </div>

                  {/* Meta + Action */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3 text-xs font-mono text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {offer.durationMins}m
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-cyan-600 dark:text-cyan-400">
                        <Coins className="h-3.5 w-3.5" />
                        {offer.creditCost} cr
                      </span>
                      <span
                        className={`${
                          isFullyBooked
                            ? 'text-rose-500 dark:text-rose-400 font-semibold'
                            : 'text-lime-600 dark:text-lime-400 font-semibold'
                        }`}
                      >
                        {openSlots} open
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isFullyBooked}
                      onClick={() => {
                        if (isOwnOffer) {
                          onNotifyError('You cannot book your own skill offer.');
                          return;
                        }
                        onSelectOffer(offer);
                      }}
                      className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                        isFullyBooked
                          ? 'bg-slate-200 dark:bg-white/10 text-slate-400 cursor-not-allowed'
                          : isOwnOffer
                            ? 'border border-purple-400/40 bg-purple-500/10 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20'
                            : 'bg-slate-900 dark:bg-cyan-400 text-white dark:text-slate-950 hover:opacity-90 shadow-sm'
                      }`}
                    >
                      {isFullyBooked ? 'Fully Booked' : isOwnOffer ? 'Your Offer' : 'Select Slot'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
