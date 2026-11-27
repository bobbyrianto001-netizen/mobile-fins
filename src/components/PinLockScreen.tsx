import React, { useState } from 'react';
import { Lock, Delete, ShieldAlert } from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';

export const PinLockScreen: React.FC = () => {
  const { isLocked, unlockWithPin, user } = useFinancial();
  const [enteredPin, setEnteredPin] = useState('');
  const [isError, setIsError] = useState(false);

  if (!isLocked || !user.pinEnabled) return null;

  const handleDigit = (digit: string) => {
    if (enteredPin.length >= 6) return;
    const newPin = enteredPin + digit;
    setEnteredPin(newPin);
    setIsError(false);

    if (newPin.length === 6) {
      const ok = unlockWithPin(newPin);
      if (!ok) {
        setIsError(true);
        setTimeout(() => {
          setEnteredPin('');
        }, 500);
      } else {
        setEnteredPin('');
      }
    }
  };

  const handleDelete = () => {
    setEnteredPin((prev) => prev.slice(0, -1));
    setIsError(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A1128] flex flex-col items-center justify-between p-6 select-none animate-in fade-in duration-300">
      {/* Top Branding & Lock Icon */}
      <div className="pt-12 text-center space-y-3">
        <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/10">
          <Lock className="w-8 h-8 text-emerald-400" />
        </div>
        <h2 className="text-xl font-extrabold text-white">AkhaFin Keamanan</h2>
        <p className="text-xs text-slate-400">
          Masukkan 6 digit PIN keamanan untuk membuka akses keuangan.
        </p>

        {/* 6 Dots Indicator */}
        <div className={`flex items-center justify-center gap-3 pt-6 ${isError ? 'animate-bounce' : ''}`}>
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const isFilled = idx < enteredPin.length;
            return (
              <div
                key={idx}
                className={`w-3.5 h-3.5 rounded-full transition-all duration-200 ${
                  isFilled
                    ? isError
                      ? 'bg-rose-500 scale-125'
                      : 'bg-emerald-400 scale-125 shadow-md shadow-emerald-400/50'
                    : 'bg-slate-700'
                }`}
              />
            );
          })}
        </div>

        {isError && (
          <p className="text-xs text-rose-400 font-semibold pt-2 flex items-center justify-center gap-1">
            <ShieldAlert className="w-4 h-4" /> PIN salah, coba lagi!
          </p>
        )}
      </div>

      {/* Numeric Keypad */}
      <div className="w-full max-w-xs pb-8">
        <div className="grid grid-cols-3 gap-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              className="h-16 rounded-full bg-slate-900/80 border border-slate-800 text-2xl font-bold text-slate-100 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center shadow-md shadow-slate-950/40"
            >
              {num}
            </button>
          ))}

          <div />

          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="h-16 rounded-full bg-slate-900/80 border border-slate-800 text-2xl font-bold text-slate-100 hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center shadow-md shadow-slate-950/40"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="h-16 rounded-full bg-slate-900/40 text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
