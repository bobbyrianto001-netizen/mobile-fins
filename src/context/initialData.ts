import type { FinancialAccount, Transaction, Budget, SavingsGoal, AppNotification, UserProfile } from '../types';

export const INITIAL_USER: UserProfile = {
  name: 'Akha Pratama',
  email: 'akha.pratama@akhafin.id',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80',
  pinEnabled: false,
  pinCode: '123456',
  theme: 'dark',
  currency: 'IDR',
  allowNegativeDefault: false
};

export const INITIAL_ACCOUNTS: FinancialAccount[] = [
  {
    id: 'acc-bca-01',
    name: 'BCA Utama',
    type: 'bca',
    category: 'bank',
    bankName: 'Bank Central Asia',
    accountHolder: 'Akha Pratama',
    accountNumber: '8290-192-381',
    initialBalance: 10000000,
    currentBalance: 14850000,
    colorGradient: 'navy',
    allowNegativeBalance: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z'
  },
  {
    id: 'acc-mandiri-02',
    name: 'Mandiri Tabungan',
    type: 'mandiri',
    category: 'bank',
    bankName: 'Bank Mandiri',
    accountHolder: 'Akha Pratama',
    accountNumber: '137-00-192841-9',
    initialBalance: 25000000,
    currentBalance: 28500000,
    colorGradient: 'mandiri',
    allowNegativeBalance: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-11-21T08:30:00.000Z'
  },
  {
    id: 'acc-dana-03',
    name: 'DANA Belanja',
    type: 'dana',
    category: 'ewallet',
    bankName: 'DANA Indonesia',
    accountHolder: 'Akha Pratama',
    accountNumber: '0812-8899-2310',
    initialBalance: 500000,
    currentBalance: 850000,
    colorGradient: 'dana',
    allowNegativeBalance: false,
    createdAt: '2026-02-15T00:00:00.000Z',
    updatedAt: '2026-11-22T09:15:00.000Z'
  },
  {
    id: 'acc-gopay-04',
    name: 'GoPay Sehari-hari',
    type: 'gopay',
    category: 'ewallet',
    bankName: 'GoTo Financial',
    accountHolder: 'Akha Pratama',
    accountNumber: '0812-8899-2310',
    initialBalance: 300000,
    currentBalance: 420000,
    colorGradient: 'gopay',
    allowNegativeBalance: false,
    createdAt: '2026-02-15T00:00:00.000Z',
    updatedAt: '2026-11-21T14:20:00.000Z'
  },
  {
    id: 'acc-cash-05',
    name: 'Dompet Tunai',
    type: 'cash',
    category: 'cash',
    bankName: 'Uang Fisik',
    accountHolder: 'Akha Pratama',
    initialBalance: 500000,
    currentBalance: 650000,
    colorGradient: 'cash',
    allowNegativeBalance: false,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-11-22T08:00:00.000Z'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-001',
    type: 'income',
    amount: 18500000,
    date: '2026-11-01',
    time: '08:00',
    category: 'Gaji',
    sourceAccount: 'acc-bca-01',
    sourceName: 'PT Nusantara Digital Inovasi',
    note: 'Gaji Pokok & Tunjangan November 2026',
    createdAt: '2026-11-01T08:00:00.000Z'
  },
  {
    id: 'tx-002',
    type: 'income',
    amount: 4500000,
    date: '2026-11-05',
    time: '14:30',
    category: 'Bisnis',
    sourceAccount: 'acc-mandiri-02',
    sourceName: 'Studio Desain Creativa',
    note: 'Pembayaran Termin 1 Proyek UI/UX',
    createdAt: '2026-11-05T14:30:00.000Z'
  },
  {
    id: 'tx-003',
    type: 'expense',
    amount: 875000,
    date: '2026-11-08',
    time: '19:15',
    category: 'Makanan',
    sourceAccount: 'acc-bca-01',
    note: 'Belanja Bahan Makanan Mingguan Superindo',
    createdAt: '2026-11-08T19:15:00.000Z'
  },
  {
    id: 'tx-004',
    type: 'expense',
    amount: 720000,
    date: '2026-11-10',
    time: '10:00',
    category: 'Tagihan',
    sourceAccount: 'acc-mandiri-02',
    note: 'Tagihan Listrik PLN & WiFi Rumah',
    createdAt: '2026-11-10T10:00:00.000Z'
  },
  {
    id: 'tx-005',
    type: 'transfer',
    amount: 500000,
    adminFee: 2500,
    date: '2026-11-12',
    time: '11:20',
    category: 'Transfer',
    sourceAccount: 'acc-bca-01',
    destinationAccount: 'acc-dana-03',
    note: 'Top Up Saldo DANA untuk Belanja Online',
    createdAt: '2026-11-12T11:20:00.000Z'
  },
  {
    id: 'tx-006',
    type: 'expense',
    amount: 58000,
    date: '2026-11-15',
    time: '13:00',
    category: 'Makanan',
    sourceAccount: 'acc-gopay-04',
    note: 'Makan Siang & Es Kopi Susu',
    createdAt: '2026-11-15T13:00:00.000Z'
  },
  {
    id: 'tx-007',
    type: 'expense',
    amount: 150000,
    date: '2026-11-18',
    time: '16:45',
    category: 'Transportasi',
    sourceAccount: 'acc-cash-05',
    note: 'Isi Bensin Pertamax Kendaraan',
    createdAt: '2026-11-18T16:45:00.000Z'
  },
  {
    id: 'tx-008',
    type: 'expense',
    amount: 1250000,
    date: '2026-11-20',
    time: '20:10',
    category: 'Belanja',
    sourceAccount: 'acc-dana-03',
    note: 'Beli Sepatu Olahraga Running Baru',
    createdAt: '2026-11-20T20:10:00.000Z'
  }
];

export const INITIAL_BUDGETS: Budget[] = [
  {
    id: 'bdg-01',
    category: 'Makanan',
    month: '2026-11',
    limitAmount: 3000000
  },
  {
    id: 'bdg-02',
    category: 'Transportasi',
    month: '2026-11',
    limitAmount: 1200000
  },
  {
    id: 'bdg-03',
    category: 'Belanja',
    month: '2026-11',
    limitAmount: 2000000
  },
  {
    id: 'bdg-04',
    category: 'Tagihan',
    month: '2026-11',
    limitAmount: 1500000
  },
  {
    id: 'bdg-05',
    category: 'Hiburan',
    month: '2026-11',
    limitAmount: 800000
  }
];

export const INITIAL_GOALS: SavingsGoal[] = [
  {
    id: 'goal-01',
    name: 'Dana Darurat 6 Bulan',
    targetAmount: 50000000,
    currentAmount: 32500000,
    deadline: '2027-06-30',
    category: 'Keamanan',
    icon: 'shield',
    color: 'emerald',
    createdAt: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'goal-02',
    name: 'Liburan ke Raja Ampat',
    targetAmount: 25000000,
    currentAmount: 18000000,
    deadline: '2027-03-31',
    category: 'Liburan',
    icon: 'plane',
    color: 'sky',
    createdAt: '2026-03-01T00:00:00.000Z'
  },
  {
    id: 'goal-03',
    name: 'Beli Kendaraan Baru',
    targetAmount: 120000000,
    currentAmount: 45000000,
    deadline: '2027-12-31',
    category: 'Aset',
    icon: 'car',
    color: 'purple',
    createdAt: '2026-01-15T00:00:00.000Z'
  }
];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-01',
    title: 'Gaji Masuk!',
    message: 'Pemasukan gaji sebesar Rp 18.500.000 telah masuk ke rekening BCA Utama.',
    type: 'success',
    date: '2026-11-01',
    read: true,
    timestamp: Date.now() - 86400000 * 20
  },
  {
    id: 'notif-02',
    title: 'Peringatan Anggaran Belanja',
    message: 'Pengeluaran kategori Belanja telah mencapai 62.5% dari batas anggaran.',
    type: 'warning',
    date: '2026-11-20',
    read: false,
    timestamp: Date.now() - 86400000 * 2
  },
  {
    id: 'notif-03',
    title: 'Progress Target Liburan',
    message: 'Target tabungan Raja Ampat kini telah mencapai 72%! Sedikit lagi menuju impian.',
    type: 'info',
    date: '2026-11-21',
    read: false,
    timestamp: Date.now() - 86400000
  }
];
