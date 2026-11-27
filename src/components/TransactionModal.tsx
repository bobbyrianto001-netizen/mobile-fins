import React, { useState, useEffect } from 'react';
import { X, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, Camera, Upload, AlertCircle, Check } from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';
import type { TransactionType, IncomeCategory, ExpenseCategory, Transaction } from '../types';
import { formatRupiah, parseRupiahInput } from '../utils/formatters';

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction?: Transaction | null;
  defaultType?: TransactionType;
}

const INCOME_CATEGORIES: IncomeCategory[] = [
  'Gaji',
  'Bisnis',
  'Penjualan',
  'Bonus',
  'Investasi',
  'Hadiah',
  'Pendapatan Lainnya'
];

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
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

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  editingTransaction,
  defaultType = 'expense'
}) => {
  const { accounts, addTransaction, updateTransaction } = useFinancial();

  const [type, setType] = useState<TransactionType>(defaultType);
  const [amountRaw, setAmountRaw] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState<string>(new Date().toTimeString().slice(0, 5));
  const [category, setCategory] = useState<string>('Makanan');
  const [sourceAccount, setSourceAccount] = useState<string>('');
  const [destinationAccount, setDestinationAccount] = useState<string>('');
  const [adminFeeRaw, setAdminFeeRaw] = useState<string>('0');
  const [sourceName, setSourceName] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [receiptImage, setReceiptImage] = useState<string | undefined>(undefined);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Initialize or reset when modal opens or editingTransaction changes
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmountRaw(editingTransaction.amount.toString());
      setDate(editingTransaction.date);
      setTime(editingTransaction.time || '12:00');
      setCategory(editingTransaction.category);
      setSourceAccount(editingTransaction.sourceAccount);
      setDestinationAccount(editingTransaction.destinationAccount || '');
      setAdminFeeRaw(editingTransaction.adminFee ? editingTransaction.adminFee.toString() : '0');
      setSourceName(editingTransaction.sourceName || '');
      setNote(editingTransaction.note || '');
      setReceiptImage(editingTransaction.receiptImage);
    } else {
      setType(defaultType);
      setAmountRaw('');
      setDate(new Date().toISOString().split('T')[0]);
      setTime(new Date().toTimeString().slice(0, 5));
      setCategory(defaultType === 'income' ? 'Gaji' : defaultType === 'transfer' ? 'Transfer' : 'Makanan');
      if (accounts.length > 0) {
        setSourceAccount(accounts[0].id);
        if (accounts.length > 1) {
          setDestinationAccount(accounts[1].id);
        }
      }
      setAdminFeeRaw('0');
      setSourceName('');
      setNote('');
      setReceiptImage(undefined);
    }
    setErrorMessage(null);
  }, [editingTransaction, defaultType, accounts, isOpen]);

  // When type changes, adjust category
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setErrorMessage(null);
    if (newType === 'income') {
      setCategory('Gaji');
    } else if (newType === 'expense') {
      setCategory('Makanan');
    } else {
      setCategory('Transfer');
    }
  };

  // Image Upload Handler
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage('Ukuran file foto maksimal 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Quick Amount Addition Chips
  const addQuickAmount = (val: number) => {
    const current = parseRupiahInput(amountRaw);
    setAmountRaw((current + val).toString());
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const amount = parseRupiahInput(amountRaw);
    if (!amount || amount <= 0) {
      setErrorMessage('Harap masukkan nominal transaksi yang valid.');
      return;
    }

    if (!sourceAccount) {
      setErrorMessage('Harap pilih rekening akun.');
      return;
    }

    if (type === 'transfer') {
      if (!destinationAccount) {
        setErrorMessage('Harap pilih rekening tujuan transfer.');
        return;
      }
      if (sourceAccount === destinationAccount) {
        setErrorMessage('Rekening asal dan tujuan tidak boleh sama.');
        return;
      }
    }

    const adminFee = parseRupiahInput(adminFeeRaw);

    if (editingTransaction) {
      const res = updateTransaction({
        ...editingTransaction,
        type,
        amount,
        date,
        time,
        category: type === 'transfer' ? 'Transfer' : category,
        sourceAccount,
        destinationAccount: type === 'transfer' ? destinationAccount : undefined,
        adminFee: type === 'transfer' ? adminFee : undefined,
        sourceName: type === 'income' ? sourceName : undefined,
        note,
        receiptImage
      });
      if (!res.success) {
        setErrorMessage(res.message || 'Gagal memperbarui transaksi.');
        return;
      }
    } else {
      const res = addTransaction({
        type,
        amount,
        date,
        time,
        category: type === 'transfer' ? 'Transfer' : category,
        sourceAccount,
        destinationAccount: type === 'transfer' ? destinationAccount : undefined,
        adminFee: type === 'transfer' ? adminFee : undefined,
        sourceName: type === 'income' ? sourceName : undefined,
        note,
        receiptImage
      });
      if (!res.success) {
        setErrorMessage(res.message || 'Gagal menyimpan transaksi.');
        return;
      }
    }

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0B132B] border border-slate-800 shadow-2xl text-slate-100 flex flex-col">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-[#0B132B]/95 backdrop-blur-md border-b border-slate-800/80">
          <h2 className="text-base font-bold text-slate-100">
            {editingTransaction ? 'Edit Transaksi' : 'Tambah Transaksi'}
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
          {/* Transaction Type Segmented Toggle */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
                type === 'income'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Pemasukan
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
                type === 'expense'
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('transfer')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
                type === 'transfer'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Transfer
            </button>
          </div>

          {/* Amount Input with Live Rupiah Display */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Nominal Uang (IDR)</label>
            <div className="relative rounded-2xl bg-slate-900 border border-slate-700/80 p-3 focus-within:border-emerald-500 transition-colors">
              <span className="text-lg font-bold text-slate-400 mr-2">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={amountRaw ? formatRupiah(parseRupiahInput(amountRaw), false) : ''}
                onChange={(e) => setAmountRaw(e.target.value)}
                placeholder="0"
                className="w-[85%] bg-transparent text-2xl font-extrabold text-white outline-none placeholder:text-slate-600"
              />
            </div>

            {/* Quick Amount Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1">
              {[50000, 100000, 500000, 1000000, 5000000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => addQuickAmount(val)}
                  className="px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold border border-slate-700/60 whitespace-nowrap transition-colors"
                >
                  +{formatRupiah(val)}
                </button>
              ))}
            </div>
          </div>

          {/* Category Dropdown (for income and expense) */}
          {type !== 'transfer' && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500"
              >
                {type === 'income'
                  ? INCOME_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))
                  : EXPENSE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
              </select>
            </div>
          )}

          {/* Source Account / Destination Account */}
          <div className="space-y-2">
            <div>
              <label className="text-xs font-medium text-slate-300">
                {type === 'income' ? 'Masuk ke Rekening / E-Wallet' : type === 'transfer' ? 'Rekening Asal' : 'Rekening yang Digunakan'}
              </label>
              <select
                value={sourceAccount}
                onChange={(e) => setSourceAccount(e.target.value)}
                className="w-full mt-1 rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.bankName}) - Saldo: {formatRupiah(acc.currentBalance)}
                  </option>
                ))}
              </select>
            </div>

            {/* Destination Account for Transfer */}
            {type === 'transfer' && (
              <div>
                <label className="text-xs font-medium text-slate-300">Rekening Tujuan</label>
                <select
                  value={destinationAccount}
                  onChange={(e) => setDestinationAccount(e.target.value)}
                  className="w-full mt-1 rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500"
                >
                  <option value="">-- Pilih Rekening Tujuan --</option>
                  {accounts
                    .filter((a) => a.id !== sourceAccount)
                    .map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} ({acc.bankName}) - Saldo: {formatRupiah(acc.currentBalance)}
                      </option>
                    ))}
                </select>
              </div>
            )}
          </div>

          {/* Admin Fee for Transfer */}
          {type === 'transfer' && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Biaya Admin (Opsional)</label>
              <div className="flex items-center gap-2">
                <div className="flex-1 rounded-xl bg-slate-900 border border-slate-700/80 p-2.5 flex items-center">
                  <span className="text-xs text-slate-400 mr-2">Rp</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={adminFeeRaw ? formatRupiah(parseRupiahInput(adminFeeRaw), false) : '0'}
                    onChange={(e) => setAdminFeeRaw(e.target.value)}
                    placeholder="0"
                    className="w-full bg-transparent text-sm font-semibold text-white outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setAdminFeeRaw('2500')}
                  className="px-2.5 py-2.5 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:bg-slate-700 border border-slate-700"
                >
                  BI-FAST (2.5rb)
                </button>
              </div>
            </div>
          )}

          {/* Source Name (Pemberi / Sumber Pemasukan) */}
          {type === 'income' && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Sumber Pemasukan (Opsional)</label>
              <input
                type="text"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                placeholder="Contoh: PT Maju Jaya, Klien Web, Toko Online"
                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500 placeholder:text-slate-600"
              />
            </div>
          )}

          {/* Date & Time Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Tanggal</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-2.5 text-xs text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Waktu</label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-2.5 text-xs text-slate-100 outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          {/* Note / Catatan */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Catatan / Keterangan</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Belanja mingguan, makan siang, tagihan air..."
              className="w-full rounded-xl bg-slate-900 border border-slate-700/80 p-3 text-sm text-slate-100 outline-none focus:border-emerald-500 placeholder:text-slate-600"
            />
          </div>

          {/* Receipt Image Upload */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Foto Bukti / Struk Transaksi</label>
            <div className="flex items-center gap-3">
              <label className="flex-1 flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-900 border border-dashed border-slate-700 hover:border-emerald-500 text-xs font-medium text-slate-300 cursor-pointer transition-colors">
                <Camera className="w-4 h-4 text-emerald-400" />
                <span>{receiptImage ? 'Ganti Foto Bukti' : 'Pilih / Ambil Foto Struk'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {receiptImage && (
                <div className="relative w-12 h-12 rounded-xl overflow-hidden border border-emerald-500/50">
                  <img src={receiptImage} alt="Bukti" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setReceiptImage(undefined)}
                    className="absolute inset-0 bg-black/60 flex items-center justify-center text-rose-400 opacity-0 hover:opacity-100 transition-opacity"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4 stroke-[3]" />
            {editingTransaction ? 'Simpan Perubahan' : 'Catat Transaksi'}
          </button>
        </form>
      </div>
    </div>
  );
};
