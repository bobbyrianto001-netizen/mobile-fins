import React from 'react';
import { Wifi, ArrowUpRight, ShieldCheck } from 'lucide-react';
import type { FinancialAccount } from '../types';
import { formatRupiah, BANK_METAS } from '../utils/formatters';

interface AccountCardProps {
  account: FinancialAccount;
  hideBalance?: boolean;
  onSelect?: (account: FinancialAccount) => void;
  onEdit?: (account: FinancialAccount) => void;
}

export const AccountCard: React.FC<AccountCardProps> = ({
  account,
  hideBalance = false,
  onSelect,
  onEdit
}) => {
  const meta = BANK_METAS[account.type] || BANK_METAS.bank_other;

  // Mask account number
  const maskedNumber = account.accountNumber
    ? `•••• ${account.accountNumber.slice(-4)}`
    : 'Akun Tunai';

  return (
    <div
      onClick={() => onSelect?.(account)}
      className={`relative w-72 sm:w-80 shrink-0 h-44 rounded-3xl p-5 text-white shadow-2xl transition-all duration-300 transform hover:-translate-y-1 hover:shadow-emerald-950/30 cursor-pointer overflow-hidden border border-white/10 bg-gradient-to-br ${meta.gradient}`}
    >
      {/* Background Subtle Watermark Overlay */}
      <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-white/5 blur-2xl pointer-events-none" />
      <div className="absolute top-0 right-0 w-40 h-40 bg-radial from-white/10 to-transparent pointer-events-none" />

      {/* Card Top: Chip, Wireless, & Bank Badge */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Realistic Gold Sim Chip */}
          <div className="w-9 h-7 rounded-md bg-gradient-to-tr from-amber-200 via-amber-400 to-amber-200 border border-amber-300 shadow-inner flex items-center justify-center p-0.5">
            <div className="w-full h-full border border-amber-600/40 rounded-[3px] flex flex-col justify-around py-0.5 px-1">
              <div className="w-full h-[1px] bg-amber-700/40" />
              <div className="w-full h-[1px] bg-amber-700/40" />
            </div>
          </div>
          <Wifi className="w-4 h-4 text-white/70 rotate-90" />
        </div>

        {/* Institution Badge */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/25 backdrop-blur-md border border-white/15">
          <span className="text-xs font-black tracking-wider uppercase text-white">
            {meta.shortCode}
          </span>
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        </div>
      </div>

      {/* Card Middle: Balance */}
      <div className="relative z-10 mt-4">
        <p className="text-[11px] font-medium text-white/70 tracking-wide uppercase">
          {account.name}
        </p>
        <p className="text-2xl font-extrabold tracking-tight mt-0.5">
          {hideBalance ? '••••••••' : formatRupiah(account.currentBalance)}
        </p>
      </div>

      {/* Card Bottom: Holder, Number, Edit Action */}
      <div className="relative z-10 mt-auto pt-2 flex items-end justify-between">
        <div>
          <p className="text-[10px] text-white/60 uppercase tracking-wider font-semibold">
            {account.accountHolder}
          </p>
          <p className="text-xs tracking-widest font-mono text-white/80 mt-0.5">
            {maskedNumber}
          </p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEdit?.(account);
          }}
          className="p-1.5 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md transition-colors"
          title="Kelola Akun"
        >
          <ArrowUpRight className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
};
