import React from 'react';
import { Home, ReceiptText, Plus, BarChart3, Target, Wallet } from 'lucide-react';
import type { TabType } from '../types';

interface BottomNavProps {
  currentTab: TabType;
  onChangeTab: (tab: TabType) => void;
  onOpenQuickAdd: () => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onChangeTab,
  onOpenQuickAdd
}) => {
  const tabs = [
    { id: 'dashboard' as TabType, label: 'Beranda', icon: Home },
    { id: 'transactions' as TabType, label: 'Transaksi', icon: ReceiptText },
    // Center Floating Action Button
    { id: 'analytics' as TabType, label: 'Statistik', icon: BarChart3 },
    { id: 'budgets' as TabType, label: 'Target', icon: Target },
    { id: 'accounts' as TabType, label: 'Akun', icon: Wallet }
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#0A1128]/95 backdrop-blur-2xl border-t border-slate-800/90 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-md mx-auto px-3 py-2 flex items-center justify-between relative">
        {/* Tab 1: Beranda */}
        <button
          type="button"
          onClick={() => onChangeTab('dashboard')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            currentTab === 'dashboard'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Beranda</span>
        </button>

        {/* Tab 2: Transaksi */}
        <button
          type="button"
          onClick={() => onChangeTab('transactions')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            currentTab === 'transactions'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ReceiptText className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Transaksi</span>
        </button>

        {/* Floating Center Action Button (+) */}
        <div className="flex-1 flex justify-center -mt-6">
          <button
            type="button"
            onClick={onOpenQuickAdd}
            className="w-13 h-13 rounded-full bg-gradient-to-tr from-emerald-600 via-emerald-500 to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/40 border-4 border-[#0A1128] transform active:scale-95 transition-all duration-200 hover:brightness-110"
            title="Tambah Transaksi Cepat"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        {/* Tab 3: Statistik */}
        <button
          type="button"
          onClick={() => onChangeTab('analytics')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            currentTab === 'analytics'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Statistik</span>
        </button>

        {/* Tab 4: Target & Anggaran */}
        <button
          type="button"
          onClick={() => onChangeTab('budgets')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            currentTab === 'budgets'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Target className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Anggaran</span>
        </button>

        {/* Tab 5: Akun Saya */}
        <button
          type="button"
          onClick={() => onChangeTab('accounts')}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
            currentTab === 'accounts' || currentTab === 'profile'
              ? 'text-emerald-400 font-bold scale-105'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Wallet className="w-5 h-5 mb-0.5" />
          <span className="text-[10px] tracking-tight">Akun</span>
        </button>
      </div>
    </nav>
  );
};
