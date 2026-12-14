import { useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  GraduationCap,
  Plus,
  Star,
  Trash2,
  User,
} from 'lucide-react';
import type { Member, SkillCategory, SkillLevel, SkillSwapState } from '../types/skillswap';
import { getOfferAverageRating, getOfferOpenSlotCount } from '../engine/skillSwapEngine';
import {
  ALL_CATEGORIES,
  ALL_LEVELS,
  CATEGORY_STYLES,
  LEVEL_STYLES,
  formatDateTime,
  formatTimeRange,
} from '../utils/formatters';

interface MentorDeskViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onCreateOffer: (payload: {
    title: string;
    description: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMins: 30 | 60;
    creditCost: number;
    slotStarts: number[];
  }) => { ok: boolean; message: string };
  onCompleteBooking: (bookingId: string) => void;
}

function toDatetimeLocalValue(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function MentorDeskView({
  state,
  activeMember,
  onCreateOffer,
  onCompleteBooking,
}: MentorDeskViewProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Coding & AI');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [durationMins, setDurationMins] = useState<30 | 60>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [slotInput, setSlotInput] = useState<string>(() =>
    toDatetimeLocalValue(Date.now() + 3 * 60 * 60 * 1000),
  );
  const [slotStarts, setSlotStarts] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const now = Date.now();

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of state.members) map.set(m.id, m);
    return map;
  }, [state.members]);

  // Incoming bookings for active mentor, sorted chronologically by start time (earliest first)
  const incomingBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.mentorId === activeMember.id)
        .slice()
        .sort((a, b) => a.startTime - b.startTime),
    [state.bookings, activeMember.id],
  );

  const myOffers = useMemo(
    () => state.offers.filter((o) => o.mentorId === activeMember.id),
    [state.offers, activeMember.id],
  );

  const handleAddSlot = (timestampMs?: number) => {
    setFormError(null);
    const parsed = timestampMs ?? new Date(slotInput).getTime();
    if (!Number.isFinite(parsed)) {
      setFormError('Please enter a valid date and time.');
      return;
    }
    if (parsed <= Date.now()) {
      setFormError('Slot must be in the future.');
      return;
    }
    if (parsed > Date.now() + 7 * 24 * 60 * 60 * 1000) {
      setFormError('Slot must be within the next 7 days.');
      return;
    }
    if (slotStarts.includes(parsed)) {
      setFormError('This time slot is already added.');
      return;
    }
    setSlotStarts((prev) => [...prev, parsed].sort((a, b) => a - b));
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      durationMins,
      creditCost,
      slotStarts,
    });

    if (!res.ok) {
      setFormError(res.message);
      return;
    }

    setTitle('');
    setDescription('');
    setSlotStarts([]);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Mentor Desk
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Publish skill offers for {activeMember.name} ({myOffers.length} active) and complete
            sessions after start time to earn credits.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Create Offer Form */}
        <section className="lg:col-span-5 rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827]/85 p-6 space-y-5 h-fit">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Create New Skill Offer
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Requires title, 1–5 credits, and ≥1 future slot
              </p>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitOffer} className="space-y-4">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Skill Title *
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Tailwind CSS Grid & Responsive Layouts"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="offer-desc"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Short Description
              </label>
              <textarea
                id="offer-desc"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will the learner walk away with?"
                className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3.5 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-cyan-400 focus:outline-none"
                >
                  {ALL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-cyan-400 focus:outline-none"
                >
                  {ALL_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="offer-duration"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Duration
                </label>
                <select
                  id="offer-duration"
                  value={durationMins}
                  onChange={(e) => setDurationMins(Number(e.target.value) as 30 | 60)}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value={30}>30 minutes</option>
                  <option value={60}>60 minutes</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-credits"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Credit Cost (1–5)
                </label>
                <input
                  id="offer-credits"
                  type="number"
                  min={1}
                  max={5}
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3 py-2 font-mono text-sm text-slate-900 dark:text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Dynamic Time Slot Builder */}
            <div className="space-y-2.5 pt-1">
              <label
                htmlFor="offer-slot-input"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Time Slots (Next 7 Days) *
              </label>

              <div className="flex gap-2">
                <input
                  id="offer-slot-input"
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3 py-2 font-mono text-xs text-slate-900 dark:text-white focus:border-cyan-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddSlot()}
                  className="inline-flex items-center gap-1 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25 transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>

              {/* Quick preset buttons */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '+3h', offsetMs: 3 * 60 * 60 * 1000 },
                  { label: '+24h', offsetMs: 24 * 60 * 60 * 1000 },
                  { label: '+48h', offsetMs: 48 * 60 * 60 * 1000 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      const rounded = Math.ceil((Date.now() + preset.offsetMs) / 60000) * 60000;
                      handleAddSlot(rounded);
                    }}
                    className="rounded-lg border border-slate-200 dark:border-white/10 px-2 py-1 font-mono text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:border-cyan-400/50"
                  >
                    Quick {preset.label}
                  </button>
                ))}
              </div>

              {slotStarts.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {slotStarts.map((s) => (
                    <li
                      key={s}
                      className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] px-3 py-2 font-mono text-xs text-slate-800 dark:text-slate-200"
                    >
                      <span>{formatDateTime(s)}</span>
                      <button
                        type="button"
                        onClick={() => setSlotStarts((prev) => prev.filter((x) => x !== s))}
                        aria-label="Remove slot"
                        className="text-rose-500 hover:text-rose-400 p-0.5"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:opacity-95 transition-opacity shadow-lg shadow-cyan-500/20"
            >
              <CalendarPlus className="h-4 w-4" />
              Publish Skill Offer
            </button>
          </form>
        </section>

        {/* Right: Incoming Bookings + My Listed Offers */}
        <div className="lg:col-span-7 space-y-6">
        <section className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827]/85 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Incoming Bookings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sorted chronologically by start time (earliest first)
              </p>
            </div>
            <span className="rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
              {incomingBookings.length} total
            </span>
          </div>

          {incomingBookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-10 text-center space-y-2">
              <Clock className="mx-auto h-8 w-8 text-slate-400" />
              <p className="font-display font-bold text-slate-900 dark:text-white">
                No incoming bookings yet
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                When learners book your offers, they will appear here chronologically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {incomingBookings.map((booking) => {
                const learner = memberMap.get(booking.learnerId);
                const hasStarted = now >= booking.startTime;
                const statusBadge =
                  booking.status === 'Booked'
                    ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
                    : booking.status === 'Completed'
                      ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30'
                      : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';

                return (
                  <div
                    key={booking.id}
                    className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-white dark:bg-white/10 px-2 py-0.5 font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                          {booking.id}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${statusBadge}`}
                        >
                          {booking.status}
                        </span>
                        {booking.status === 'Booked' && (
                          <span
                            className={`text-[11px] font-semibold ${
                              hasStarted
                                ? 'text-lime-600 dark:text-lime-400'
                                : 'text-amber-600 dark:text-amber-400'
                            }`}
                          >
                            {hasStarted ? '• Past start time (ready)' : '• Upcoming (not started)'}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                        {booking.skillTitle}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <User className="h-3.5 w-3.5" />
                          Learner:{' '}
                          <strong className="text-slate-700 dark:text-slate-200">
                            {learner?.name}
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Clock className="h-3.5 w-3.5" />
                          {formatTimeRange(booking.startTime, booking.endTime)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-mono font-bold text-lime-600 dark:text-lime-400">
                          <Coins className="h-3.5 w-3.5" />+{booking.credits} cr
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {booking.status === 'Booked' ? (
                        <button
                          type="button"
                          onClick={() => onCompleteBooking(booking.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                            hasStarted
                              ? 'bg-lime-400 text-slate-950 hover:bg-lime-300 shadow-sm'
                              : 'border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20'
                          }`}
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          Mark Completed
                        </button>
                      ) : booking.status === 'Completed' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-lime-600 dark:text-lime-400">
                          <CheckCircle2 className="h-4 w-4" />
                          Credited (+{booking.credits})
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-rose-500 dark:text-rose-400">
                          Cancelled
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* My Listed Offers */}
        <section className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827]/85 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-purple-500 dark:text-purple-400" />
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  My Listed Offers
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Skills you are currently teaching
                </p>
              </div>
            </div>
            <span className="rounded-full bg-slate-100 dark:bg-white/10 px-3 py-1 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
              {myOffers.length} listed
            </span>
          </div>

          {myOffers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              You haven&apos;t published any skill offers yet. Use the form on the left to create one.
            </div>
          ) : (
            <div className="space-y-3">
              {myOffers.map((offer) => {
                const openCount = getOfferOpenSlotCount(offer, now);
                const avg = getOfferAverageRating(offer);
                return (
                  <div
                    key={offer.id}
                    className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${CATEGORY_STYLES[offer.category].badge}`}
                        >
                          {offer.category}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${LEVEL_STYLES[offer.level]}`}
                        >
                          {offer.level}
                        </span>
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
                        {offer.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-500 dark:text-slate-400">
                        <span>{offer.durationMins}m</span>
                        <span className="text-cyan-600 dark:text-cyan-400 font-bold">
                          {offer.creditCost} cr
                        </span>
                        <span className="inline-flex items-center gap-1 text-amber-500 dark:text-amber-400 font-bold">
                          <Star className="h-3 w-3 fill-current" />
                          {avg > 0 ? `${avg} (${offer.ratingCount})` : 'New'}
                        </span>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <span
                        className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-xs font-bold ${
                          openCount === 0
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                            : 'bg-lime-500/15 text-lime-700 dark:text-lime-300'
                        }`}
                      >
                        {openCount} / {offer.slots.length} open
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
        </div>
      </div>
    </div>
  );
}
