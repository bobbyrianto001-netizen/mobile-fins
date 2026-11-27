import React from 'react';
import { Eye, EyeOff, Bell, Download, Shield } from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';

interface HeaderProps {
  onOpenNotifications: () => void;
  onOpenPWAInstall: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenNotifications,
  onOpenPWAInstall
}) => {
  const { user, hideBalances, setHideBalances, unreadNotificationCount, isLocked, lockApp } = useFinancial();

  return (
    <header className="sticky top-0 z-30 w-full bg-[#0A1128]/90 backdrop-blur-xl border-b border-slate-800/80 px-4 py-3">
      <div className="max-w-md mx-auto flex items-center justify-between">
        {/* User Profile Avatar & Greeting */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 shadow-md shadow-emerald-500/20"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0A1128]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                AkhaFin
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <h1 className="text-sm font-bold text-slate-100 truncate max-w-[130px] sm:max-w-[160px]">
              Halo, {user.name.split(' ')[0]}
            </h1>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* PWA Install Button Pill */}
          <button
            type="button"
            onClick={onOpenPWAInstall}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-all duration-200"
            title="Download / Pasang Aplikasi PWA"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden xs:inline">Pasang</span>
          </button>

          {/* Privacy Toggle (Hide/Show Balance) */}
          <button
            type="button"
            onClick={() => setHideBalances((prev) => !prev)}
            className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/60 transition-colors"
            title={hideBalances ? 'Tampilkan Saldo' : 'Sembunyikan Saldo'}
          >
            {hideBalances ? <EyeOff className="w-4 h-4 text-emerald-400" /> : <Eye className="w-4 h-4" />}
          </button>

          {/* PIN Quick Lock (if PIN enabled) */}
          {user.pinEnabled && !isLocked && (
            <button
              type="button"
              onClick={lockApp}
              className="p-2 rounded-full bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/60 transition-colors"
              title="Kunci Aplikasi"
            >
              <Shield className="w-4 h-4 text-amber-400" />
            </button>
          )}

          {/* Notification Bell */}
          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-full bg-slate-800/80 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/60 transition-colors"
            title="Notifikasi"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow-sm ring-2 ring-[#0A1128]">
                {unreadNotificationCount > 9 ? '9+' : unreadNotificationCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
