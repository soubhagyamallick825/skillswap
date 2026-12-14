import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Download,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { Member, SkillSwapState } from '../types/skillswap';
import {
  exportMemberLedgerCsv,
  getMemberLedgerWithRunningBalance,
  getMemberWalletSummary,
} from '../engine/skillSwapEngine';
import { formatDateTime } from '../utils/formatters';

interface WalletViewProps {
  state: SkillSwapState;
  activeMember: Member;
  onNotifySuccess: (msg: string) => void;
}

export function WalletView({ state, activeMember, onNotifySuccess }: WalletViewProps) {
  const summary = getMemberWalletSummary(state, activeMember.id);
  const rows = getMemberLedgerWithRunningBalance(state, activeMember.id);

  const handleExportCsv = () => {
    const csv = exportMemberLedgerCsv(state, activeMember.id);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeName = activeMember.name.toLowerCase().replace(/\s+/g, '-');
    link.href = url;
    link.download = `skillswap-ledger-${safeName}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotifySuccess(`Exported ${rows.length} ledger entries to CSV.`);
  };

  return (
    <div className="space-y-6">
      {/* Wallet Hero + Reconciliation */}
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-gradient-to-br from-white via-slate-50 to-lime-50/40 dark:from-[#111827] dark:via-[#0F172A] dark:to-[#111D1E] p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-lime-500/40 bg-lime-500/10 px-3 py-1 text-xs font-bold text-lime-700 dark:text-lime-300">
              <ShieldCheck className="h-4 w-4" />
              {summary.isReconciled
                ? `✓ Verified: ${summary.startingCredits} starting + (${
                    summary.movementSum >= 0 ? `+${summary.movementSum}` : summary.movementSum
                  }) ledger sum = ${summary.balance}`
                : 'Ledger Mismatch'}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              {activeMember.name}&apos;s Credit Wallet
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Every credit movement appends an immutable ledger entry. Balance is computed
              exclusively from the ledger.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="rounded-2xl border border-cyan-500/30 bg-white/90 dark:bg-[#090D16]/80 px-6 py-4 text-left sm:text-right">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Current Balance
              </div>
              <div className="mt-1 flex items-center gap-2 font-mono text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white">
                <Coins className="h-7 w-7 text-lime-500 dark:text-lime-400" />
                {summary.balance}
                <span className="text-base font-normal text-slate-400">cr</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 dark:border-white/15 bg-white dark:bg-white/5 px-4 py-3 text-sm font-semibold text-slate-800 dark:text-white hover:border-cyan-400/50 hover:text-cyan-600 dark:hover:text-cyan-300 transition-colors"
            >
              <Download className="h-4 w-4" />
              Export Ledger (CSV)
            </button>
          </div>
        </div>

        {/* 4 Summary KPIs */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-cyan-500" />
              Starting Credits
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white">
              +{summary.startingCredits}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <ArrowUpRight className="h-3.5 w-3.5 text-rose-500" />
              Total Spent
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-rose-600 dark:text-rose-400">
              -{summary.totalSpent}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <RefreshCw className="h-3.5 w-3.5 text-purple-500" />
              Total Refunded
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-purple-600 dark:text-purple-400">
              +{summary.totalRefunded}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white/80 dark:bg-white/[0.03] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <ArrowDownLeft className="h-3.5 w-3.5 text-lime-500" />
              Total Earned
            </div>
            <div className="mt-1.5 font-mono text-2xl font-bold text-lime-600 dark:text-lime-400">
              +{summary.totalEarned}
            </div>
          </div>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="rounded-3xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#111827]/85 overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/[0.08] px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Transaction Ledger
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Newest entries first • {rows.length} total entries
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-600 dark:text-lime-400">
            <CheckCircle2 className="h-4 w-4" />
            Immutable
          </span>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-white/[0.06] text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-white/[0.02]">
                <th className="px-6 py-3.5">Date &amp; Time</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Booking &amp; Skill</th>
                <th className="px-6 py-3.5 text-right">Amount</th>
                <th className="px-6 py-3.5 text-right">Running Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05] text-sm">
              {rows.map((row) => {
                const badgeClass =
                  row.type === 'Starting Credit'
                    ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30'
                    : row.type === 'Booking'
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
                      : row.type === 'Refund'
                        ? 'bg-purple-500/15 text-purple-700 dark:text-purple-300 border-purple-500/30'
                        : 'bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/30';

                return (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-6 py-4 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDateTime(row.timestamp)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeClass}`}
                      >
                        {row.type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {row.bookingId && (
                          <span className="rounded-lg bg-slate-100 dark:bg-white/10 px-2 py-0.5 font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                            {row.bookingId}
                          </span>
                        )}
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {row.skillTitle}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{row.note}</p>
                    </td>
                    <td
                      className={`px-6 py-4 text-right font-mono font-bold whitespace-nowrap ${
                        row.amount > 0
                          ? 'text-lime-600 dark:text-lime-400'
                          : row.amount < 0
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {row.amount > 0 ? `+${row.amount}` : row.amount} cr
                    </td>
                    <td className="px-6 py-4 text-right font-mono font-bold text-slate-900 dark:text-white whitespace-nowrap">
                      {row.runningBalance} cr
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden divide-y divide-slate-100 dark:divide-white/[0.06]">
          {rows.map((row) => (
            <div key={row.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {row.type}
                </span>
                <span
                  className={`font-mono text-sm font-bold ${
                    row.amount > 0
                      ? 'text-lime-600 dark:text-lime-400'
                      : row.amount < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-500'
                  }`}
                >
                  {row.amount > 0 ? `+${row.amount}` : row.amount} cr
                </span>
              </div>
              <div className="font-semibold text-sm text-slate-900 dark:text-white">
                {row.bookingId ? `${row.bookingId} • ` : ''}
                {row.skillTitle}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{row.note}</p>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
                <span>{formatDateTime(row.timestamp)}</span>
                <span className="text-slate-700 dark:text-slate-200 font-bold">
                  Bal: {row.runningBalance} cr
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
