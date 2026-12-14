# SkillSwap — Peer Skill Exchange & Time-Credit Platform

> **Teach one hour. Learn one hour. Keep every credit honest.**  
> **Roll No:** `2601040011`

SkillSwap is a responsive, zero-sign-in peer-to-peer skill exchange and time-credit web application built with **React 19 + TypeScript + Vite + Tailwind CSS + Lucide Icons**.

---

## Completed Features

### Core Modules
1. **Skill Marketplace (`src/components/MarketplaceView.tsx`):**
   - 15 pre-seeded fictional skill offers across 6 categories (`Coding & AI`, `Design & Video`, `Music`, `Languages`, `Academics`, `Productivity`).
   - Combined real-time **search** (by skill title or mentor name), **category filter**, **level filter**, and **sorting** (Rating High→Low, Cost Low→High, Cost High→Low).
   - Clear **`Fully Booked`** disabled state (when 0 open future slots remain) and **`Your Offer`** self-booking guard.
2. **Credit Wallet (`src/components/WalletView.tsx`):**
   - Starts every member with **10 credits** (`Initial Sign-Up Grant`).
   - Displays live balance, **Reconciliation Status Badge** (`✓ Verified`), KPI cards (Starting, Spent, Refunded, Earned), and a complete newest-first **Transaction Ledger** with running balances.
3. **Session Booking & Strict Validation (`src/components/SlotPickerModal.tsx`):**
   - Interactive 7-day slot picker marking `Available`, `Booked`, and `Past` slots (1 learner per slot).
   - Enforces all 5 booking blocks with clear human-readable errors:
     1. Self-booking block
     2. Unavailable / past slot block
     3. Insufficient credits block
     4. Max 3 active bookings block
     5. Time-overlap block
   - Generates unique Booking IDs (`SW-1006`, etc.) and deducts credits immediately.
4. **My Sessions (`src/components/MySessionsView.tsx`):**
   - Tracks learner bookings (`Booked`, `Completed`, `Cancelled`).
   - **2-Hour Cancellation Rule** with real-time refund preview modal: `>= 2h` before start → 100% full refund; `< 2h` before start → `Math.floor(cost * 0.5)` (50% rounded down). Reopens the slot immediately.
   - One-time **1–5 Star Rating** + optional feedback on `Completed` sessions, immediately recalculating the offer's average rating and permanently locking re-rating.
5. **Mentor Desk (`src/components/MentorDeskView.tsx`):**
   - Validated **Create Offer Form** with dynamic 7-day time-slot builder (rejects empty titles, invalid credit costs, or 0/past/duplicate slots).
   - **Incoming Bookings** sorted chronologically by start time (earliest first).
   - **Mark Completed** allowed only on `Booked` sessions at/after `startTime`, crediting the mentor's wallet with an `Earning` ledger entry.

### Bonus Enhancements
- **✨ Smart Recommendations** strip in Marketplace based on member's booked categories & ratings.
- **7-Day Calendar View** toggle in My Sessions.
- **Export Ledger (CSV)** download in Credit Wallet.
- **Top Mentors Leaderboard** (`src/components/LeaderboardView.tsx`) with top-3 podium badges.
- **Gen-Z Dark Mode (Default) + Crisp Light Mode** toggle, **Demo Member Switcher** (6 fictional students), **Reset Demo Data** confirmation modal, and **Toast Notification System**.

---

## Architecture & Ledger Reconciliation (Viva Reference)

- **Single Source of Truth (`src/engine/skillSwapEngine.ts`):**  
  All state mutations (`bookSession`, `cancelBooking`, `completeBooking`, `rateBooking`, `createOffer`, `resetDemoData`) are pure atomic transitions persisted to `localStorage` (`skillswap_state_v1`).
- **Ledger-Derived Balance:**  
  Wallet balances are **never stored or mutated independently**. Every member's balance is computed dynamically via:
  ```ts
  balance = 10 + sum(ledgerEntries.filter(e => e.type !== 'Starting Credit').map(e => e.amount))
  ```
  Because every booking (`-cost`), refund (`+refund`), and mentor completion (`+cost`) appends an immutable `LedgerEntry`, the wallet and ledger can never disagree.
- **Dynamic Relative Timestamps (`src/engine/seedData.ts`):**  
  All seed slots and pre-seeded sessions are generated relative to `Date.now()` on fresh initialization or demo reset, ensuring time-sensitive checks (past slots, `< 2h` vs `>= 2h` cancellations, pre-start vs post-start mentor completions) always work in real time.

---

## Local Development & Testing

```bash
npm install
npm run dev      # Start Vite dev server
npm test         # Run all 16 Vitest engine tests
npm run build    # Type-check and build production bundle
```

## Deployment (Vercel / Netlify)

- **Vercel:** `vercel.json` is configured with SPA rewrites to `/index.html`. Connect the repo or run `npx vercel --prod` (Build command: `npm run build`, Output directory: `dist`).
- **Netlify:** `public/_redirects` is included (`/* /index.html 200`). Deploy `dist/` with build command `npm run build`.
- Opens directly with **zero sign-in required**.
