export const APP_NAME = 'AkhaFin';
export const APP_TAGLINE = 'Smart Financial, Better Future.';

export type AccountCategory = 'bank' | 'ewallet' | 'cash';

export type AccountType = 
  | 'bca' 
  | 'bri' 
  | 'bni' 
  | 'mandiri' 
  | 'cimb' 
  | 'jago' 
  | 'seabank' 
  | 'bank_other' 
  | 'dana' 
  | 'ovo' 
  | 'gopay' 
  | 'shopeepay' 
  | 'linkaja' 
  | 'wallet_other' 
  | 'cash';

export interface FinancialAccount {
  id: string;
  name: string;
  type: AccountType;
  category: AccountCategory;
  bankName: string;
  accountHolder: string;
  accountNumber?: string;
  initialBalance: number;
  currentBalance: number;
  colorGradient: string;
  allowNegativeBalance: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export type IncomeCategory = 
  | 'Gaji' 
  | 'Bisnis' 
  | 'Penjualan' 
  | 'Bonus' 
  | 'Investasi' 
  | 'Hadiah' 
  | 'Pendapatan Lainnya';

export type ExpenseCategory = 
  | 'Makanan' 
  | 'Transportasi' 
  | 'Belanja' 
  | 'Tagihan' 
  | 'Pendidikan' 
  | 'Kesehatan' 
  | 'Hiburan' 
  | 'Cicilan' 
  | 'Rumah Tangga' 
  | 'Lainnya';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  category: string;
  sourceAccount: string; // accountId
  destinationAccount?: string; // accountId for transfer
  adminFee?: number; // for transfer
  sourceName?: string; // for income (e.g., PT ABC / Klien)
  paymentMethod?: string;
  note?: string;
  receiptImage?: string; // base64 string
  createdAt: string;
}

export interface Budget {
  id: string;
  category: ExpenseCategory;
  month: string; // YYYY-MM
  limitAmount: number;
  spentAmount?: number;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string; // YYYY-MM-DD
  category: string;
  icon: string;
  color: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'success' | 'warning' | 'danger' | 'info';
  date: string;
  read: boolean;
  timestamp: number;
  actionUrl?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  pinEnabled: boolean;
  pinCode?: string;
  theme: 'dark' | 'light';
  currency: string;
  allowNegativeDefault: boolean;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

export type TabType = 'dashboard' | 'transactions' | 'analytics' | 'budgets' | 'accounts' | 'profile';
