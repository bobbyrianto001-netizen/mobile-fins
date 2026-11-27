import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  Calendar,
  X,
  Plus
} from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';
import type { Transaction, TransactionType } from '../types';
import { formatRupiah, formatIndoDate, formatRelativeDate } from '../utils/formatters';

interface TransactionsTabProps {
  onSelectTransaction: (tx: Transaction) => void;
  onOpenAddModal: () => void;
  filterAccountId?: string | null;
}

export const TransactionsTab: React.FC<TransactionsTabProps> = ({
  onSelectTransaction,
  onOpenAddModal,
  filterAccountId: initialFilterAccountId
}) => {
  const { transactions, accounts, hideBalances } = useFinancial();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | TransactionType>('all');
  const [selectedAccount, setSelectedAccount] = useState<string>(initialFilterAccountId || 'all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [dateRange, setDateRange] = useState<'all' | 'this_month' | 'last_7_days' | 'custom'>('this_month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // All distinct categories
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => set.add(t.category));
    return Array.from(set).sort();
  }, [transactions]);

  // Filter logic
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // 1. Search query
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesNote = (t.note || '').toLowerCase().includes(query);
        const matchesCat = t.category.toLowerCase().includes(query);
        const matchesSource = (t.sourceName || '').toLowerCase().includes(query);
        const matchesAmount = t.amount.toString().includes(query);
        if (!matchesNote && !matchesCat && !matchesSource && !matchesAmount) {
          return false;
        }
      }

      // 2. Type filter
      if (selectedType !== 'all' && t.type !== selectedType) {
        return false;
      }

      // 3. Account filter
      if (selectedAccount !== 'all') {
        const isMatch = t.sourceAccount === selectedAccount || t.destinationAccount === selectedAccount;
        if (!isMatch) return false;
      }

      // 4. Category filter
      if (selectedCategory !== 'all' && t.category !== selectedCategory) {
        return false;
      }

      // 5. Date filter
      const now = new Date();
      if (dateRange === 'this_month') {
        const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        if (!t.date.startsWith(currentMonthPrefix)) return false;
      } else if (dateRange === 'last_7_days') {
        const tDate = new Date(t.date).getTime();
        const sevenDaysAgo = now.getTime() - 7 * 86400000;
        if (tDate < sevenDaysAgo) return false;
      } else if (dateRange === 'custom') {
        if (startDate && t.date < startDate) return false;
        if (endDate && t.date > endDate) return false;
      }

      return true;
    });
  }, [
    transactions,
    searchQuery,
    selectedType,
    selectedAccount,
    selectedCategory,
    dateRange,
    startDate,
    endDate
  ]);

  // Group by Date for visually grouped display
  const groupedTransactions = useMemo(() => {
    const map = new Map<string, Transaction[]>();
    filteredTransactions.forEach((tx) => {
      const group = map.get(tx.date) || [];
      group.push(tx);
      map.set(tx.date, group);
    });
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [filteredTransactions]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedType('all');
    setSelectedAccount('all');
    setSelectedCategory('all');
    setDateRange('this_month');
    setStartDate('');
    setEndDate('');
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Top Search Bar & Filter Toggle */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <div className="flex-1 relative flex items-center rounded-2xl bg-slate-900 border border-slate-800 px-3 py-2.5 shadow-md focus-within:border-emerald-500 transition-colors">
            <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari transaksi, catatan, nominal..."
              className="w-full bg-transparent text-xs text-slate-100 outline-none placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 hover:text-white ml-1"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((prev) => !prev)}
            className={`p-2.5 rounded-2xl border transition-colors flex items-center justify-center shrink-0 ${
              showFilters || selectedType !== 'all' || selectedAccount !== 'all' || selectedCategory !== 'all'
                ? 'bg-emerald-600/20 text-emerald-400 border-emerald-500/40'
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
            }`}
            title="Filter Riwayat"
          >
            <Filter className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Chips Type Row */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <button
            type="button"
            onClick={() => setSelectedType('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedType === 'all'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            Semua
          </button>
          <button
            type="button"
            onClick={() => setSelectedType('income')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
              selectedType === 'income'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            <ArrowDownLeft className="w-3 h-3 text-emerald-400" />
            Pemasukan
          </button>
          <button
            type="button"
            onClick={() => setSelectedType('expense')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
              selectedType === 'expense'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            <ArrowUpRight className="w-3 h-3 text-rose-400" />
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => setSelectedType('transfer')}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1 ${
              selectedType === 'transfer'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            <ArrowLeftRight className="w-3 h-3 text-blue-400" />
            Transfer
          </button>
        </div>

        {/* Expanded Filters Drawer */}
        {showFilters && (
          <div className="p-4 rounded-2xl bg-slate-900/95 border border-slate-800 space-y-3 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">Filter Tambahan</span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] text-emerald-400 hover:underline"
              >
                Reset Filter
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {/* Account Filter */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-medium">Rekening / E-Wallet</label>
                <select
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 p-2 text-xs text-slate-200 outline-none"
                >
                  <option value="all">Semua Rekening</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category Filter */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-medium">Kategori</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-xl bg-slate-800 border border-slate-700 p-2 text-xs text-slate-200 outline-none"
                >
                  <option value="all">Semua Kategori</option>
                  {allCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date Range Filter */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-slate-400 font-medium">Rentang Waktu</label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'this_month', label: 'Bulan Ini' },
                  { id: 'last_7_days', label: '7 Hari' },
                  { id: 'all', label: 'Semua' },
                  { id: 'custom', label: 'Kustom' }
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDateRange(d.id as any)}
                    className={`py-1.5 rounded-lg text-[11px] font-semibold transition-colors ${
                      dateRange === d.id
                        ? 'bg-slate-700 text-white font-bold'
                        : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              {dateRange === 'custom' && (
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="rounded-xl bg-slate-800 border border-slate-700 p-2 text-xs text-slate-200"
                  />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="rounded-xl bg-slate-800 border border-slate-700 p-2 text-xs text-slate-200"
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Summary of Filtered Items */}
      <div className="flex items-center justify-between px-1 text-xs text-slate-400">
        <span>Menampilkan {filteredTransactions.length} transaksi</span>
        <button
          type="button"
          onClick={onOpenAddModal}
          className="flex items-center gap-1 text-emerald-400 font-bold hover:text-emerald-300"
        >
          <Plus className="w-3.5 h-3.5" /> Tambah
        </button>
      </div>

      {/* Transaction List Grouped by Date */}
      <div className="space-y-4">
        {groupedTransactions.length === 0 ? (
          <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-12 text-center text-slate-400 space-y-2">
            <p className="text-sm font-semibold text-slate-300">Tidak ada transaksi ditemukan.</p>
            <p className="text-xs text-slate-500">
              Coba sesuaikan kata kunci pencarian atau bersihkan filter.
            </p>
          </div>
        ) : (
          groupedTransactions.map(([dateKey, txList]) => (
            <div key={dateKey} className="space-y-2">
              {/* Date Header */}
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  {formatRelativeDate(dateKey)}
                </span>
                <span className="text-[11px] text-slate-500">
                  {formatIndoDate(dateKey)}
                </span>
              </div>

              {/* Transactions in this Date */}
              <div className="rounded-2xl bg-slate-900/80 border border-slate-800 divide-y divide-slate-800/80 overflow-hidden shadow-lg">
                {txList.map((tx) => {
                  const isInc = tx.type === 'income';
                  const isExp = tx.type === 'expense';
                  const isTrf = tx.type === 'transfer';
                  const sourceAcc = accounts.find((a) => a.id === tx.sourceAccount);
                  const destAcc = tx.destinationAccount
                    ? accounts.find((a) => a.id === tx.destinationAccount)
                    : null;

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
                            {isTrf
                              ? `${sourceAcc?.name} -> ${destAcc?.name}`
                              : sourceAcc?.name || 'Akun'}
                            {tx.time ? ` • ${tx.time}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span
                          className={`text-xs sm:text-sm font-bold block ${
                            isInc
                              ? 'text-emerald-400'
                              : isExp
                              ? 'text-rose-400'
                              : 'text-blue-400'
                          }`}
                        >
                          {isInc ? '+' : isExp ? '-' : '⇄'}{' '}
                          {hideBalances ? '••••••' : formatRupiah(tx.amount)}
                        </span>
                        <span className="text-[10px] text-slate-500 uppercase font-medium">
                          {tx.category}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
