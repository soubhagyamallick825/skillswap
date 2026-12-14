import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  User,
  X,
  ArrowRight,
  Trash2,
} from 'lucide-react';
import type { Member, SkillOffer, SkillSwapState } from '../types/skillswap';
import { getOfferAverageRating, getOfferOpenSlotCount } from '../engine/skillSwapEngine';

interface AiDoubtSolverProps {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  onSelectOffer: (offer: SkillOffer) => void;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  recommendedOfferId?: string;
}

const QUICK_PROMPTS = [
  'Explain React hooks simply',
  'How does the 2-hour refund rule work?',
  'Check my credits & active bookings',
  'Recommend a mentor for me',
];

function generateDoubtResponse(
  query: string,
  state: SkillSwapState,
  activeMember: Member,
  activeBalance: number,
): { text: string; recommendedOfferId?: string } {
  const q = query.toLowerCase();
  const now = Date.now();
  const openOffers = state.offers.filter(
    (o) => o.mentorId !== activeMember.id && getOfferOpenSlotCount(o, now) > 0,
  );

  const findBestOffer = (keywords: string[]) =>
    openOffers.find((o) =>
      keywords.some(
        (kw) =>
          o.title.toLowerCase().includes(kw) ||
          o.description.toLowerCase().includes(kw) ||
          o.category.toLowerCase().includes(kw),
      ),
    );

  // 1. Personal wallet / bookings / status check
  if (
    q.includes('my credit') ||
    q.includes('balance') ||
    q.includes('my booking') ||
    q.includes('status')
  ) {
    const activeBookings = state.bookings.filter(
      (b) => b.learnerId === activeMember.id && b.status === 'Booked',
    );
    const completed = state.bookings.filter(
      (b) => b.learnerId === activeMember.id && b.status === 'Completed',
    );
    return {
      text:
        `Hi ${activeMember.name.split(' ')[0]}! Here is your live SkillSwap snapshot:\n` +
        `• Credit Balance: ${activeBalance} credits (strictly reconciled from your ledger)\n` +
        `• Active Bookings: ${activeBookings.length} / 3 max\n` +
        `• Completed Sessions: ${completed.length}\n\n` +
        (activeBookings.length > 0
          ? `Next up: "${activeBookings[0].skillTitle}" (${activeBookings[0].id}).`
          : `You have 0 active bookings — ready to book a session in the Marketplace!`),
    };
  }

  // 2. Cancellation & 2-hour refund rule
  if (q.includes('refund') || q.includes('cancel') || q.includes('2-hour') || q.includes('2 hour')) {
    return {
      text:
        `SkillSwap uses the 2-Hour Cancellation Rule:\n` +
        `• ≥ 2 hours before start: 100% full refund (e.g., 3 cr → +3 cr).\n` +
        `• < 2 hours before start: 50% refund, rounded down (e.g., 3 cr → Math.floor(3/2) = +1 cr).\n\n` +
        `Cancelling immediately frees the slot so other students can book it, and records a Refund entry in your Credit Wallet.`,
    };
  }

  // 3. Booking blocks / rules
  if (q.includes('block') || q.includes('limit') || q.includes('overlap') || q.includes('rule')) {
    return {
      text:
        `All 5 booking protections are enforced atomically:\n` +
        `1. No self-booking your own offer.\n` +
        `2. No past or already-taken slots.\n` +
        `3. Sufficient credits required (1–5 cr).\n` +
        `4. Maximum 3 active 'Booked' sessions per learner.\n` +
        `5. No overlapping session times.`,
    };
  }

  // 4. React / TypeScript / Coding doubts
  if (q.includes('react') || q.includes('hook') || q.includes('useeffect') || q.includes('typescript')) {
    const match = findBestOffer(['react', 'typescript', 'coding']);
    return {
      text:
        `Quick React Hooks breakdown:\n` +
        `• useState: stores reactive UI state that triggers re-renders.\n` +
        `• useEffect: syncs with external systems (APIs, timers, DOM). Always return a cleanup function for listeners/timers and list exact dependencies.\n` +
        `• Rule of thumb: derive computed values during render instead of storing duplicate state.\n\n` +
        (match
          ? `Want 1-on-1 help? "${match.title}" has ${getOfferOpenSlotCount(match, now)} open slots for ${match.creditCost} cr.`
          : ''),
      recommendedOfferId: match?.id,
    };
  }

  // 5. Python / AI / RAG / SQL
  if (q.includes('python') || q.includes('rag') || q.includes('ai') || q.includes('sql')) {
    const match = findBestOffer(['python', 'rag', 'sql', 'coding']);
    return {
      text:
        `AI & Data Tip:\n` +
        `• For RAG pipelines, chunk documents cleanly (300–500 tokens with overlap), embed both chunks and queries, and ground the LLM prompt with strict citations.\n` +
        `• For SQL analytics, use CTEs + window functions (ROW_NUMBER(), PARTITION BY) to avoid expensive self-joins.\n\n` +
        (match
          ? `Recommended mentor session: "${match.title}" (${match.creditCost} cr).`
          : ''),
      recommendedOfferId: match?.id,
    };
  }

  // 6. Design / Figma / Video
  if (q.includes('figma') || q.includes('design') || q.includes('ui') || q.includes('bento')) {
    const match = findBestOffer(['figma', 'bento', 'design', 'video']);
    return {
      text:
        `UI/UX Design Tip:\n` +
        `• Use an 8px spacing grid and Auto Layout in Figma so components resize responsively.\n` +
        `• Keep high contrast (≥ 4.5:1) between text and card surfaces, and limit accent colors to 2–3 tokens.\n\n` +
        (match
          ? `Check out "${match.title}" (${match.creditCost} cr, ★ ${getOfferAverageRating(match)}).`
          : ''),
      recommendedOfferId: match?.id,
    };
  }

  // 7. Math / Stats / Probability / Linear Algebra
  if (
    q.includes('math') ||
    q.includes('bayes') ||
    q.includes('prob') ||
    q.includes('eigen') ||
    q.includes('algebra') ||
    q.includes('calc')
  ) {
    const match = findBestOffer(['probability', 'bayes', 'linear', 'academics']);
    return {
      text:
        `Math Intuition:\n` +
        `• Bayes' Theorem updates your prior belief P(A) with new evidence: P(A|B) = P(B|A)·P(A) / P(B).\n` +
        `• Eigenvectors are directions that only scale (never rotate) when a matrix transformation is applied.\n\n` +
        (match
          ? `Book Meera Joshi's "${match.title}" (${match.creditCost} cr) for step-by-step exam prep!`
          : ''),
      recommendedOfferId: match?.id,
    };
  }

  // 8. Music / Guitar / Ableton
  if (q.includes('guitar') || q.includes('chord') || q.includes('music') || q.includes('ableton')) {
    const match = findBestOffer(['guitar', 'ableton', 'music']);
    return {
      text:
        `Music & Production Tip:\n` +
        `• High-pass non-bass tracks around 90–120 Hz to clear mud from your mix.\n` +
        `• For Neo-Soul guitar, swap standard bar chords for maj7, m9, and 13th shell voicings.\n\n` +
        (match ? `Recommended: "${match.title}" (${match.creditCost} cr).` : ''),
      recommendedOfferId: match?.id,
    };
  }

  // 9. Recommend a mentor / generic fallback
  const topOffer = openOffers
    .slice()
    .sort((a, b) => getOfferAverageRating(b) - getOfferAverageRating(a))[0];

  return {
    text:
      `Great question! I can help you with:\n` +
      `• Subject doubts (React, Python/AI, SQL, Figma, Probability, Linear Algebra, Music)\n` +
      `• SkillSwap rules (2-hour refunds, booking limits, ledger reconciliation)\n\n` +
      (topOffer
        ? `Top-rated open session right now: "${topOffer.title}" (★ ${getOfferAverageRating(topOffer)}, ${topOffer.creditCost} cr).`
        : `Explore the Marketplace to find a peer mentor!`),
    recommendedOfferId: topOffer?.id,
  };
}

export function AiDoubtSolver({
  state,
  activeMember,
  activeBalance,
  onSelectOffer,
}: AiDoubtSolverProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hey ${activeMember.name.split(' ')[0]}! I'm the SkillSwap AI Doubt Solver. Ask me any coding, design, math, or music doubt—or ask about your credits & booking rules!`,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  const offerMap = useMemo(() => {
    const map = new Map<string, SkillOffer>();
    for (const o of state.offers) map.set(o.id, o);
    return map;
  }, [state.offers]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, typing, open]);

  const sendPrompt = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || typing) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    setTimeout(() => {
      const reply = generateDoubtResponse(trimmed, state, activeMember, activeBalance);
      const botMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: reply.text,
        recommendedOfferId: reply.recommendedOfferId,
      };
      setMessages((prev) => [...prev, botMsg]);
      setTyping(false);
    }, 380);
  };

  return (
    <>
      {/* Floating Launcher Button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open AI Doubt Solver"
          className="fixed bottom-20 md:bottom-6 left-4 sm:left-6 z-40 inline-flex items-center gap-2.5 rounded-full border border-cyan-400/40 bg-gradient-to-r from-cyan-500 via-purple-500 to-indigo-500 px-4 py-3 text-sm font-bold text-white shadow-xl shadow-cyan-500/25 hover:scale-105 active:scale-95 transition-transform"
        >
          <Bot className="h-5 w-5" />
          <span>AI Doubt Solver</span>
          <span className="flex h-2 w-2 rounded-full bg-lime-300 animate-ping" />
        </button>
      )}

      {/* Interactive Chat Drawer */}
      {open && (
        <aside
          aria-label="AI Doubt Solver"
          className="fixed bottom-20 md:bottom-6 left-4 sm:left-6 z-50 w-[calc(100%-2rem)] max-w-md rounded-3xl border border-slate-200 dark:border-white/15 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-2xl shadow-2xl flex flex-col overflow-hidden max-h-[75vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 px-4 py-3.5 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-lime-500/10">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-purple-500 text-slate-950">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  AI Doubt Solver
                  <Sparkles className="h-3.5 w-3.5 text-cyan-500 dark:text-cyan-400" />
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Instant study help &amp; mentor matching
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setMessages([
                    {
                      id: `welcome_${Date.now()}`,
                      role: 'assistant',
                      text: `Chat cleared! Ask me any study doubt or SkillSwap question, ${activeMember.name.split(' ')[0]}.`,
                    },
                  ])
                }
                title="Clear chat"
                aria-label="Clear chat"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-white"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI Doubt Solver"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((m) => {
              const recOffer = m.recommendedOfferId ? offerMap.get(m.recommendedOfferId) : null;
              return (
                <div
                  key={m.id}
                  className={`flex gap-2.5 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.role === 'assistant' && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 mt-0.5">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                      m.role === 'user'
                        ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white font-medium'
                        : 'border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.04] text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {m.text}

                    {recOffer && (
                      <button
                        type="button"
                        onClick={() => {
                          onSelectOffer(recOffer);
                          setOpen(false);
                        }}
                        className="mt-2.5 w-full flex items-center justify-between gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/15 px-3 py-2 text-left text-xs font-bold text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/25 transition-colors"
                      >
                        <span className="truncate">Book: {recOffer.title}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </button>
                    )}
                  </div>

                  {m.role === 'user' && (
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-purple-500/15 text-purple-600 dark:text-purple-400 mt-0.5">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {typing && (
              <div className="flex items-center gap-2 text-xs text-slate-400 px-2">
                <Bot className="h-4 w-4 text-cyan-400 animate-pulse" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 pb-2 flex gap-1.5 overflow-x-auto">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendPrompt(qp)}
                className="shrink-0 rounded-full border border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:border-cyan-400/50 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="border-t border-slate-200 dark:border-white/10 p-3 flex items-center gap-2"
          >
            <input
              type="text"
              aria-label="Ask a doubt"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a study doubt or SkillSwap rule..."
              className="flex-1 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#090D16] px-3.5 py-2 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send doubt"
              disabled={!input.trim() || typing}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-40 transition-colors"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
