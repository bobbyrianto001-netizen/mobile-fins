import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import type { SavingsGoal } from '../types';
import { useFinancial } from '../context/FinancialContext';
import { formatRupiah, parseRupiahInput } from '../utils/formatters';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingGoal?: SavingsGoal | null;
}

const GOAL_TEMPLATES = [
  { name: 'Dana Darurat', icon: 'shield', color: 'emerald' },
  { name: 'Beli Kendaraan', icon: 'car', color: 'blue' },
  { name: 'Beli Rumah / Properti', icon: 'home', color: 'amber' },
  { name: 'Liburan & Healing', icon: 'plane', color: 'sky' },
  { name: 'Modal Usaha / Bisnis', icon: 'briefcase', color: 'purple' },
  { name: 'Pendidikan & Kursus', icon: 'graduation', color: 'indigo' },
  { name: 'Gadget / Elektronik', icon: 'smartphone', color: 'rose' }
];

export const AddGoalModal: React.FC<AddGoalModalProps> = ({
  isOpen,
  onClose,
  editingGoal
}) => {
  const { addGoal, updateGoal } = useFinancial();

  const [name, setName] = useState('');
  const [targetAmountRaw, setTargetAmountRaw] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState('Tabungan');
  const [color, setColor] = useState('emerald');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingGoal) {
      setName(editingGoal.name);
      setTargetAmountRaw(editingGoal.targetAmount.toString());
      setDeadline(editingGoal.deadline);
      setCategory(editingGoal.category);
      setColor(editingGoal.color || 'emerald');
    } else {
      setName('');
      setTargetAmountRaw('');
      const defaultDate = new Date();
      defaultDate.setFullYear(defaultDate.getFullYear() + 1);
      setDeadline(defaultDate.toISOString().split('T')[0]);
      setCategory('Tabungan');
      setColor('emerald');
    }
    setError(null);
  }, [editingGoal, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Harap masukkan nama target tabungan.');
      return;
    }

    const target = parseRupiahInput(targetAmountRaw);
    if (!target || target <= 0) {
      setError('Harap masukkan nominal target yang valid.');
      return;
    }

    if (!deadline) {
      setError('Harap tentukan tenggat waktu pencapaian.');
      return;
    }

    if (editingGoal) {
      updateGoal({
        ...editingGoal,
        name: name.trim(),
        targetAmount: target,
        deadline,
        category,
        color
      });
    } else {
      addGoal({
        name: name.trim(),
        targetAmount: target,
        deadline,
        category,
        icon: 'target',
        color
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
            {editingGoal ? 'Edit Target Finansial' : 'Buat Target Tabungan Baru'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Template Chips */}
        {!editingGoal && (
          <div className="px-5 pt-3">
            <p className="text-[11px] font-medium text-slate-400 mb-2">Pilih Inspirasi Target:</p>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {GOAL_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.name}
                  type="button"
                  onClick={() => {
                    setName(tmpl.name);
                    setColor(tmpl.color);
                  }}
                  className="px-2.5 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs border border-slate-700 whitespace-nowrap transition-colors"
                >
                  {tmpl.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Nama Target Tabungan</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Dana Darurat, Beli Rumah, Liburan Jepang..."
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500 placeholder:text-slate-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Target Nominal (IDR)</label>
            <div className="relative rounded-xl bg-slate-900 border border-slate-700/80 p-3 focus-within:border-emerald-500 flex items-center">
              <span className="text-sm font-bold text-slate-400 mr-2">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={targetAmountRaw ? formatRupiah(parseRupiahInput(targetAmountRaw), false) : ''}
                onChange={(e) => setTargetAmountRaw(e.target.value)}
                placeholder="0"
                className="w-full bg-transparent text-lg font-bold text-white outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Tenggat Waktu Pencapaian</label>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500"
            />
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
            {editingGoal ? 'Simpan Perubahan' : 'Mulai Target Ini'}
          </button>
        </form>
      </div>
    </div>
  );
};
