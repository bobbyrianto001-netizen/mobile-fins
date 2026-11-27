import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import type { Budget, ExpenseCategory } from '../types';
import { useFinancial } from '../context/FinancialContext';
import { formatRupiah, parseRupiahInput } from '../utils/formatters';

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBudget?: Budget | null;
}

const CATEGORIES: ExpenseCategory[] = [
  'Makanan',
  'Transportasi',
  'Belanja',
  'Tagihan',
  'Pendidikan',
  'Kesehatan',
  'Hiburan',
  'Cicilan',
  'Rumah Tangga',
  'Lainnya'
];

export const AddBudgetModal: React.FC<AddBudgetModalProps> = ({
  isOpen,
  onClose,
  editingBudget
}) => {
  const { addBudget, updateBudget } = useFinancial();

  const [category, setCategory] = useState<ExpenseCategory>('Makanan');
  const [month, setMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });
  const [limitAmountRaw, setLimitAmountRaw] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingBudget) {
      setCategory(editingBudget.category);
      setMonth(editingBudget.month);
      setLimitAmountRaw(editingBudget.limitAmount.toString());
    } else {
      setCategory('Makanan');
      const d = new Date();
      setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
      setLimitAmountRaw('');
    }
    setError(null);
  }, [editingBudget, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const limit = parseRupiahInput(limitAmountRaw);
    if (!limit || limit <= 0) {
      setError('Harap masukkan nominal batas anggaran.');
      return;
    }

    if (editingBudget) {
      updateBudget({
        ...editingBudget,
        category,
        month,
        limitAmount: limit
      });
    } else {
      addBudget({
        category,
        month,
        limitAmount: limit
      });
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0B132B] border border-slate-800 shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <h2 className="text-base font-bold text-slate-100">
            {editingBudget ? 'Edit Anggaran Kategori' : 'Buat Anggaran Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Pilih Kategori</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ExpenseCategory)}
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Bulan Anggaran</label>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Batas Maksimal Pengeluaran (IDR)</label>
            <div className="relative rounded-xl bg-slate-900 border border-slate-700/80 p-3 focus-within:border-emerald-500 flex items-center">
              <span className="text-sm font-bold text-slate-400 mr-2">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={limitAmountRaw ? formatRupiah(parseRupiahInput(limitAmountRaw), false) : ''}
                onChange={(e) => setLimitAmountRaw(e.target.value)}
                placeholder="0"
                className="w-full bg-transparent text-lg font-bold text-white outline-none"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            {editingBudget ? 'Simpan Anggaran' : 'Tetapkan Anggaran'}
          </button>
        </form>
      </div>
    </div>
  );
};
