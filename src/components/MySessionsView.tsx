import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock,
  Coins,
  LayoutList,
  Lock,
  Star,
  User,
  X,
  XCircle,
} from 'lucide-react';
import type { Booking, Member, SkillSwapState } from '../types/skillswap';
import { previewCancellationRefund } from '../engine/skillSwapEngine';
import {
  CATEGORY_STYLES,
  formatDayKey,
  formatHoursRemaining,
  formatTimeRange,
} from '../utils/formatters';

interface MySessionsViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onCancelBooking: (bookingId: string) => void;
  onRateBooking: (bookingId: string, rating: number, feedback: string) => void;
  onGoToMarketplace: () => void;
}

export function MySessionsView({
  state,
  activeMember,
  onCancelBooking,
  onRateBooking,
  onGoToMarketplace,
}: MySessionsViewProps) {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [draftRatings, setDraftRatings] = useState<Record<string, { stars: number; feedback: string }>>({});

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of state.members) map.set(m.id, m);
    return map;
  }, [state.members]);

  const myBookings = useMemo(
    () =>
      state.bookings
        .filter((b) => b.learnerId === activeMember.id)
        .slice()
        .sort((a, b) => b.startTime - a.startTime),
    [state.bookings, activeMember.id],
  );

  const activeCount = myBookings.filter((b) => b.status === 'Booked').length;

  // 7-day calendar buckets starting today
  const calendarDays = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
      const key = formatDayKey(d.getTime());
      const label = new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }).format(d);
      const dayBookings = myBookings
        .filter((b) => formatDayKey(b.startTime) === key)
        .sort((a, b) => a.startTime - b.startTime);
      return { key, label, bookings: dayBookings };
    });
  }, [myBookings]);

  const cancelPreview = cancelTarget ? previewCancellationRefund(cancelTarget, Date.now()) : null;

  return (
    <div className="space-y-6">
      {/* Header + View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            My Sessions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Active bookings:{' '}
            <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">
              {activeCount} / 3
            </span>{' '}
            • Cancel ≥2h before start for 100% refund, &lt;2h for 50% rounded down.
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-100/70 dark:bg-white/[0.03] p-1 self-start">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
              viewMode === 'list'
                ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" />
            List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
              viewMode === 'calendar'
                ? 'bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            7-Day Calendar
          </button>
        </div>
      </div>

      {/* Empty State */}
      {myBookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-white/15 p-12 text-center space-y-4">
          <Calendar className="mx-auto h-10 w-10 text-slate-400" />
          <div className="space-y-1">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              No sessions booked yet
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Explore the Marketplace to book a peer mentoring session using your time credits.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToMarketplace}
            className="rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition-colors"
          >
            Browse Marketplace
          </button>
        </div>
      ) : viewMode === 'calendar' ? (
        /* Bonus: 7-Day Calendar View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
          {calendarDays.map((day) => (
            <div
              key={day.key}
              className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827]/80 p-3 flex flex-col gap-2.5 min-h-[180px]"
            >
              <div className="border-b border-slate-100 dark:border-white/[0.06] pb-2 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                {day.label}
              </div>
              {day.bookings.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-[11px] text-slate-400">
                  No sessions
                </div>
              ) : (
                <div className="space-y-2">
                  {day.bookings.map((b) => (
                    <div
                      key={b.id}
                      className={`rounded-xl border p-2.5 text-xs space-y-1 ${
                        b.status === 'Booked'
                          ? 'border-cyan-500/30 bg-cyan-500/10'
                          : b.status === 'Completed'
                            ? 'border-lime-500/30 bg-lime-500/10'
                            : 'border-rose-500/30 bg-rose-500/10 opacity-70'
                      }`}
                    >
                      <div className="font-mono text-[10px] font-bold text-slate-500 dark:text-slate-300">
                        {b.id} • {b.status}
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-white line-clamp-2">
                        {b.skillTitle}
                      </div>
                      <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                        {new Intl.DateTimeFormat('en-US', {
                          hour: 'numeric',
                          minute: '2-digit',
                        }).format(new Date(b.startTime))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* List View */
        <div className="space-y-4">
          {myBookings.map((booking) => {
            const mentor = memberMap.get(booking.mentorId);
            const draft = draftRatings[booking.id] ?? { stars: 5, feedback: '' };
            const statusBadge =
              booking.status === 'Booked'
                ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
                : booking.status === 'Completed'
                  ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30';

            return (
              <div
                key={booking.id}
                className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827]/85 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-slate-100 dark:bg-white/10 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-800 dark:text-slate-200">
                        {booking.id}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${statusBadge}`}
                      >
                        {booking.status}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_STYLES[booking.category].badge}`}
                      >
                        {booking.category}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {booking.skillTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" />
                        Mentor: <strong className="text-slate-700 dark:text-slate-200">{mentor?.name}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-mono">
                        <Clock className="h-3.5 w-3.5" />
                        {formatTimeRange(booking.startTime, booking.endTime)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono font-bold text-cyan-600 dark:text-cyan-400">
                        <Coins className="h-3.5 w-3.5" />
                        {booking.credits} cr
                      </span>
                    </div>
                  </div>

                  {/* Action Controls */}
                  <div className="flex items-center gap-2 shrink-0">
                    {booking.status === 'Booked' && (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(booking)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-600 dark:text-rose-300 hover:bg-rose-500/20 transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Cancel Session
                      </button>
                    )}

                    {booking.status === 'Cancelled' && (
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        Refunded: +{booking.refundAmount ?? 0} cr
                      </span>
                    )}
                  </div>
                </div>

                {/* Rating Section for Completed Sessions */}
                {booking.status === 'Completed' && (
                  <div className="pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                    {booking.rating !== null ? (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/25 bg-amber-500/5 px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-0.5 text-amber-500 dark:text-amber-400">
                            {[1, 2, 3, 4, 5].map((n) => (
                              <Star
                                key={n}
                                className={`h-4 w-4 ${n <= booking.rating! ? 'fill-current' : 'opacity-25'}`}
                              />
                            ))}
                          </div>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            Your rating: {booking.rating}/5
                          </span>
                          {booking.feedback && (
                            <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                              “{booking.feedback}”
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <Lock className="h-3 w-3" />
                          Rating Locked
                        </span>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.02] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                            Rate this completed session (one-time)
                          </span>
                          <div className="flex items-center gap-1" role="group" aria-label="Star rating">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                aria-label={`Rate ${star} stars`}
                                onClick={() =>
                                  setDraftRatings((prev) => ({
                                    ...prev,
                                    [booking.id]: { ...draft, stars: star },
                                  }))
                                }
                                className="p-1 transition-transform hover:scale-110"
                              >
                                <Star
                                  className={`h-5 w-5 ${
                                    star <= draft.stars
                                      ? 'text-amber-400 fill-amber-400'
                                      : 'text-slate-300 dark:text-slate-600'
                                  }`}
                                />
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2.5">
                          <input
                            type="text"
                            aria-label="Optional session feedback"
                            value={draft.feedback}
                            onChange={(e) =>
                              setDraftRatings((prev) => ({
                                ...prev,
                                [booking.id]: { ...draft, feedback: e.target.value },
                              }))
                            }
                            placeholder="Optional quick feedback for the mentor..."
                            className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#090D16] px-3.5 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => onRateBooking(booking.id, draft.stars, draft.feedback)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Submit Rating
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancelTarget && cancelPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-modal-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 dark:text-rose-400">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3
                    id="cancel-modal-title"
                    className="font-display text-lg font-bold text-slate-900 dark:text-white"
                  >
                    Cancel Session {cancelTarget.id}?
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    2-Hour Cancellation Refund Preview
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                aria-label="Close modal"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.03] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Time until start:</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  {formatHoursRemaining(cancelPreview.hoursRemaining)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 dark:text-slate-400">Refund policy:</span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {cancelPreview.isFullRefund ? '≥ 2h (100% Full)' : '< 2h (50% Rounded Down)'}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-white/10">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Credits refunded:
                </span>
                <span className="font-mono text-base font-bold text-lime-600 dark:text-lime-400">
                  +{cancelPreview.refundAmount} / {cancelTarget.credits} cr
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cancelling frees this time slot immediately so other learners can book it.
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelTarget(null)}
                className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={() => {
                  onCancelBooking(cancelTarget.id);
                  setCancelTarget(null);
                }}
                className="rounded-xl bg-rose-500 px-4 py-2 text-sm font-bold text-white hover:bg-rose-600 transition-colors"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
