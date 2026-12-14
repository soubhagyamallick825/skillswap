export type SkillCategory =
  | 'Coding & AI'
  | 'Design & Video'
  | 'Music'
  | 'Languages'
  | 'Academics'
  | 'Productivity';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType = 'Starting Credit' | 'Booking' | 'Refund' | 'Earning';

export interface Member {
  id: string;
  name: string;
  role: string;
  avatarInitials: string;
  avatarGradient: string;
  major: string;
}

export interface TimeSlot {
  id: string;
  startTime: number; // epoch ms
  endTime: number; // epoch ms
  bookedByBookingId: string | null;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMins: 30 | 60;
  creditCost: number; // 1..5
  ratingSum: number;
  ratingCount: number;
  slots: TimeSlot[];
  createdAt: number;
}

export interface Booking {
  id: string; // e.g., SW-1001
  offerId: string;
  skillTitle: string;
  category: SkillCategory;
  mentorId: string;
  learnerId: string;
  slotId: string;
  startTime: number;
  endTime: number;
  credits: number;
  status: BookingStatus;
  createdAt: number;
  completedAt: number | null;
  cancelledAt: number | null;
  refundAmount: number | null;
  rating: number | null; // 1..5
  feedback: string | null;
  ratedAt: number | null;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amount: number; // +10 for starting credit, negative for Booking, positive/zero for Refund, positive for Earning
  bookingId: string | null;
  skillTitle: string;
  note: string;
  timestamp: number;
}

export interface SkillSwapState {
  version: number;
  activeMemberId: string;
  nextBookingSeq: number;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
}

export interface EngineResult<T = unknown> {
  ok: boolean;
  message: string;
  data?: T;
  state: SkillSwapState;
}
