import React, { useState, useMemo } from 'react';
import {
  Target,
  PiggyBank,
  Plus,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Calendar,
  Trash2,
  Edit2,
  ChevronRight,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';
import type { Budget, SavingsGoal } from '../types';
import { formatRupiah, formatIndoDate } from '../utils/formatters';

interface BudgetsGoalsTabProps {
  onOpenAddBudgetModal: (budget?: Budget) => void;
  onOpenAddGoalModal: (goal?: SavingsGoal) => void;
  onOpenDepositGoalModal: (goal: SavingsGoal) => void;
}

export const BudgetsGoalsTab: React.FC<BudgetsGoalsTabProps> = ({
  onOpenAddBudgetModal,
  onOpenAddGoalModal,
  onOpenDepositGoalModal
}) => {
  const { budgets, goals, transactions, deleteBudget, deleteGoal, hideBalances } = useFinancial();

  const [activeSubTab, setActiveSubTab] = useState<'budgets' | 'goals'>('budgets');

  const currentMonth = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  }, []);

  // Calculate actual spending per budget category
  const budgetsWithSpent = useMemo(() => {
    return budgets.map((b) => {
      const spent = transactions
        .filter((t) => t.type === 'expense' && t.category === b.category && t.date.startsWith(b.month))
        .reduce((sum, t) => sum + t.amount, 0);

      const percentage = b.limitAmount > 0 ? Math.round((spent / b.limitAmount) * 100) : 0;
      const remaining = b.limitAmount - spent;

      return {
        ...b,
        spentAmount: spent,
        percentage,
        remaining
      };
    });
  }, [budgets, transactions]);

  const totalBudgetLimit = budgetsWithSpent.reduce((a, b) => a + b.limitAmount, 0);
  const totalBudgetSpent = budgetsWithSpent.reduce((a, b) => a + b.spentAmount, 0);
  const totalBudgetRemaining = totalBudgetLimit - totalBudgetSpent;

  return (
    <div className="space-y-5 pb-24">
      {/* Subtab Switcher */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800">
        <button
          type="button"
          onClick={() => setActiveSubTab('budgets')}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'budgets'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Target className="w-4 h-4" />
          Anggaran Bulanan
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('goals')}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'goals'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <PiggyBank className="w-4 h-4" />
          Target Tabungan ({goals.length})
        </button>
      </div>

      {/* =========================================================================
          VIEW A: ANGGARAN BULANAN
      ========================================================================= */}
      {activeSubTab === 'budgets' && (
        <div className="space-y-4">
          {/* Header Summary Card */}
          <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 to-[#0A1128] border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Ringkasan Anggaran
                </span>
                <h3 className="text-base font-extrabold text-white mt-0.5">
                  Bulan {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => onOpenAddBudgetModal()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah
              </button>
            </div>

            {/* Total Budget Stats */}
            <div className="grid grid-cols-3 gap-2 text-left pt-2 border-t border-slate-800">
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">Total Batas</span>
                <span className="text-xs sm:text-sm font-bold text-white block mt-0.5 truncate">
                  {hideBalances ? '••••••' : formatRupiah(totalBudgetLimit)}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">Terpakai</span>
                <span className="text-xs sm:text-sm font-bold text-rose-400 block mt-0.5 truncate">
                  {hideBalances ? '••••••' : formatRupiah(totalBudgetSpent)}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">Sisa Kuota</span>
                <span
                  className={`text-xs sm:text-sm font-bold block mt-0.5 truncate ${
                    totalBudgetRemaining >= 0 ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {hideBalances ? '••••••' : formatRupiah(totalBudgetRemaining)}
                </span>
              </div>
            </div>
          </div>

          {/* Budget Categories List */}
          <div className="space-y-3">
            {budgetsWithSpent.length === 0 ? (
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-12 text-center text-slate-400 space-y-3">
                <Target className="w-10 h-10 mx-auto text-slate-600 stroke-1" />
                <p className="text-sm font-semibold text-slate-300">Belum ada anggaran kategori diatur.</p>
                <p className="text-xs text-slate-500">
                  Tetapkan batas pengeluaran untuk makanan, belanja, dan tagihan agar keuangan tetap terkendali.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenAddBudgetModal()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  Atur Anggaran Sekarang
                </button>
              </div>
            ) : (
              budgetsWithSpent.map((item) => {
                const isOver = item.percentage >= 100;
                const isWarning = item.percentage >= 80 && !isOver;

                return (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 hover:border-slate-700 transition-colors shadow-lg"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-100">{item.category}</span>
                        {isOver ? (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-bold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> Melebihi Batas
                          </span>
                        ) : isWarning ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-bold flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Mendekati Batas
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Aman
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenAddBudgetModal(item)}
                          className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteBudget(item.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isOver ? 'bg-rose-500' : isWarning ? 'bg-amber-400' : 'bg-emerald-500'
                          }`}
                          style={{ width: `${Math.min(item.percentage, 100)}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-slate-400">
                          Terpakai: <strong className="text-white">{formatRupiah(item.spentAmount)}</strong> (
                          {item.percentage}%)
                        </span>
                        <span className="text-slate-400">
                          Batas: <strong className="text-slate-200">{formatRupiah(item.limitAmount)}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW B: TARGET TABUNGAN (FINANCIAL GOALS)
      ========================================================================= */}
      {activeSubTab === 'goals' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div>
              <h3 className="text-sm font-bold text-slate-100">Target Finansial Saya</h3>
              <p className="text-xs text-slate-400">Wujudkan impian dengan menabung konsisten</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAddGoalModal()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Target Baru
            </button>
          </div>

          <div className="space-y-3.5">
            {goals.length === 0 ? (
              <div className="rounded-3xl bg-slate-900/60 border border-slate-800 p-12 text-center text-slate-400 space-y-3">
                <PiggyBank className="w-10 h-10 mx-auto text-slate-600 stroke-1" />
                <p className="text-sm font-semibold text-slate-300">Belum ada target tabungan.</p>
                <p className="text-xs text-slate-500">
                  Buat tujuan seperti Dana Darurat, Beli Rumah, Kendaraan, atau Liburan Impian.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenAddGoalModal()}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  Buat Target Tabungan
                </button>
              </div>
            ) : (
              goals.map((goal) => {
                const percentage =
                  goal.targetAmount > 0
                    ? Math.min(Math.round((goal.currentAmount / goal.targetAmount) * 100), 100)
                    : 0;
                const isCompleted = percentage >= 100;
                const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);

                return (
                  <div
                    key={goal.id}
                    className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4 relative overflow-hidden group hover:border-slate-700 transition-colors"
                  >
                    {isCompleted && (
                      <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-black uppercase px-4 py-1 rounded-bl-2xl shadow-md flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> Tercapai
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors">
                          {goal.name}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          Tenggat: {formatIndoDate(goal.deadline)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenAddGoalModal(goal)}
                          className="p-1 rounded-lg text-slate-400 hover:text-emerald-400 transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteGoal(goal.id)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-400 transition-colors"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Progress Bar & Amounts */}
                    <div className="space-y-2">
                      <div className="flex items-baseline justify-between text-xs">
                        <span className="font-extrabold text-lg text-emerald-400">
                          {hideBalances ? '••••••' : formatRupiah(goal.currentAmount)}
                        </span>
                        <span className="text-slate-400 text-xs">
                          dari <strong className="text-slate-200">{formatRupiah(goal.targetAmount)}</strong>
                        </span>
                      </div>

                      <div className="w-full h-3 rounded-full bg-slate-800 overflow-hidden relative">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                        <span className="font-bold text-emerald-400">{percentage}% Tercapai</span>
                        <span>Sisa: {formatRupiah(remaining)}</span>
                      </div>
                    </div>

                    {/* Nabung / Setor Dana Action Button */}
                    {!isCompleted ? (
                      <button
                        type="button"
                        onClick={() => onOpenDepositGoalModal(goal)}
                        className="w-full py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-bold text-xs border border-emerald-500/30 flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                      >
                        <Plus className="w-4 h-4" />
                        Nabung Sekarang (Setor Dana)
                      </button>
                    ) : (
                      <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 text-center text-xs font-semibold border border-emerald-500/20">
                        🎉 Selamat! Target ini telah berhasil Anda capai.
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
