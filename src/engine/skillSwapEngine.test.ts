import { beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  getMemberWalletSummary,
  getOfferAverageRating,
  getOfferOpenSlotCount,
  loadState,
  rateBooking,
  resetDemoData,
} from './skillSwapEngine';

const HOUR = 60 * 60 * 1000;
const BASE_NOW = new Date('2026-12-14T10:00:00Z').getTime();

function createMockStorage(): Storage {
  let store: Record<string, string> = {};
  return {
    get length() {
      return Object.keys(store).length;
    },
    clear() {
      store = {};
    },
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    key(index: number) {
      return Object.keys(store)[index] ?? null;
    },
    removeItem(key: string) {
      delete store[key];
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
  };
}

describe('skillSwapEngine', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: createMockStorage(),
      writable: true,
      configurable: true,
    });
  });

  it('initializes with reconciled wallets and Aarav at 10 credits & 0 learner bookings', () => {
    const state = resetDemoData(BASE_NOW);
    expect(getMemberBalance(state, 'mem_aarav')).toBe(10);
    expect(
      state.bookings.filter((b) => b.learnerId === 'mem_aarav' && b.status === 'Booked'),
    ).toHaveLength(0);

    for (const m of state.members) {
      const summary = getMemberWalletSummary(state, m.id);
      expect(summary.isReconciled).toBe(true);
      expect(summary.balance).toBe(summary.startingCredits + summary.movementSum);
    }
  });

  it('1. Books a 3-credit session with 10 credits -> balance becomes 7 + ledger entry', () => {
    const state = resetDemoData(BASE_NOW);
    const res = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_zoya_figma', slotId: 'slot_zoya_figma_1' },
      BASE_NOW,
    );

    expect(res.ok).toBe(true);
    expect(res.data?.id).toMatch(/^SW-\d+$/);
    expect(getMemberBalance(res.state, 'mem_aarav')).toBe(7);

    const aaravLedger = res.state.ledger.filter(
      (l) => l.memberId === 'mem_aarav' && l.type === 'Booking',
    );
    expect(aaravLedger).toHaveLength(1);
    expect(aaravLedger[0].amount).toBe(-3);
    expect(aaravLedger[0].bookingId).toBe(res.data?.id);
  });

  it('2. Blocks booking a 5-credit session when member only has 4 credits', () => {
    let state = resetDemoData(BASE_NOW);
    // Spend 4 + 2 = 6 credits -> 4 remaining
    state = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_meera_sql', slotId: 'slot_meera_sql_1' },
      BASE_NOW,
    ).state;
    state = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_ananya_resume', slotId: 'slot_ananya_res_1' },
      BASE_NOW,
    ).state;
    expect(getMemberBalance(state, 'mem_aarav')).toBe(4);

    // Attempt 5-credit session
    const res = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_meera_linalg', slotId: 'slot_meera_la_1' },
      BASE_NOW,
    );
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/Not enough credits/i);
    expect(getMemberBalance(res.state, 'mem_aarav')).toBe(4);
  });

  it('3. Blocks self-booking own skill offer', () => {
    const state = resetDemoData(BASE_NOW);
    const res = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_aarav_react', slotId: 'slot_aarav_react_1' },
      BASE_NOW,
    );
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/cannot book your own/i);
  });

  it('4. Blocks booking an already-taken slot and a past slot', () => {
    const state = resetDemoData(BASE_NOW);

    // Already taken slot (SW-1004 by Rohan on off_zoya_motion)
    const takenRes = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_zoya_motion', slotId: 'slot_zoya_motion_full' },
      BASE_NOW,
    );
    expect(takenRes.ok).toBe(false);
    expect(takenRes.message).toMatch(/already booked/i);

    // Past slot (slot_zoya_figma_expired is BASE_NOW - 3h)
    const pastRes = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_zoya_figma', slotId: 'slot_zoya_figma_expired' },
      BASE_NOW,
    );
    expect(pastRes.ok).toBe(false);
    expect(pastRes.message).toMatch(/past/i);
  });

  it('5. Blocks a 4th booking when learner already holds 3 active bookings', () => {
    let state = resetDemoData(BASE_NOW);
    state = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_rohan_japanese', slotId: 'slot_rohan_jp_1' },
      BASE_NOW,
    ).state;
    state = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_rohan_pitch', slotId: 'slot_rohan_pitch_1' },
      BASE_NOW,
    ).state;
    state = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_kabir_ableton', slotId: 'slot_kabir_ableton_1' },
      BASE_NOW,
    ).state;

    const fourthRes = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_ananya_notion', slotId: 'slot_ananya_notion_2' },
      BASE_NOW,
    );
    expect(fourthRes.ok).toBe(false);
    expect(fourthRes.message).toMatch(/limit reached/i);
  });

  it('6. Blocks booking two sessions at overlapping times', () => {
    let state = resetDemoData(BASE_NOW);
    // Create two offers with overlapping slots at BASE_NOW + 15h
    const slotTime = BASE_NOW + 15 * HOUR;
    state = createOffer(
      state,
      {
        mentorId: 'mem_zoya',
        title: 'Overlap Test A',
        category: 'Design & Video',
        level: 'Beginner',
        durationMins: 60,
        creditCost: 1,
        slotStarts: [slotTime],
      },
      BASE_NOW,
    ).state;
    const offerA = state.offers[0];

    state = createOffer(
      state,
      {
        mentorId: 'mem_kabir',
        title: 'Overlap Test B',
        category: 'Music',
        level: 'Beginner',
        durationMins: 60,
        creditCost: 1,
        slotStarts: [slotTime + 30 * 60 * 1000], // overlaps by 30 mins
      },
      BASE_NOW,
    ).state;
    const offerB = state.offers[0];

    state = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: offerA.id, slotId: offerA.slots[0].id },
      BASE_NOW,
    ).state;

    const overlapRes = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: offerB.id, slotId: offerB.slots[0].id },
      BASE_NOW,
    );
    expect(overlapRes.ok).toBe(false);
    expect(overlapRes.message).toMatch(/Time conflict/i);
  });

  it('7. Cancel >= 2 hours before start (5h before, cost 3) -> full refund of 3 + slot reopens', () => {
    const state = resetDemoData(BASE_NOW);
    // Zoya has SW-1003 starting at BASE_NOW + 6h, cost 3, balance currently 1
    expect(getMemberBalance(state, 'mem_zoya')).toBe(1);

    const res = cancelBooking(state, { memberId: 'mem_zoya', bookingId: 'SW-1003' }, BASE_NOW);
    expect(res.ok).toBe(true);
    expect(res.data?.refundAmount).toBe(3);
    expect(getMemberBalance(res.state, 'mem_zoya')).toBe(4);

    // Slot reopened
    const offer = res.state.offers.find((o) => o.id === 'off_meera_stats')!;
    const slot = offer.slots.find((s) => s.id === 'slot_meera_stats_6h')!;
    expect(slot.bookedByBookingId).toBeNull();
    expect(getOfferOpenSlotCount(offer, BASE_NOW)).toBe(3);
  });

  it('8. Cancel < 2 hours before start (45m before, cost 3) -> 50% rounded down = 1 + slot reopens', () => {
    const state = resetDemoData(BASE_NOW);
    // Zoya has SW-1002 starting at BASE_NOW + 45m, cost 3, balance 1
    const res = cancelBooking(state, { memberId: 'mem_zoya', bookingId: 'SW-1002' }, BASE_NOW);
    expect(res.ok).toBe(true);
    expect(res.data?.refundAmount).toBe(1);
    expect(getMemberBalance(res.state, 'mem_zoya')).toBe(2);

    const offer = res.state.offers.find((o) => o.id === 'off_kabir_guitar')!;
    const slot = offer.slots.find((s) => s.id === 'slot_kabir_guitar_45m')!;
    expect(slot.bookedByBookingId).toBeNull();
  });

  it('9. Blocks cancelling a Completed session', () => {
    const state = resetDemoData(BASE_NOW);
    // SW-1005 is Completed (learner Ananya)
    const res = cancelBooking(state, { memberId: 'mem_ananya', bookingId: 'SW-1005' }, BASE_NOW);
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/Completed/i);
  });

  it('10. Blocks mentor from completing a session before start time', () => {
    const state = resetDemoData(BASE_NOW);
    // SW-1002 mentor Kabir, starts at BASE_NOW + 45m
    const res = completeBooking(state, { mentorId: 'mem_kabir', bookingId: 'SW-1002' }, BASE_NOW);
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/before the session start time/i);
  });

  it('11. Mentor completes session after start time -> wallet increases + Earning ledger entry added', () => {
    const state = resetDemoData(BASE_NOW);
    // SW-1001 mentor Aarav, started 1h ago, cost 3
    expect(getMemberBalance(state, 'mem_aarav')).toBe(10);
    const res = completeBooking(state, { mentorId: 'mem_aarav', bookingId: 'SW-1001' }, BASE_NOW);
    expect(res.ok).toBe(true);
    expect(getMemberBalance(res.state, 'mem_aarav')).toBe(13);

    const earnEntry = res.state.ledger.find(
      (l) => l.memberId === 'mem_aarav' && l.type === 'Earning' && l.bookingId === 'SW-1001',
    );
    expect(earnEntry).toBeDefined();
    expect(earnEntry?.amount).toBe(3);
  });

  it('12. Blocks mentor from completing a Cancelled session', () => {
    let state = resetDemoData(BASE_NOW);
    state = cancelBooking(state, { memberId: 'mem_zoya', bookingId: 'SW-1003' }, BASE_NOW).state;
    const res = completeBooking(
      state,
      { mentorId: 'mem_meera', bookingId: 'SW-1003' },
      BASE_NOW + 7 * HOUR,
    );
    expect(res.ok).toBe(false);
    expect(res.message).toMatch(/Cancelled/i);
  });

  it('13. Rate completed session once -> average rating updates; second rating is blocked', () => {
    let state = resetDemoData(BASE_NOW);
    // Complete SW-1001 first
    state = completeBooking(state, { mentorId: 'mem_aarav', bookingId: 'SW-1001' }, BASE_NOW).state;

    const beforeOffer = state.offers.find((o) => o.id === 'off_aarav_react')!;
    expect(beforeOffer.ratingSum).toBe(24);
    expect(beforeOffer.ratingCount).toBe(5);
    expect(getOfferAverageRating(beforeOffer)).toBe(4.8);

    // Rate once with 2 stars -> sum 26, count 6 -> 4.3
    const firstRate = rateBooking(
      state,
      { memberId: 'mem_zoya', bookingId: 'SW-1001', rating: 2, feedback: 'Good session' },
      BASE_NOW,
    );
    expect(firstRate.ok).toBe(true);
    const afterOffer = firstRate.state.offers.find((o) => o.id === 'off_aarav_react')!;
    expect(afterOffer.ratingSum).toBe(26);
    expect(afterOffer.ratingCount).toBe(6);
    expect(getOfferAverageRating(afterOffer)).toBe(4.3);

    // Second rating blocked
    const secondRate = rateBooking(
      firstRate.state,
      { memberId: 'mem_zoya', bookingId: 'SW-1001', rating: 5 },
      BASE_NOW,
    );
    expect(secondRate.ok).toBe(false);
    expect(secondRate.message).toMatch(/already rated/i);
  });

  it('14. Rejects creating an offer with no time slot, invalid credits, or empty title', () => {
    const state = resetDemoData(BASE_NOW);

    const noSlots = createOffer(
      state,
      {
        mentorId: 'mem_aarav',
        title: 'Docker Basics',
        category: 'Coding & AI',
        level: 'Beginner',
        durationMins: 30,
        creditCost: 2,
        slotStarts: [],
      },
      BASE_NOW,
    );
    expect(noSlots.ok).toBe(false);

    const badCredits = createOffer(
      state,
      {
        mentorId: 'mem_aarav',
        title: 'Docker Basics',
        category: 'Coding & AI',
        level: 'Beginner',
        durationMins: 30,
        creditCost: 6,
        slotStarts: [BASE_NOW + 5 * HOUR],
      },
      BASE_NOW,
    );
    expect(badCredits.ok).toBe(false);

    const emptyTitle = createOffer(
      state,
      {
        mentorId: 'mem_aarav',
        title: '   ',
        category: 'Coding & AI',
        level: 'Beginner',
        durationMins: 30,
        creditCost: 2,
        slotStarts: [BASE_NOW + 5 * HOUR],
      },
      BASE_NOW,
    );
    expect(emptyTitle.ok).toBe(false);
  });

  it('15. localStorage serialization & reload retains all balances, bookings, ratings, and offers with exact ledger reconciliation', () => {
    let state = resetDemoData(BASE_NOW);
    state = bookSession(
      state,
      { memberId: 'mem_aarav', offerId: 'off_rohan_japanese', slotId: 'slot_rohan_jp_1' },
      BASE_NOW,
    ).state;
    state = completeBooking(state, { mentorId: 'mem_aarav', bookingId: 'SW-1001' }, BASE_NOW).state;
    state = rateBooking(
      state,
      { memberId: 'mem_zoya', bookingId: 'SW-1001', rating: 5 },
      BASE_NOW,
    ).state;

    // Reload from localStorage
    expect(globalThis.localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    const reloaded = loadState(BASE_NOW);

    expect(getMemberBalance(reloaded, 'mem_aarav')).toBe(12); // 10 - 1 + 3
    expect(reloaded.bookings.find((b) => b.id === 'SW-1001')?.rating).toBe(5);

    for (const m of reloaded.members) {
      const summary = getMemberWalletSummary(reloaded, m.id);
      expect(summary.isReconciled).toBe(true);
    }
  });
});
