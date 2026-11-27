import React, { useState } from 'react';
import { X, PiggyBank, Check, AlertCircle } from 'lucide-react';
import type { SavingsGoal } from '../types';
import { useFinancial } from '../context/FinancialContext';
import { formatRupiah, parseRupiahInput } from '../utils/formatters';

interface DepositGoalModalProps {
  goal: SavingsGoal | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DepositGoalModal: React.FC<DepositGoalModalProps> = ({
  goal,
  isOpen,
  onClose
}) => {
  const { accounts, depositToGoal } = useFinancial();
  const [sourceAccountId, setSourceAccountId] = useState<string>(accounts[0]?.id || '');
  const [amountRaw, setAmountRaw] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !goal) return null;

  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const amount = parseRupiahInput(amountRaw);
    if (!amount || amount <= 0) {
      setError('Harap masukkan nominal setoran tabungan.');
      return;
    }

    if (!sourceAccountId) {
      setError('Harap pilih rekening sumber dana.');
      return;
    }

    const res = depositToGoal(goal.id, sourceAccountId, amount);
    if (!res.success) {
      setError(res.message || 'Gagal menyetor ke target tabungan.');
      return;
    }

    setAmountRaw('');
    onClose();
  };

  const addQuickVal = (val: number) => {
    const cur = parseRupiahInput(amountRaw);
    setAmountRaw((cur + val).toString());
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0B132B] border border-slate-800 shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-full bg-emerald-500/20 text-emerald-400">
              <PiggyBank className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-100">Setor ke Tabungan</h2>
              <p className="text-[11px] text-slate-400">{goal.name}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Target Info Pill */}
          <div className="p-3 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase">Sisa yang Dibutuhkan</span>
              <span className="font-bold text-emerald-400">{formatRupiah(remaining)}</span>
            </div>
            <button
              type="button"
              onClick={() => setAmountRaw(remaining.toString())}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-semibold text-[11px] border border-emerald-500/30"
            >
              Isi Semua Sisa
            </button>
          </div>

          {/* Source Account */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Pilih Rekening Sumber Dana</label>
            <select
              value={sourceAccountId}
              onChange={(e) => setSourceAccountId(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name} - Saldo: {formatRupiah(acc.currentBalance)}
                </option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Nominal Setoran (IDR)</label>
            <div className="relative rounded-xl bg-slate-900 border border-slate-700/80 p-3 focus-within:border-emerald-500 flex items-center">
              <span className="text-sm font-bold text-slate-400 mr-2">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={amountRaw ? formatRupiah(parseRupiahInput(amountRaw), false) : ''}
                onChange={(e) => setAmountRaw(e.target.value)}
                placeholder="0"
                className="w-full bg-transparent text-xl font-extrabold text-white outline-none"
              />
            </div>

            {/* Quick chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
              {[50000, 100000, 250000, 500000, 1000000].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => addQuickVal(v)}
                  className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold border border-slate-700 whitespace-nowrap"
                >
                  +{formatRupiah(v)}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            Setor Tabungan Sekarang
          </button>
        </form>
      </div>
    </div>
  );
};
