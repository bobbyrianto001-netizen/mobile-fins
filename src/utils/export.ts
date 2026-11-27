import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Transaction, FinancialAccount } from '../types';
import { formatRupiah, formatIndoDate } from './formatters';

export interface ReportSummary {
  periodLabel: string;
  totalIncome: number;
  totalExpense: number;
  netCashFlow: number;
  accountCount: number;
  transactionCount: number;
}

/**
 * Export Financial Transactions to PDF
 */
export function exportToPDF(
  transactions: Transaction[],
  accounts: FinancialAccount[],
  summary: ReportSummary,
  userName: string = 'Pengguna AkhaFin'
): void {
  const doc = new jsPDF();
  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));

  // Brand Header
  doc.setFillColor(11, 19, 43); // Dark Navy #0B132B
  doc.rect(0, 0, 210, 36, 'F');

  // Title & Tagline
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129); // Emerald Green
  doc.setFontSize(20);
  doc.text('AkhaFin', 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text('Smart Financial, Better Future.', 48, 15);

  doc.setTextColor(203, 213, 225);
  doc.setFontSize(8);
  doc.text(`Laporan Keuangan Pribadi | Dicetak: ${formatIndoDate(new Date().toISOString())} | Pengguna: ${userName}`, 14, 28);

  // Period Badge
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.setFillColor(16, 185, 129);
  doc.roundedRect(145, 10, 52, 14, 3, 3, 'F');
  doc.setFontSize(8);
  doc.text(`Periode: ${summary.periodLabel}`, 148, 19);

  // Financial Summary Cards
  const startY = 46;
  const cardW = 58;
  const cardH = 22;

  // 1. Total Pemasukan Card
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(187, 247, 208);
  doc.roundedRect(14, startY, cardW, cardH, 2, 2, 'FD');
  doc.setFontSize(8);
  doc.setTextColor(22, 101, 52);
  doc.text('TOTAL PEMASUKAN', 18, startY + 6);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(formatRupiah(summary.totalIncome), 18, startY + 16);

  // 2. Total Pengeluaran Card
  doc.setFillColor(254, 242, 242);
  doc.setDrawColor(254, 202, 202);
  doc.roundedRect(76, startY, cardW, cardH, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(153, 27, 27);
  doc.text('TOTAL PENGELUARAN', 80, startY + 6);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(formatRupiah(summary.totalExpense), 80, startY + 16);

  // 3. Arus Kas Bersih Card
  doc.setFillColor(239, 246, 255);
  doc.setDrawColor(191, 219, 254);
  doc.roundedRect(138, startY, cardW, cardH, 2, 2, 'FD');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(30, 64, 175);
  doc.text('ARUS KAS BERSIH', 142, startY + 6);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  const netColor = summary.netCashFlow >= 0 ? [22, 101, 52] : [185, 28, 28];
  doc.setTextColor(netColor[0], netColor[1], netColor[2]);
  doc.text(formatRupiah(summary.netCashFlow), 142, startY + 16);

  // Table Data Preparation
  const tableData = transactions.map((t, idx) => {
    const accName = accountMap.get(t.sourceAccount) || 'Akun Tidak Dikenal';
    const destName = t.destinationAccount ? (accountMap.get(t.destinationAccount) || '') : '';
    let typeLabel = 'Pemasukan';
    let prefix = '+';
    if (t.type === 'expense') {
      typeLabel = 'Pengeluaran';
      prefix = '-';
    } else if (t.type === 'transfer') {
      typeLabel = 'Transfer';
      prefix = '⇄';
    }

    const accountDetail = t.type === 'transfer' ? `${accName} -> ${destName}` : accName;

    return [
      idx + 1,
      formatIndoDate(t.date),
      typeLabel,
      t.category,
      accountDetail,
      t.note || t.sourceName || '-',
      `${prefix} ${formatRupiah(t.amount)}`
    ];
  });

  // Render Table
  autoTable(doc, {
    startY: startY + 28,
    head: [['No', 'Tanggal', 'Jenis', 'Kategori', 'Rekening / E-Wallet', 'Keterangan', 'Nominal']],
    body: tableData,
    theme: 'striped',
    styles: {
      fontSize: 8,
      cellPadding: 2.5
    },
    headStyles: {
      fillColor: [11, 19, 43],
      textColor: [255, 255, 255],
      fontStyle: 'bold'
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 24 },
      2: { cellWidth: 22 },
      3: { cellWidth: 28 },
      4: { cellWidth: 36 },
      5: { cellWidth: 42 },
      6: { cellWidth: 28, halign: 'right', fontStyle: 'bold' }
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 6) {
        const raw = String(data.cell.raw);
        if (raw.startsWith('+')) {
          data.cell.styles.textColor = [16, 185, 129]; // Emerald
        } else if (raw.startsWith('-')) {
          data.cell.styles.textColor = [225, 29, 72]; // Rose/Red
        } else {
          data.cell.styles.textColor = [59, 130, 246]; // Blue
        }
      }
    }
  });

  doc.save(`AkhaFin_Laporan_${summary.periodLabel.replace(/\s+/g, '_')}.pdf`);
}

/**
 * Export Financial Data to Excel (.xlsx)
 */
export function exportToExcel(
  transactions: Transaction[],
  accounts: FinancialAccount[],
  summary: ReportSummary
): void {
  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));

  // Sheet 1: Transactions Data
  const txRows = transactions.map((t, idx) => ({
    No: idx + 1,
    Tanggal: t.date,
    Waktu: t.time,
    Jenis: t.type === 'income' ? 'Pemasukan' : t.type === 'expense' ? 'Pengeluaran' : 'Transfer',
    Kategori: t.category,
    'Rekening Asal': accountMap.get(t.sourceAccount) || t.sourceAccount,
    'Rekening Tujuan': t.destinationAccount ? (accountMap.get(t.destinationAccount) || t.destinationAccount) : '-',
    'Nominal (Rp)': t.amount,
    'Biaya Admin (Rp)': t.adminFee || 0,
    'Sumber / Pihak': t.sourceName || '-',
    Catatan: t.note || '-'
  }));

  // Sheet 2: Accounts Summary
  const accRows = accounts.map((a) => ({
    'Nama Akun': a.name,
    Kategori: a.category,
    Institusi: a.bankName,
    Pemilik: a.accountHolder,
    'Nomor Rekening': a.accountNumber || '-',
    'Saldo Awal (Rp)': a.initialBalance,
    'Saldo Saat Ini (Rp)': a.currentBalance,
    'Izinkan Negatif': a.allowNegativeBalance ? 'Ya' : 'Tidak'
  }));

  // Sheet 3: Report Summary
  const summaryRows = [
    { Indikator: 'Periode Laporan', Nilai: summary.periodLabel },
    { Indikator: 'Total Pemasukan (Rp)', Nilai: summary.totalIncome },
    { Indikator: 'Total Pengeluaran (Rp)', Nilai: summary.totalExpense },
    { Indikator: 'Arus Kas Bersih (Rp)', Nilai: summary.netCashFlow },
    { Indikator: 'Jumlah Rekening Aktif', Nilai: summary.accountCount },
    { Indikator: 'Jumlah Transaksi', Nilai: summary.transactionCount },
    { Indikator: 'Waktu Ekspor', Nilai: new Date().toLocaleString('id-ID') }
  ];

  const wb = XLSX.utils.book_new();

  const wsTx = XLSX.utils.json_to_sheet(txRows);
  XLSX.utils.book_append_sheet(wb, wsTx, 'Riwayat Transaksi');

  const wsAcc = XLSX.utils.json_to_sheet(accRows);
  XLSX.utils.book_append_sheet(wb, wsAcc, 'Daftar Rekening');

  const wsSum = XLSX.utils.json_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, wsSum, 'Ringkasan Laporan');

  XLSX.writeFile(wb, `AkhaFin_Data_${summary.periodLabel.replace(/\s+/g, '_')}.xlsx`);
}

/**
 * Export Financial Data to CSV
 */
export function exportToCSV(
  transactions: Transaction[],
  accounts: FinancialAccount[]
): void {
  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));

  const headers = ['No', 'Tanggal', 'Waktu', 'Jenis', 'Kategori', 'Rekening Asal', 'Rekening Tujuan', 'Nominal', 'Biaya Admin', 'Catatan'];
  
  const rows = transactions.map((t, idx) => [
    idx + 1,
    `"${t.date}"`,
    `"${t.time}"`,
    `"${t.type}"`,
    `"${t.category}"`,
    `"${accountMap.get(t.sourceAccount) || t.sourceAccount}"`,
    `"${t.destinationAccount ? (accountMap.get(t.destinationAccount) || '') : ''}"`,
    t.amount,
    t.adminFee || 0,
    `"${(t.note || t.sourceName || '').replace(/"/g, '""')}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `AkhaFin_Transaksi_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
