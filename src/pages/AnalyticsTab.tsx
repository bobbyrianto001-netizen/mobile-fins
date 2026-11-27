import React, { useState, useMemo } from 'react';
import {
  FileText,
  FileSpreadsheet,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  PieChart,
  ArrowDownLeft,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';
import { useFinancial } from '../context/FinancialContext';
import { CashFlowChart } from '../components/CashFlowChart';
import { CategoryPieChart } from '../components/CategoryPieChart';
import { formatRupiah } from '../utils/formatters';
import { exportToPDF, exportToExcel, exportToCSV, ReportSummary } from '../utils/export';

export const AnalyticsTab: React.FC = () => {
  const { transactions, accounts, user, totalBalance, hideBalances } = useFinancial();

  const [period, setPeriod] = useState<'monthly' | 'yearly' | 'all'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  // Filter transactions according to selected period
  const filteredData = useMemo(() => {
    return transactions.filter((t) => {
      if (period === 'monthly') {
        return t.date.startsWith(selectedMonth);
      } else if (period === 'yearly') {
        return t.date.startsWith(selectedMonth.slice(0, 4));
      }
      return true;
    });
  }, [transactions, period, selectedMonth]);

  // Aggregate metrics
  const totalIncome = useMemo(() => {
    return filteredData
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredData]);

  const totalExpense = useMemo(() => {
    return filteredData
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [filteredData]);

  const netCashFlow = totalIncome - totalExpense;

  // Comparison with Previous Month
  const previousMonthData = useMemo(() => {
    const [year, month] = selectedMonth.split('-').map(Number);
    const prevDate = new Date(year, month - 2, 1);
    const prevMonthPrefix = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    const prevIncome = transactions
      .filter((t) => t.type === 'income' && t.date.startsWith(prevMonthPrefix))
      .reduce((sum, t) => sum + t.amount, 0);

    const prevExpense = transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(prevMonthPrefix))
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      prevMonthPrefix,
      prevIncome,
      prevExpense,
      prevNet: prevIncome - prevExpense
    };
  }, [transactions, selectedMonth]);

  // Summary object for export
  const reportSummary: ReportSummary = useMemo(() => {
    return {
      periodLabel: period === 'monthly' ? selectedMonth : period === 'yearly' ? selectedMonth.slice(0, 4) : 'Semua Periode',
      totalIncome,
      totalExpense,
      netCashFlow,
      accountCount: accounts.length,
      transactionCount: filteredData.length
    };
  }, [period, selectedMonth, totalIncome, totalExpense, netCashFlow, accounts.length, filteredData.length]);

  return (
    <div className="space-y-6 pb-24">
      {/* Top Header & Period Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-white">Statistik & Laporan</h2>
          <p className="text-xs text-slate-400">Analisis arus kas dan distribusi keuangan</p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as any)}
            className="rounded-xl bg-slate-900 border border-slate-700/80 px-3 py-2 text-xs text-slate-100 outline-none"
          >
            <option value="monthly">Bulanan</option>
            <option value="yearly">Tahunan</option>
            <option value="all">Semua Waktu</option>
          </select>

          {period === 'monthly' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="rounded-xl bg-slate-900 border border-slate-700/80 px-3 py-2 text-xs text-slate-100 outline-none"
            />
          )}
        </div>
      </div>

      {/* Export Toolbar */}
      <div className="p-4 rounded-3xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
            <Download className="w-4 h-4 text-emerald-400" />
            Ekspor Laporan Keuangan
          </span>
          <span className="text-[10px] text-slate-400">Format Resmi</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => exportToPDF(filteredData, accounts, reportSummary, user.name)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-red-600/15 hover:bg-red-600/25 text-red-400 border border-red-500/30 text-xs font-bold transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            PDF
          </button>

          <button
            type="button"
            onClick={() => exportToExcel(filteredData, accounts, reportSummary)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Excel
          </button>

          <button
            type="button"
            onClick={() => exportToCSV(filteredData, accounts)}
            className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 text-blue-400 border border-blue-500/30 text-xs font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {/* Total Income */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pemasukan</span>
            <span className="p-1 rounded-md bg-emerald-500/15 text-emerald-400">
              <ArrowDownLeft className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-base sm:text-lg font-extrabold text-emerald-400 truncate">
            {hideBalances ? '••••••' : formatRupiah(totalIncome)}
          </p>
        </div>

        {/* Total Expense */}
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Pengeluaran</span>
            <span className="p-1 rounded-md bg-rose-500/15 text-rose-400">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-base sm:text-lg font-extrabold text-rose-400 truncate">
            {hideBalances ? '••••••' : formatRupiah(totalExpense)}
          </p>
        </div>

        {/* Net Cashflow */}
        <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Arus Kas Bersih</span>
            <span className="p-1 rounded-md bg-blue-500/15 text-blue-400">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <p
            className={`text-base sm:text-lg font-extrabold truncate ${
              netCashFlow >= 0 ? 'text-emerald-400' : 'text-rose-400'
            }`}
          >
            {hideBalances ? '••••••' : formatRupiah(netCashFlow)}
          </p>
        </div>
      </div>

      {/* Month over Month Comparison */}
      <div className="p-4 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-slate-200">
          Perbandingan dengan Bulan Sebelumnya
        </h3>

        <div className="space-y-2.5 text-xs">
          {/* Income Comparison */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-400">Pemasukan vs Bulan Lalu</span>
              <span className="text-slate-200 font-bold">
                {formatRupiah(totalIncome)} vs {formatRupiah(previousMonthData.prevIncome)}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden flex">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{
                  width: `${
                    totalIncome + previousMonthData.prevIncome > 0
                      ? (totalIncome / (totalIncome + previousMonthData.prevIncome)) * 100
                      : 50
                  }%`
                }}
              />
            </div>
          </div>

          {/* Expense Comparison */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-400">Pengeluaran vs Bulan Lalu</span>
              <span className="text-slate-200 font-bold">
                {formatRupiah(totalExpense)} vs {formatRupiah(previousMonthData.prevExpense)}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden flex">
              <div
                className="h-full bg-rose-500 rounded-full"
                style={{
                  width: `${
                    totalExpense + previousMonthData.prevExpense > 0
                      ? (totalExpense / (totalExpense + previousMonthData.prevExpense)) * 100
                      : 50
                  }%`
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category Pie Chart */}
      <CategoryPieChart
        transactions={transactions}
        monthFilter={period === 'monthly' ? selectedMonth : undefined}
      />

      {/* Monthly Cashflow Multi-month Chart */}
      <CashFlowChart transactions={transactions} />
    </div>
  );
};
