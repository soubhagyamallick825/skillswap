import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  getMemberBalance,
  loadState,
  rateBooking,
  resetDemoData,
  setActiveMember,
} from './engine/skillSwapEngine';
import type { SkillCategory, SkillLevel, SkillSwapState } from './types/skillswap';
import { Navbar, type NavTab } from './components/Navbar';
import { MarketplaceView } from './components/MarketplaceView';
import { WalletView } from './components/WalletView';
import { MySessionsView } from './components/MySessionsView';
import { MentorDeskView } from './components/MentorDeskView';
import { LeaderboardView } from './components/LeaderboardView';
import { SlotPickerModal } from './components/SlotPickerModal';
import { ResetModal } from './components/ResetModal';
import { ToastContainer, type ToastItem } from './components/ToastContainer';
import { InteractiveBackground } from './components/InteractiveBackground';
import { AiDoubtSolver } from './components/AiDoubtSolver';
import { ROLL_NUMBER } from './utils/formatters';

export function App() {
  const [state, setState] = useState<SkillSwapState>(() => loadState());
  const [activeTab, setActiveTab] = useState<NavTab>('marketplace');
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const pushToast = useCallback((type: ToastItem['type'], message: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const activeMember = useMemo(
    () => state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0],
    [state.members, state.activeMemberId],
  );

  const activeBalance = useMemo(
    () => getMemberBalance(state, activeMember.id),
    [state, activeMember.id],
  );

  const selectedOffer = useMemo(
    () => state.offers.find((o) => o.id === selectedOfferId) ?? null,
    [state.offers, selectedOfferId],
  );

  const selectedMentor = useMemo(
    () =>
      selectedOffer
        ? state.members.find((m) => m.id === selectedOffer.mentorId)
        : undefined,
    [state.members, selectedOffer],
  );

  const handleSwitchMember = (memberId: string) => {
    const res = setActiveMember(state, memberId);
    setState(res.state);
    if (res.ok) {
      const switched = res.state.members.find((m) => m.id === memberId);
      pushToast('info', `Switched demo profile to ${switched?.name ?? 'Member'}.`);
    } else {
      pushToast('error', res.message);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetDemoData();
    setState(fresh);
    setSelectedOfferId(null);
    pushToast('success', 'Demo data restored to initial seed state.');
  };

  const handleBookSlot = (offerId: string, slotId: string) => {
    const res = bookSession(state, {
      memberId: activeMember.id,
      offerId,
      slotId,
    });
    setState(res.state);
    pushToast(res.ok ? 'success' : 'error', res.message);
    return res;
  };

  const handleCancelBooking = (bookingId: string) => {
    const res = cancelBooking(state, { memberId: activeMember.id, bookingId });
    setState(res.state);
    pushToast(res.ok ? 'success' : 'error', res.message);
  };

  const handleCompleteBooking = (bookingId: string) => {
    const res = completeBooking(state, { mentorId: activeMember.id, bookingId });
    setState(res.state);
    pushToast(res.ok ? 'success' : 'error', res.message);
  };

  const handleRateBooking = (bookingId: string, rating: number, feedback: string) => {
    const res = rateBooking(state, {
      memberId: activeMember.id,
      bookingId,
      rating,
      feedback,
    });
    setState(res.state);
    pushToast(res.ok ? 'success' : 'error', res.message);
  };

  const handleCreateOffer = (payload: {
    title: string;
    description: string;
    category: SkillCategory;
    level: SkillLevel;
    durationMins: 30 | 60;
    creditCost: number;
    slotStarts: number[];
  }) => {
    const res = createOffer(state, {
      mentorId: activeMember.id,
      ...payload,
    });
    setState(res.state);
    pushToast(res.ok ? 'success' : 'error', res.message);
    return res;
  };

  return (
    <div className="relative min-h-screen bg-[#F8FAFC] dark:bg-[#090D16] text-slate-900 dark:text-slate-100 transition-colors duration-200 flex flex-col">
      <InteractiveBackground darkMode={darkMode} />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        members={state.members}
        activeMember={activeMember}
        activeBalance={activeBalance}
        onSwitchMember={handleSwitchMember}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onOpenResetModal={() => setResetModalOpen(true)}
      />

      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {activeTab === 'marketplace' && (
          <MarketplaceView
            state={state}
            activeMember={activeMember}
            activeBalance={activeBalance}
            onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
            onNotifyError={(msg) => pushToast('error', msg)}
          />
        )}

        {activeTab === 'wallet' && (
          <WalletView
            state={state}
            activeMember={activeMember}
            onNotifySuccess={(msg) => pushToast('success', msg)}
          />
        )}

        {activeTab === 'sessions' && (
          <MySessionsView
            state={state}
            activeMember={activeMember}
            onCancelBooking={handleCancelBooking}
            onRateBooking={handleRateBooking}
            onGoToMarketplace={() => setActiveTab('marketplace')}
          />
        )}

        {activeTab === 'mentor' && (
          <MentorDeskView
            state={state}
            activeMember={activeMember}
            onCreateOffer={handleCreateOffer}
            onCompleteBooking={handleCompleteBooking}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView state={state} activeMemberId={activeMember.id} />
        )}
      </main>

      <footer className="hidden md:block border-t border-slate-200/80 dark:border-white/[0.06] py-5 text-xs text-slate-500 dark:text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="font-display font-bold text-slate-700 dark:text-slate-200">
              SkillSwap
            </span>
            <span>•</span>
            <span>Teach one hour. Learn one hour. Keep every credit honest.</span>
          </div>
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-0.5 font-mono text-[11px] font-bold text-cyan-700 dark:text-cyan-300">
            Roll No: {ROLL_NUMBER}
          </span>
        </div>
      </footer>
      </div>

      <SlotPickerModal
        key={selectedOffer?.id ?? 'closed'}
        offer={selectedOffer}
        mentor={selectedMentor}
        activeMember={activeMember}
        activeBalance={activeBalance}
        onClose={() => setSelectedOfferId(null)}
        onBookSlot={handleBookSlot}
        onGoToSessions={() => setActiveTab('sessions')}
      />

      <ResetModal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        onConfirm={handleResetDemo}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <AiDoubtSolver
        state={state}
        activeMember={activeMember}
        activeBalance={activeBalance}
        onSelectOffer={(offer) => setSelectedOfferId(offer.id)}
      />
    </div>
  );
}

export default App;
