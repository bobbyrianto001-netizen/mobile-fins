import React, { useState, useEffect } from 'react';
import { X, Check, Building2, Wallet, Banknote, ShieldAlert } from 'lucide-react';
import type { FinancialAccount, AccountType, AccountCategory } from '../types';
import { useFinancial } from '../context/FinancialContext';
import { BANK_METAS, formatRupiah, parseRupiahInput } from '../utils/formatters';

interface AddAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingAccount?: FinancialAccount | null;
}

export const AddAccountModal: React.FC<AddAccountModalProps> = ({
  isOpen,
  onClose,
  editingAccount
}) => {
  const { addAccount, updateAccount } = useFinancial();

  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('bca');
  const [accountHolder, setAccountHolder] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [initialBalanceRaw, setInitialBalanceRaw] = useState('');
  const [allowNegativeBalance, setAllowNegativeBalance] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingAccount) {
      setName(editingAccount.name);
      setType(editingAccount.type);
      setAccountHolder(editingAccount.accountHolder);
      setAccountNumber(editingAccount.accountNumber || '');
      setInitialBalanceRaw(editingAccount.initialBalance.toString());
      setAllowNegativeBalance(editingAccount.allowNegativeBalance);
    } else {
      setName('');
      setType('bca');
      setAccountHolder('');
      setAccountNumber('');
      setInitialBalanceRaw('');
      setAllowNegativeBalance(false);
    }
    setError(null);
  }, [editingAccount, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Harap masukkan nama akun / rekening.');
      return;
    }

    if (!accountHolder.trim()) {
      setError('Harap masukkan nama pemilik rekening.');
      return;
    }

    const meta = BANK_METAS[type];
    const initialBal = parseRupiahInput(initialBalanceRaw);

    if (editingAccount) {
      updateAccount({
        ...editingAccount,
        name: name.trim(),
        type,
        category: meta.category,
        bankName: meta.name,
        accountHolder: accountHolder.trim(),
        accountNumber: accountNumber.trim() || undefined,
        allowNegativeBalance
      });
    } else {
      addAccount({
        name: name.trim(),
        type,
        category: meta.category,
        bankName: meta.name,
        accountHolder: accountHolder.trim(),
        accountNumber: accountNumber.trim() || undefined,
        initialBalance: initialBal,
        colorGradient: type,
        allowNegativeBalance
      });
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0B132B] border border-slate-800 shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#0B132B]/95 backdrop-blur-md border-b border-slate-800/80">
          <h2 className="text-base font-bold text-slate-100">
            {editingAccount ? 'Edit Akun Keuangan' : 'Tambah Akun Baru'}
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
          {/* Institution Type Select */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Pilih Bank / E-Wallet / Tunai</label>
            <select
              value={type}
              onChange={(e) => {
                const newType = e.target.value as AccountType;
                setType(newType);
                if (!name || Object.values(BANK_METAS).some((m) => m.name === name)) {
                  setName(BANK_METAS[newType].name);
                }
              }}
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500"
            >
              <optgroup label="Bank Nasional">
                <option value="bca">Bank BCA</option>
                <option value="mandiri">Bank Mandiri</option>
                <option value="bri">Bank BRI</option>
                <option value="bni">Bank BNI</option>
                <option value="cimb">CIMB Niaga</option>
                <option value="jago">Bank Jago</option>
                <option value="seabank">SeaBank</option>
                <option value="bank_other">Bank Lainnya</option>
              </optgroup>
              <optgroup label="Dompet Digital (E-Wallet)">
                <option value="dana">DANA</option>
                <option value="gopay">GoPay</option>
                <option value="ovo">OVO</option>
                <option value="shopeepay">ShopeePay</option>
                <option value="linkaja">LinkAja</option>
                <option value="wallet_other">E-Wallet Lainnya</option>
              </optgroup>
              <optgroup label="Uang Fisik">
                <option value="cash">Uang Tunai / Cash</option>
              </optgroup>
            </select>
          </div>

          {/* Account Label / Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Nama Akun / Panggilan</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: BCA Utama, DANA Belanja, Dompet Saku"
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500 placeholder:text-slate-600"
            />
          </div>

          {/* Account Holder */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Nama Pemilik Akun</label>
            <input
              type="text"
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="Contoh: Akha Pratama"
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500 placeholder:text-slate-600"
            />
          </div>

          {/* Account Number (Optional) */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">
              Nomor Rekening / No. HP E-Wallet (Opsional)
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="Contoh: 8290123841 atau 0812xxxx"
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500 placeholder:text-slate-600"
            />
          </div>

          {/* Initial Balance (Only for new accounts) */}
          {!editingAccount && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Saldo Awal</label>
              <div className="relative rounded-xl bg-slate-900 border border-slate-700/80 p-3 focus-within:border-emerald-500 flex items-center">
                <span className="text-sm font-bold text-slate-400 mr-2">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={initialBalanceRaw ? formatRupiah(parseRupiahInput(initialBalanceRaw), false) : ''}
                  onChange={(e) => setInitialBalanceRaw(e.target.value)}
                  placeholder="0"
                  className="w-full bg-transparent text-lg font-bold text-white outline-none"
                />
              </div>
            </div>
          )}

          {/* Allow Negative Balance Checkbox */}
          <div className="pt-2">
            <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/60 border border-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={allowNegativeBalance}
                onChange={(e) => setAllowNegativeBalance(e.target.checked)}
                className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-800 border-slate-700"
              />
              <div>
                <span className="text-xs font-semibold text-slate-200 block">
                  Izinkan Saldo Negatif (Overdraft)
                </span>
                <span className="text-[11px] text-slate-400 block">
                  Biarkan transaksi pengeluaran tetap berhasil walaupun saldo akun tidak mencukupi.
                </span>
              </div>
            </label>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            {editingAccount ? 'Simpan Perubahan' : 'Tambahkan Akun'}
          </button>
        </form>
      </div>
    </div>
  );
};
