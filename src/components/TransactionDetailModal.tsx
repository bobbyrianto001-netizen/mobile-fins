import React, { useState } from 'react';
import { X, Calendar, Clock, Tag, CreditCard, FileText, Trash2, Edit3, ArrowDownLeft, ArrowUpRight, ArrowLeftRight, AlertTriangle } from 'lucide-react';
import type { Transaction } from '../types';
import { useFinancial } from '../context/FinancialContext';
import { formatRupiah, formatIndoDate } from '../utils/formatters';

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onEdit: (tx: Transaction) => void;
}

export const TransactionDetailModal: React.FC<TransactionDetailModalProps> = ({
  transaction,
  onClose,
  onEdit
}) => {
  const { accounts, deleteTransaction } = useFinancial();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showImageZoom, setShowImageZoom] = useState(false);

  if (!transaction) return null;

  const sourceAcc = accounts.find((a) => a.id === transaction.sourceAccount);
  const destAcc = transaction.destinationAccount
    ? accounts.find((a) => a.id === transaction.destinationAccount)
    : null;

  const handleDelete = () => {
    deleteTransaction(transaction.id);
    setShowDeleteConfirm(false);
    onClose();
  };

  const isIncome = transaction.type === 'income';
  const isExpense = transaction.type === 'expense';
  const isTransfer = transaction.type === 'transfer';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0B132B] border border-slate-800 shadow-2xl text-slate-100 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span
              className={`p-1.5 rounded-full ${
                isIncome
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : isExpense
                  ? 'bg-rose-500/20 text-rose-400'
                  : 'bg-blue-500/20 text-blue-400'
              }`}
            >
              {isIncome && <ArrowDownLeft className="w-4 h-4" />}
              {isExpense && <ArrowUpRight className="w-4 h-4" />}
              {isTransfer && <ArrowLeftRight className="w-4 h-4" />}
            </span>
            <span className="text-sm font-bold text-slate-200">
              Detail {isIncome ? 'Pemasukan' : isExpense ? 'Pengeluaran' : 'Transfer'}
            </span>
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
        <div className="p-5 space-y-5">
          {/* Amount Display */}
          <div className="text-center py-2">
            <p className="text-xs text-slate-400 mb-1">Total Nominal</p>
            <h3
              className={`text-3xl font-extrabold tracking-tight ${
                isIncome ? 'text-emerald-400' : isExpense ? 'text-rose-400' : 'text-blue-400'
              }`}
            >
              {isIncome ? '+' : isExpense ? '-' : '⇄'} {formatRupiah(transaction.amount)}
            </h3>
            {transaction.adminFee && transaction.adminFee > 0 ? (
              <p className="text-xs text-slate-400 mt-1">
                + Biaya Admin {formatRupiah(transaction.adminFee)}
              </p>
            ) : null}
          </div>

          {/* Details Grid */}
          <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3 text-xs">
            {/* Category */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-500" />
                Kategori
              </span>
              <span className="font-semibold text-slate-200">{transaction.category}</span>
            </div>

            {/* Date & Time */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Tanggal
              </span>
              <span className="font-semibold text-slate-200">
                {formatIndoDate(transaction.date)} ({transaction.time || '12:00'})
              </span>
            </div>

            {/* Account Info */}
            <div className="flex items-center justify-between">
              <span className="text-slate-400 flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                {isTransfer ? 'Rekening Asal' : 'Rekening'}
              </span>
              <span className="font-semibold text-slate-200">{sourceAcc?.name || 'Tidak Diketahui'}</span>
            </div>

            {/* Destination Account for Transfer */}
            {isTransfer && destAcc && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5 text-blue-400" />
                  Rekening Tujuan
                </span>
                <span className="font-semibold text-blue-300">{destAcc.name}</span>
              </div>
            )}

            {/* Source Name if Income */}
            {transaction.sourceName && (
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-500" />
                  Sumber Dana
                </span>
                <span className="font-semibold text-slate-200">{transaction.sourceName}</span>
              </div>
            )}

            {/* Note */}
            {transaction.note && (
              <div className="pt-2 border-t border-slate-800">
                <span className="text-slate-400 block mb-1">Catatan:</span>
                <p className="text-slate-200 italic font-normal bg-slate-950/60 p-2 rounded-lg">
                  "{transaction.note}"
                </p>
              </div>
            )}
          </div>

          {/* Receipt Image if available */}
          {transaction.receiptImage && (
            <div className="space-y-1.5">
              <p className="text-xs text-slate-400 font-medium">Foto Struk / Bukti Transaksi:</p>
              <div
                onClick={() => setShowImageZoom(true)}
                className="w-full h-40 rounded-2xl overflow-hidden border border-slate-800 cursor-pointer group relative"
              >
                <img
                  src={transaction.receiptImage}
                  alt="Struk"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-xs font-semibold text-white transition-opacity">
                  Klik untuk Memperbesar
                </div>
              </div>
            </div>
          )}

          {/* Delete Confirmation Alert */}
          {showDeleteConfirm ? (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 space-y-2.5">
              <div className="flex items-center gap-2 text-rose-300 text-xs font-bold">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Yakin ingin menghapus transaksi ini?</span>
              </div>
              <p className="text-[11px] text-rose-200/80">
                Saldo akun terkait akan dikembalikan secara otomatis.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
                >
                  Ya, Hapus
                </button>
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs"
                >
                  Batal
                </button>
              </div>
            </div>
          ) : (
            /* Action Buttons: Edit and Delete */
            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  onEdit(transaction);
                  onClose();
                }}
                className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-colors border border-slate-700"
              >
                <Edit3 className="w-4 h-4 text-emerald-400" />
                Edit Transaksi
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="flex-1 py-3 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs flex items-center justify-center gap-2 transition-colors border border-rose-500/30"
              >
                <Trash2 className="w-4 h-4" />
                Hapus Transaksi
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Image Zoom Modal */}
      {showImageZoom && transaction.receiptImage && (
        <div
          onClick={() => setShowImageZoom(false)}
          className="fixed inset-0 z-60 bg-black/90 backdrop-blur-lg flex items-center justify-center p-4 cursor-zoom-out"
        >
          <img
            src={transaction.receiptImage}
            alt="Struk Besar"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  );
};
