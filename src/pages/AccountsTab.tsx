import React, { useState, useMemo } from 'react';
import {
  Wallet,
  Building2,
  Banknote,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  ShieldCheck,
  ChevronRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';
import type { FinancialAccount, AccountCategory } from '../types';
import { formatRupiah, BANK_METAS } from '../utils/formatters';

interface AccountsTabProps {
  onOpenAddAccountModal: (account?: FinancialAccount) => void;
  onFilterTransactionsByAccount: (accountId: string) => void;
}

export const AccountsTab: React.FC<AccountsTabProps> = ({
  onOpenAddAccountModal,
  onFilterTransactionsByAccount
}) => {
  const { accounts, totalBalance, deleteAccount, hideBalances } = useFinancial();

  const [activeCategory, setActiveCategory] = useState<'all' | AccountCategory>('all');
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filteredAccounts = useMemo(() => {
    if (activeCategory === 'all') return accounts;
    return accounts.filter((a) => a.category === activeCategory);
  }, [accounts, activeCategory]);

  const handleDelete = (id: string) => {
    setDeleteError(null);
    const res = deleteAccount(id);
    if (!res.success) {
      setDeleteError(res.message || 'Gagal menghapus akun.');
    }
  };

  return (
    <div className="space-y-5 pb-24">
      {/* Top Total Net Worth Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0F172A] to-[#1E293B] border border-slate-800 shadow-xl space-y-2 relative overflow-hidden">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-emerald-500/15 text-emerald-400">
              <Wallet className="w-4 h-4" />
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Total Saldo Semua Akun
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenAddAccountModal()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md"
          >
            <Plus className="w-3.5 h-3.5" />
            Tambah Akun
          </button>
        </div>

        <p className="text-3xl font-extrabold text-white tracking-tight pt-1">
          {hideBalances ? '••••••••••••' : formatRupiah(totalBalance)}
        </p>

        <p className="text-xs text-slate-400">
          Terdistribusi pada {accounts.length} rekening bank, e-wallet, dan uang tunai.
        </p>
      </div>

      {deleteError && (
        <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{deleteError}</span>
        </div>
      )}

      {/* Category Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {[
          { id: 'all', label: 'Semua Akun' },
          { id: 'bank', label: 'Bank Nasional' },
          { id: 'ewallet', label: 'E-Wallet' },
          { id: 'cash', label: 'Uang Tunai' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveCategory(tab.id as any);
              setDeleteError(null);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              activeCategory === tab.id
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Account Cards List */}
      <div className="space-y-3.5">
        {filteredAccounts.map((acc) => {
          const meta = BANK_METAS[acc.type] || BANK_METAS.bank_other;

          return (
            <div
              key={acc.id}
              className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4 hover:border-slate-700 transition-all"
            >
              {/* Top Row: Institution Short Code & Actions */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center font-black text-xs text-white uppercase tracking-wider bg-gradient-to-tr ${meta.gradient} shadow-md`}
                  >
                    {meta.shortCode}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{acc.name}</h3>
                    <p className="text-xs text-slate-400">
                      {acc.bankName} • {acc.accountHolder}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onOpenAddAccountModal(acc)}
                    className="p-2 rounded-xl text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition-colors"
                    title="Edit Informasi Akun"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(acc.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
                    title="Hapus Akun"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Middle Row: Balances & Account Number */}
              <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    Saldo Saat Ini
                  </span>
                  <p className="text-lg font-extrabold text-emerald-400 mt-0.5">
                    {hideBalances ? '••••••••' : formatRupiah(acc.currentBalance)}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">
                    No. Rekening / ID
                  </span>
                  <p className="text-xs font-mono text-slate-300 mt-0.5">
                    {acc.accountNumber || 'Uang Tunai'}
                  </p>
                </div>
              </div>

              {/* Bottom Actions: View Transaction History for this Account */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-500">
                  Saldo Awal: {formatRupiah(acc.initialBalance)}
                  {acc.allowNegativeBalance && ' • Izinkan Negatif'}
                </span>

                <button
                  type="button"
                  onClick={() => onFilterTransactionsByAccount(acc.id)}
                  className="flex items-center gap-1 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  Riwayat Transaksi <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
