import {
  MAX_ACTIVE_BOOKINGS,
  STARTING_CREDITS,
  STATE_VERSION,
  createInitialState,
} from './seedData';
import type {
  Booking,
  EngineResult,
  LedgerEntry,
  SkillCategory,
  SkillLevel,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '../types/skillswap';

export const STORAGE_KEY = 'skillswap_state_v1';

const DAY_MS = 24 * 60 * 60 * 1000;
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

function getStorage(): Storage | null {
  try {
    if (typeof globalThis !== 'undefined' && 'localStorage' in globalThis && globalThis.localStorage) {
      return globalThis.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function saveState(state: SkillSwapState): void {
  const storage = getStorage();
  if (!storage) return;
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadState(now: number = Date.now()): SkillSwapState {
  const storage = getStorage();
  if (storage) {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as SkillSwapState;
        if (
          parsed &&
          parsed.version === STATE_VERSION &&
          Array.isArray(parsed.members) &&
          Array.isArray(parsed.offers) &&
          Array.isArray(parsed.bookings) &&
          Array.isArray(parsed.ledger)
        ) {
          return parsed;
        }
      } catch {
        // Corrupted storage falls back to fresh seed
      }
    }
  }
  const initial = createInitialState(now);
  saveState(initial);
  return initial;
}

export function resetDemoData(now: number = Date.now()): SkillSwapState {
  const fresh = createInitialState(now);
  saveState(fresh);
  return fresh;
}

export function setActiveMember(state: SkillSwapState, memberId: string): EngineResult {
  const exists = state.members.some((m) => m.id === memberId);
  if (!exists) {
    return { ok: false, message: 'Selected member does not exist.', state };
  }
  const next: SkillSwapState = { ...state, activeMemberId: memberId };
  saveState(next);
  return { ok: true, message: 'Switched active demo member.', state: next };
}

/**
 * Single source of truth for wallet balance:
 * balance === STARTING_CREDITS (10) + sum(all movement ledger entries)
 */
export function getMemberBalance(state: SkillSwapState, memberId: string): number {
  const movementSum = state.ledger
    .filter((e) => e.memberId === memberId && e.type !== 'Starting Credit')
    .reduce((sum, e) => sum + e.amount, 0);
  return STARTING_CREDITS + movementSum;
}

export interface WalletSummary {
  startingCredits: number;
  totalSpent: number;
  totalRefunded: number;
  totalEarned: number;
  movementSum: number;
  balance: number;
  isReconciled: boolean;
}

export function getMemberWalletSummary(state: SkillSwapState, memberId: string): WalletSummary {
  const entries = state.ledger.filter((e) => e.memberId === memberId && e.type !== 'Starting Credit');
  let totalSpent = 0;
  let totalRefunded = 0;
  let totalEarned = 0;
  let movementSum = 0;

  for (const e of entries) {
    movementSum += e.amount;
    if (e.type === 'Booking') {
      totalSpent += Math.abs(e.amount);
    } else if (e.type === 'Refund') {
      totalRefunded += e.amount;
    } else if (e.type === 'Earning') {
      totalEarned += e.amount;
    }
  }

  const balance = STARTING_CREDITS + movementSum;
  return {
    startingCredits: STARTING_CREDITS,
    totalSpent,
    totalRefunded,
    totalEarned,
    movementSum,
    balance,
    isReconciled: balance === STARTING_CREDITS + movementSum,
  };
}

export interface LedgerRowWithBalance extends LedgerEntry {
  runningBalance: number;
}

export function getMemberLedgerWithRunningBalance(
  state: SkillSwapState,
  memberId: string,
): LedgerRowWithBalance[] {
  const memberEntries = state.ledger
    .filter((e) => e.memberId === memberId)
    .slice()
    .sort((a, b) => a.timestamp - b.timestamp);

  let running = 0;
  const withRunning: LedgerRowWithBalance[] = memberEntries.map((entry) => {
    if (entry.type === 'Starting Credit') {
      running = STARTING_CREDITS;
    } else {
      running += entry.amount;
    }
    return { ...entry, runningBalance: running };
  });

  return withRunning.reverse(); // Newest first
}

export function getOfferOpenSlotCount(offer: SkillOffer, now: number = Date.now()): number {
  return offer.slots.filter((s) => s.bookedByBookingId === null && s.startTime > now).length;
}

export function getOfferAverageRating(offer: SkillOffer): number {
  if (offer.ratingCount === 0) return 0;
  return Number((offer.ratingSum / offer.ratingCount).toFixed(1));
}

export function bookSession(
  state: SkillSwapState,
  params: { memberId: string; offerId: string; slotId: string },
  now: number = Date.now(),
): EngineResult<Booking> {
  const { memberId, offerId, slotId } = params;
  const member = state.members.find((m) => m.id === memberId);
  if (!member) {
    return { ok: false, message: 'Active member not found.', state };
  }

  const offer = state.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { ok: false, message: 'Skill offer not found.', state };
  }

  // 1. Self-booking check
  if (offer.mentorId === memberId) {
    return { ok: false, message: 'You cannot book your own skill offer.', state };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { ok: false, message: 'Selected time slot not found.', state };
  }

  // 2. Slot unavailable or past check
  if (slot.bookedByBookingId !== null) {
    return { ok: false, message: 'This slot is already booked.', state };
  }
  if (slot.startTime <= now) {
    return { ok: false, message: 'Cannot book a time slot in the past.', state };
  }

  // 3. Sufficient credits check
  const memberBalance = getMemberBalance(state, memberId);
  if (memberBalance < offer.creditCost) {
    return {
      ok: false,
      message: `Not enough credits. You need ${offer.creditCost} credits but only have ${memberBalance}.`,
      state,
    };
  }

  // 4. Max active bookings check (3)
  const activeBookings = state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked',
  );
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      message: `Booking limit reached: You can only hold ${MAX_ACTIVE_BOOKINGS} active bookings at a time.`,
      state,
    };
  }

  // 5. Time overlap check
  const overlapping = activeBookings.find(
    (b) => slot.startTime < b.endTime && slot.endTime > b.startTime,
  );
  if (overlapping) {
    return {
      ok: false,
      message: `Time conflict: This overlaps with your booked session '${overlapping.skillTitle}'.`,
      state,
    };
  }

  const bookingId = `SW-${state.nextBookingSeq}`;
  const mentor = state.members.find((m) => m.id === offer.mentorId);

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    skillTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    learnerId: memberId,
    slotId: slot.id,
    startTime: slot.startTime,
    endTime: slot.endTime,
    credits: offer.creditCost,
    status: 'Booked',
    createdAt: now,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    rating: null,
    feedback: null,
    ratedAt: null,
  };

  const ledgerEntry: LedgerEntry = {
    id: `led_${bookingId}_${now}`,
    memberId,
    type: 'Booking',
    amount: -offer.creditCost,
    bookingId,
    skillTitle: offer.title,
    note: `Booked session with ${mentor?.name ?? 'Mentor'}`,
    timestamp: now,
  };

  const nextOffers = state.offers.map((o) =>
    o.id !== offer.id
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== slot.id ? s : { ...s, bookedByBookingId: bookingId },
          ),
        },
  );

  const nextState: SkillSwapState = {
    ...state,
    nextBookingSeq: state.nextBookingSeq + 1,
    offers: nextOffers,
    bookings: [newBooking, ...state.bookings],
    ledger: [...state.ledger, ledgerEntry],
  };

  saveState(nextState);
  return {
    ok: true,
    message: `Booked! Confirmation ID: ${bookingId} (-${offer.creditCost} credits).`,
    data: newBooking,
    state: nextState,
  };
}

export function previewCancellationRefund(
  booking: Booking,
  now: number = Date.now(),
): { hoursRemaining: number; isFullRefund: boolean; refundAmount: number } {
  const msRemaining = booking.startTime - now;
  const hoursRemaining = msRemaining / (60 * 60 * 1000);
  const isFullRefund = msRemaining >= TWO_HOURS_MS;
  const refundAmount = isFullRefund ? booking.credits : Math.floor(booking.credits / 2);
  return { hoursRemaining, isFullRefund, refundAmount };
}

export function cancelBooking(
  state: SkillSwapState,
  params: { memberId: string; bookingId: string },
  now: number = Date.now(),
): EngineResult<{ refundAmount: number }> {
  const { memberId, bookingId } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }
  if (booking.learnerId !== memberId) {
    return { ok: false, message: 'You can only cancel your own bookings.', state };
  }
  if (booking.status === 'Completed') {
    return { ok: false, message: 'Cannot cancel a Completed session.', state };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, message: 'This session is already cancelled.', state };
  }

  const { isFullRefund, refundAmount } = previewCancellationRefund(booking, now);

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId
      ? b
      : {
          ...b,
          status: 'Cancelled' as const,
          cancelledAt: now,
          refundAmount,
        },
  );

  // Free the slot immediately so it reappears as open in the Marketplace
  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          slots: o.slots.map((s) =>
            s.id !== booking.slotId ? s : { ...s, bookedByBookingId: null },
          ),
        },
  );

  const refundEntry: LedgerEntry = {
    id: `led_refund_${bookingId}_${now}`,
    memberId,
    type: 'Refund',
    amount: refundAmount,
    bookingId,
    skillTitle: booking.skillTitle,
    note: isFullRefund
      ? `Full refund (>= 2h before start): +${refundAmount} credits`
      : `Late cancel (< 2h before start): 50% rounded down = +${refundAmount} credits`,
    timestamp: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
    ledger: [...state.ledger, refundEntry],
  };

  saveState(nextState);
  return {
    ok: true,
    message: `Session ${bookingId} cancelled. ${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded to your wallet.`,
    data: { refundAmount },
    state: nextState,
  };
}

export function completeBooking(
  state: SkillSwapState,
  params: { mentorId: string; bookingId: string },
  now: number = Date.now(),
): EngineResult {
  const { mentorId, bookingId } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }
  if (booking.mentorId !== mentorId) {
    return { ok: false, message: 'Only the session mentor can mark it completed.', state };
  }
  if (booking.status === 'Cancelled') {
    return { ok: false, message: 'Cannot mark a Cancelled session as Completed.', state };
  }
  if (booking.status === 'Completed') {
    return { ok: false, message: 'This session is already marked as Completed.', state };
  }
  if (now < booking.startTime) {
    return { ok: false, message: 'Cannot mark completed before the session start time.', state };
  }

  const learner = state.members.find((m) => m.id === booking.learnerId);

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId ? b : { ...b, status: 'Completed' as const, completedAt: now },
  );

  const earningEntry: LedgerEntry = {
    id: `led_earn_${bookingId}_${now}`,
    memberId: mentorId,
    type: 'Earning',
    amount: booking.credits,
    bookingId,
    skillTitle: booking.skillTitle,
    note: `Completed session for ${learner?.name ?? 'Learner'}`,
    timestamp: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    bookings: nextBookings,
    ledger: [...state.ledger, earningEntry],
  };

  saveState(nextState);
  return {
    ok: true,
    message: `Session ${bookingId} marked Completed! +${booking.credits} credits added to your wallet.`,
    state: nextState,
  };
}

export function rateBooking(
  state: SkillSwapState,
  params: { memberId: string; bookingId: string; rating: number; feedback?: string },
  now: number = Date.now(),
): EngineResult {
  const { memberId, bookingId, rating, feedback } = params;
  const booking = state.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { ok: false, message: 'Booking not found.', state };
  }
  if (booking.learnerId !== memberId) {
    return { ok: false, message: 'Only the learner can rate this session.', state };
  }
  if (booking.status !== 'Completed') {
    return { ok: false, message: 'You can only rate a Completed session.', state };
  }
  if (booking.rating !== null) {
    return { ok: false, message: 'You have already rated this session.', state };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { ok: false, message: 'Rating must be a whole number from 1 to 5.', state };
  }

  const trimmedFeedback = feedback?.trim() ? feedback.trim() : null;

  const nextBookings = state.bookings.map((b) =>
    b.id !== bookingId
      ? b
      : { ...b, rating, feedback: trimmedFeedback, ratedAt: now },
  );

  const nextOffers = state.offers.map((o) =>
    o.id !== booking.offerId
      ? o
      : {
          ...o,
          ratingSum: o.ratingSum + rating,
          ratingCount: o.ratingCount + 1,
        },
  );

  const nextState: SkillSwapState = {
    ...state,
    offers: nextOffers,
    bookings: nextBookings,
  };

  saveState(nextState);
  return {
    ok: true,
    message: `Thanks for rating ${booking.skillTitle} (${rating}/5 ★)!`,
    state: nextState,
  };
}

export function createOffer(
  state: SkillSwapState,
  params: {
    mentorId: string;
    title: string;
    description?: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMins: 30 | 60;
    creditCost: number;
    slotStarts: number[];
  },
  now: number = Date.now(),
): EngineResult<SkillOffer> {
  const { mentorId, title, description, category, level, durationMins, creditCost, slotStarts } =
    params;

  const mentor = state.members.find((m) => m.id === mentorId);
  if (!mentor) {
    return { ok: false, message: 'Mentor not found.', state };
  }

  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    return { ok: false, message: 'Offer title cannot be empty.', state };
  }

  if (durationMins !== 30 && durationMins !== 60) {
    return { ok: false, message: 'Duration must be 30 or 60 minutes.', state };
  }

  if (!Number.isInteger(creditCost) || creditCost < 1 || creditCost > 5) {
    return { ok: false, message: 'Credit cost must be an integer between 1 and 5.', state };
  }

  if (!Array.isArray(slotStarts) || slotStarts.length === 0) {
    return { ok: false, message: 'Add at least one valid future time slot.', state };
  }

  const maxAllowed = now + 7 * DAY_MS;
  const uniqueStarts = new Set<number>();

  for (const start of slotStarts) {
    if (!Number.isFinite(start) || start <= now) {
      return { ok: false, message: 'All time slots must be in the future.', state };
    }
    if (start > maxAllowed) {
      return {
        ok: false,
        message: 'Time slots must be within the next 7 days.',
        state,
      };
    }
    if (uniqueStarts.has(start)) {
      return { ok: false, message: 'Duplicate time slots are not allowed.', state };
    }
    uniqueStarts.add(start);
  }

  const sortedStarts = Array.from(uniqueStarts).sort((a, b) => a - b);
  const offerId = `off_${mentorId}_${now}_${Math.floor(Math.random() * 1000)}`;

  const slots: TimeSlot[] = sortedStarts.map((startTime, idx) => ({
    id: `slot_${offerId}_${idx}`,
    startTime,
    endTime: startTime + durationMins * 60 * 1000,
    bookedByBookingId: null,
  }));

  const newOffer: SkillOffer = {
    id: offerId,
    mentorId,
    title: trimmedTitle,
    description:
      description?.trim() ||
      `Peer mentoring session on ${trimmedTitle} (${durationMins} mins, ${level}).`,
    category,
    level,
    durationMins,
    creditCost,
    ratingSum: 0,
    ratingCount: 0,
    slots,
    createdAt: now,
  };

  const nextState: SkillSwapState = {
    ...state,
    offers: [newOffer, ...state.offers],
  };

  saveState(nextState);
  return {
    ok: true,
    message: `Published "${trimmedTitle}" with ${slots.length} open slot${slots.length === 1 ? '' : 's'}.`,
    data: newOffer,
    state: nextState,
  };
}

export function getRecommendedOffers(
  state: SkillSwapState,
  memberId: string,
  now: number = Date.now(),
): SkillOffer[] {
  const bookedCategories = new Set<SkillCategory>(
    state.bookings
      .filter((b) => b.learnerId === memberId && b.status !== 'Cancelled')
      .map((b) => b.category),
  );

  const candidates = state.offers.filter(
    (o) => o.mentorId !== memberId && getOfferOpenSlotCount(o, now) > 0,
  );

  return candidates
    .slice()
    .sort((a, b) => {
      const aMatch = bookedCategories.has(a.category) ? 1 : 0;
      const bMatch = bookedCategories.has(b.category) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return getOfferAverageRating(b) - getOfferAverageRating(a);
    })
    .slice(0, 4);
}

export interface LeaderboardEntry {
  memberId: string;
  name: string;
  role: string;
  avatarInitials: string;
  avatarGradient: string;
  completedSessions: number;
  creditsEarned: number;
  averageRating: number;
  offerCount: number;
}

export function getMentorLeaderboard(state: SkillSwapState): LeaderboardEntry[] {
  return state.members
    .map((m) => {
      const completed = state.bookings.filter(
        (b) => b.mentorId === m.id && b.status === 'Completed',
      );
      const creditsEarned = state.ledger
        .filter((e) => e.memberId === m.id && e.type === 'Earning')
        .reduce((sum, e) => sum + e.amount, 0);
      const mentorOffers = state.offers.filter((o) => o.mentorId === m.id);
      const totalRatingSum = mentorOffers.reduce((s, o) => s + o.ratingSum, 0);
      const totalRatingCount = mentorOffers.reduce((s, o) => s + o.ratingCount, 0);
      const averageRating =
        totalRatingCount > 0 ? Number((totalRatingSum / totalRatingCount).toFixed(1)) : 0;

      return {
        memberId: m.id,
        name: m.name,
        role: m.role,
        avatarInitials: m.avatarInitials,
        avatarGradient: m.avatarGradient,
        completedSessions: completed.length,
        creditsEarned,
        averageRating,
        offerCount: mentorOffers.length,
      };
    })
    .sort((a, b) => {
      if (b.completedSessions !== a.completedSessions) {
        return b.completedSessions - a.completedSessions;
      }
      if (b.averageRating !== a.averageRating) {
        return b.averageRating - a.averageRating;
      }
      return b.creditsEarned - a.creditsEarned;
    });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportMemberLedgerCsv(state: SkillSwapState, memberId: string): string {
  const rows = getMemberLedgerWithRunningBalance(state, memberId);
  const header = [
    'Date & Time',
    'Type',
    'Amount',
    'Running Balance',
    'Booking ID',
    'Skill / Description',
    'Note',
  ];

  const lines = [
    header.map(escapeCsvCell).join(','),
    ...rows.map((r) =>
      [
        new Date(r.timestamp).toISOString(),
        r.type,
        r.amount >= 0 ? `+${r.amount}` : `${r.amount}`,
        r.runningBalance,
        r.bookingId ?? '—',
        r.skillTitle,
        r.note,
      ]
        .map(escapeCsvCell)
        .join(','),
    ),
  ];

  return lines.join('\n');
}
