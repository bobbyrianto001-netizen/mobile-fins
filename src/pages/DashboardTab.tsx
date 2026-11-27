import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Plus,
  TrendingUp,
  TrendingDown,
  Wallet,
  Building2,
  ChevronRight,
  Eye,
  EyeOff,
  Sparkles
} from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';
import { AccountCard } from '../components/AccountCard';
import { CashFlowChart } from '../components/CashFlowChart';
import { formatRupiah, formatRelativeDate } from '../utils/formatters';
import type { Transaction, FinancialAccount, TransactionType } from '../types';

interface DashboardTabProps {
  onOpenTransactionModal: (type: TransactionType) => void;
  onOpenAddAccountModal: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onSelectAccount: (acc: FinancialAccount) => void;
  onGoToTransactions: () => void;
  onGoToAccounts: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  onOpenTransactionModal,
  onOpenAddAccountModal,
  onSelectTransaction,
  onSelectAccount,
  onGoToTransactions,
  onGoToAccounts
}) => {
  const {
    accounts,
    transactions,
    totalBalance,
    thisMonthIncome,
    thisMonthExpense,
    netCashFlow,
    balanceGrowthPercentage,
    hideBalances,
    setHideBalances
  } = useFinancial();

  const isNetPositive = netCashFlow >= 0;
  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-6 pb-24">
      {/* 1. Main Net Worth & Cashflow Hero Card */}
      <div className="relative rounded-3xl p-6 bg-gradient-to-br from-[#0F172A] via-[#0A1128] to-[#1E293B] border border-slate-800 shadow-2xl overflow-hidden glow-navy">
        {/* Ambient Glows */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-emerald-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />

        {/* Top: Total Saldo Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <Sparkles className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Total Seluruh Saldo
            </span>
          </div>

          <button
            type="button"
            onClick={() => setHideBalances((prev) => !prev)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 text-[11px] font-medium text-slate-300 hover:text-white border border-slate-700/60"
          >
            {hideBalances ? <EyeOff className="w-3.5 h-3.5 text-emerald-400" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hideBalances ? 'Tampilkan' : 'Sembunyikan'}</span>
          </button>
        </div>

        {/* Big Balance Amount */}
        <div className="relative z-10 mt-3 flex items-baseline justify-between flex-wrap gap-2">
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {hideBalances ? '••••••••••••' : formatRupiah(totalBalance)}
          </h2>

          {/* Balance Growth % Badge vs Last Month */}
          <div
            className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
              balanceGrowthPercentage >= 0
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
            }`}
          >
            {balanceGrowthPercentage >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" />
            )}
            <span>
              {balanceGrowthPercentage >= 0 ? '+' : ''}
              {balanceGrowthPercentage}% vs bln lalu
            </span>
          </div>
        </div>

        {/* Sub Income, Expense & Net Difference Grid */}
        <div className="relative z-10 mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-3 gap-2 text-left">
          {/* Income this month */}
          <div className="bg-slate-900/60 p-2.5 rounded-2xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block font-medium">Pemasukan</span>
            <span className="text-xs sm:text-sm font-bold text-emerald-400 truncate block mt-0.5">
              {hideBalances ? '••••••' : `+${formatRupiah(thisMonthIncome)}`}
            </span>
          </div>

          {/* Expense this month */}
          <div className="bg-slate-900/60 p-2.5 rounded-2xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block font-medium">Pengeluaran</span>
            <span className="text-xs sm:text-sm font-bold text-rose-400 truncate block mt-0.5">
              {hideBalances ? '••••••' : `-${formatRupiah(thisMonthExpense)}`}
            </span>
          </div>

          {/* Net Cashflow (Selisih) */}
          <div className="bg-slate-900/60 p-2.5 rounded-2xl border border-slate-800/80">
            <span className="text-[10px] text-slate-400 block font-medium">Selisih Arus Kas</span>
            <span
              className={`text-xs sm:text-sm font-bold truncate block mt-0.5 ${
                isNetPositive ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {hideBalances ? '••••••' : formatRupiah(netCashFlow)}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Quick Action Buttons Grid */}
      <div className="grid grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => onOpenTransactionModal('income')}
          className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 shadow-md group transition-all"
        >
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
            <ArrowDownLeft className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-[11px] font-semibold text-slate-200">Pemasukan</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenTransactionModal('expense')}
          className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 shadow-md group transition-all"
        >
          <div className="w-10 h-10 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
            <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-[11px] font-semibold text-slate-200">Pengeluaran</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenTransactionModal('transfer')}
          className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 shadow-md group transition-all"
        >
          <div className="w-10 h-10 rounded-2xl bg-blue-500/15 text-blue-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
            <ArrowLeftRight className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-[11px] font-semibold text-slate-200">Transfer</span>
        </button>

        <button
          type="button"
          onClick={onOpenAddAccountModal}
          className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 shadow-md group transition-all"
        >
          <div className="w-10 h-10 rounded-2xl bg-purple-500/15 text-purple-400 flex items-center justify-center mb-1.5 group-hover:scale-110 transition-transform">
            <Building2 className="w-5 h-5 stroke-[2.5]" />
          </div>
          <span className="text-[11px] font-semibold text-slate-200">Akun Baru</span>
        </button>
      </div>

      {/* 3. Akun Saya Horizontal Carousel */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-100">Rekening & E-Wallet</h3>
            <span className="text-[11px] text-slate-500">({accounts.length})</span>
          </div>
          <button
            type="button"
            onClick={onGoToAccounts}
            className="flex items-center gap-0.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            Lihat Semua <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Carousel Container */}
        <div className="flex items-center gap-3.5 overflow-x-auto no-scrollbar py-2 -mx-4 px-4">
          {accounts.map((acc) => (
            <AccountCard
              key={acc.id}
              account={acc}
              hideBalance={hideBalances}
              onSelect={onSelectAccount}
              onEdit={onSelectAccount}
            />
          ))}

          {/* Add Account Card Button at end of carousel */}
          <div
            onClick={onOpenAddAccountModal}
            className="w-48 shrink-0 h-44 rounded-3xl p-5 border-2 border-dashed border-slate-700 hover:border-emerald-500/70 bg-slate-900/40 hover:bg-slate-900/80 transition-all flex flex-col items-center justify-center text-center cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-slate-200">Tambah Akun</span>
            <span className="text-[10px] text-slate-400 mt-0.5">Bank atau E-Wallet</span>
          </div>
        </div>
      </div>

      {/* 4. Monthly Cash Flow Chart */}
      <CashFlowChart transactions={transactions} />

      {/* 5. Transaksi Terbaru */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-sm font-bold text-slate-100">Transaksi Terbaru</h3>
          <button
            type="button"
            onClick={onGoToTransactions}
            className="flex items-center gap-0.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
          >
            Semua Transaksi <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 divide-y divide-slate-800/80 overflow-hidden shadow-xl">
          {recentTransactions.length === 0 ? (
            <div className="py-8 text-center text-slate-400 text-xs">
              Belum ada transaksi yang dicatat.
            </div>
          ) : (
            recentTransactions.map((tx) => {
              const isInc = tx.type === 'income';
              const isExp = tx.type === 'expense';
              const isTrf = tx.type === 'transfer';
              const sourceAcc = accounts.find((a) => a.id === tx.sourceAccount);

              return (
                <div
                  key={tx.id}
                  onClick={() => onSelectTransaction(tx)}
                  className="p-3.5 flex items-center justify-between hover:bg-slate-850/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        isInc
                          ? 'bg-emerald-500/15 text-emerald-400'
                          : isExp
                          ? 'bg-rose-500/15 text-rose-400'
                          : 'bg-blue-500/15 text-blue-400'
                      }`}
                    >
                      {isInc && <ArrowDownLeft className="w-5 h-5 stroke-[2.5]" />}
                      {isExp && <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />}
                      {isTrf && <ArrowLeftRight className="w-5 h-5 stroke-[2.5]" />}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-100 group-hover:text-emerald-300 transition-colors">
                        {tx.note || tx.category}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {sourceAcc?.name || 'Akun'} • {formatRelativeDate(tx.date)}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`text-xs sm:text-sm font-bold block ${
                        isInc ? 'text-emerald-400' : isExp ? 'text-rose-400' : 'text-blue-400'
                      }`}
                    >
                      {isInc ? '+' : isExp ? '-' : '⇄'}{' '}
                      {hideBalances ? '••••••' : formatRupiah(tx.amount)}
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase">{tx.category}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
