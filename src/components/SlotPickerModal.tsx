import { useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Sparkles,
  Star,
  User,
  X,
} from 'lucide-react';
import type { Booking, Member, SkillOffer } from '../types/skillswap';
import { getOfferAverageRating } from '../engine/skillSwapEngine';
import { CATEGORY_STYLES, LEVEL_STYLES, formatTimeRange } from '../utils/formatters';

interface SlotPickerModalProps {
  offer: SkillOffer | null;
  mentor: Member | undefined;
  activeMember: Member;
  activeBalance: number;
  onClose: () => void;
  onBookSlot: (offerId: string, slotId: string) => { ok: boolean; message: string; data?: Booking };
  onGoToSessions: () => void;
}

export function SlotPickerModal({
  offer,
  mentor,
  activeMember,
  activeBalance,
  onClose,
  onBookSlot,
  onGoToSessions,
}: SlotPickerModalProps) {
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  if (!offer) return null;

  const now = Date.now();
  const isOwner = offer.mentorId === activeMember.id;
  const avgRating = getOfferAverageRating(offer);
  const sortedSlots = offer.slots.slice().sort((a, b) => a.startTime - b.startTime);

  const handleConfirm = () => {
    if (!selectedSlotId) {
      setErrorMsg('Please select a time slot first.');
      return;
    }
    const result = onBookSlot(offer.id, selectedSlotId);
    if (result.ok && result.data) {
      setErrorMsg(null);
      setConfirmedBooking(result.data);
    } else {
      setErrorMsg(result.message);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="slot-modal-title"
    >
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-white/[0.08] p-5 sm:p-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${CATEGORY_STYLES[offer.category].badge}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${CATEGORY_STYLES[offer.category].dot}`} />
                {offer.category}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${LEVEL_STYLES[offer.level]}`}
              >
                {offer.level}
              </span>
              {isOwner && (
                <span className="inline-flex items-center rounded-full border border-purple-400/40 bg-purple-500/15 px-2.5 py-0.5 text-xs font-semibold text-purple-700 dark:text-purple-300">
                  Your Offer
                </span>
              )}
            </div>
            <h3
              id="slot-modal-title"
              className="font-display text-xl font-bold text-slate-900 dark:text-white leading-snug"
            >
              {offer.title}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <User className="h-3.5 w-3.5" />
                {mentor?.name ?? 'Mentor'}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {offer.durationMins} mins
              </span>
              <span className="inline-flex items-center gap-1 text-amber-500 dark:text-amber-400 font-semibold">
                <Star className="h-3.5 w-3.5 fill-current" />
                {avgRating > 0 ? `${avgRating} (${offer.ratingCount})` : 'New'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {confirmedBooking ? (
            <div className="rounded-2xl border border-lime-400/40 bg-lime-500/10 p-6 text-center space-y-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-400/20 text-lime-600 dark:text-lime-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h4 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Session Confirmed!
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Your seat is reserved with <span className="font-semibold">{mentor?.name}</span>.
              </p>
              <div className="inline-flex items-center gap-2 rounded-xl border border-lime-400/30 bg-white/70 dark:bg-slate-900/70 px-4 py-2 font-mono text-sm font-bold text-lime-700 dark:text-lime-300">
                <Sparkles className="h-4 w-4" />
                Booking ID: {confirmedBooking.id}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
                {formatTimeRange(confirmedBooking.startTime, confirmedBooking.endTime)} • -
                {confirmedBooking.credits} credits
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToSessions();
                  }}
                  className="rounded-xl bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors"
                >
                  View in My Sessions
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
                >
                  Back to Marketplace
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {offer.description}
              </p>

              {/* Wallet & Cost Summary */}
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] px-4 py-3">
                <div className="flex items-center gap-2 text-sm">
                  <Coins className="h-4 w-4 text-cyan-500 dark:text-cyan-400" />
                  <span className="text-slate-600 dark:text-slate-300">Session Cost:</span>
                  <span className="font-mono font-bold text-slate-900 dark:text-white">
                    {offer.creditCost} credit{offer.creditCost === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  Your balance:{' '}
                  <span
                    className={`font-bold ${
                      activeBalance < offer.creditCost
                        ? 'text-rose-500 dark:text-rose-400'
                        : 'text-lime-600 dark:text-lime-400'
                    }`}
                  >
                    {activeBalance} cr
                  </span>
                </div>
              </div>

              {/* Error Alert */}
              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 dark:text-rose-300"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Slots List */}
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Time Slots (Next 7 Days)
                </h4>
                <div className="space-y-2">
                  {sortedSlots.map((slot) => {
                    const isBooked = slot.bookedByBookingId !== null;
                    const isPast = slot.startTime <= now;
                    const isAvailable = !isBooked && !isPast;
                    const isSelected = selectedSlotId === slot.id;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setErrorMsg(null);
                        }}
                        className={`w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                          isSelected
                            ? 'border-cyan-400 bg-cyan-500/10 ring-2 ring-cyan-400/30'
                            : isAvailable
                              ? 'border-slate-200 dark:border-white/10 hover:border-cyan-400/50 bg-white dark:bg-white/[0.02]'
                              : 'border-slate-200/60 dark:border-white/[0.05] bg-slate-100/60 dark:bg-white/[0.01] opacity-70'
                        }`}
                      >
                        <div className="font-mono text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200">
                          {formatTimeRange(slot.startTime, slot.endTime)}
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            isBooked
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                              : isPast
                                ? 'bg-slate-200 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                                : 'bg-lime-500/15 text-lime-700 dark:text-lime-300'
                          }`}
                        >
                          {isBooked ? 'Booked' : isPast ? 'Past' : 'Available'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {!confirmedBooking && (
          <div className="border-t border-slate-200 dark:border-white/[0.08] px-5 py-4 sm:px-6 flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-white/[0.02]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 dark:border-white/10 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-purple-500 px-5 py-2 text-sm font-bold text-slate-950 hover:opacity-95 transition-opacity shadow-lg shadow-cyan-500/20"
            >
              Confirm Booking (-{offer.creditCost} cr)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
