import type { AccountType } from '../types';

/**
 * Format number into Indonesian Rupiah (e.g., Rp 1.000.000)
 */
export function formatRupiah(amount: number | null | undefined, withPrefix: boolean = true): string {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return withPrefix ? 'Rp 0' : '0';
  }
  
  const isNegative = amount < 0;
  const absAmount = Math.abs(Math.round(amount));
  
  // Format with dot thousand separator
  const formatted = absAmount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  if (withPrefix) {
    return isNegative ? `-Rp ${formatted}` : `Rp ${formatted}`;
  }
  return isNegative ? `-${formatted}` : formatted;
}

/**
 * Parse numeric input from Rupiah string input
 */
export function parseRupiahInput(value: string): number {
  const clean = value.replace(/[^0-9]/g, '');
  return clean ? parseInt(clean, 10) : 0;
}

/**
 * Format Date to readable Indonesian string (e.g. 22 Nov 2026)
 */
export function formatIndoDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
  ];
  
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();
  
  return `${day} ${month} ${year}`;
}

/**
 * Format relative date (Hari Ini, Kemarin, dsb)
 */
export function formatRelativeDate(dateStr: string): string {
  if (!dateStr) return '';
  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];
  
  if (dateStr === todayStr) {
    return 'Hari Ini';
  } else if (dateStr === yesterdayStr) {
    return 'Kemarin';
  }
  return formatIndoDate(dateStr);
}

/**
 * Get visual branding and styling for each bank or e-wallet type
 */
export interface BankMeta {
  name: string;
  category: 'bank' | 'ewallet' | 'cash';
  color: string;
  gradient: string;
  badgeBg: string;
  badgeText: string;
  shortCode: string;
}

export const BANK_METAS: Record<AccountType, BankMeta> = {
  bca: {
    name: 'Bank BCA',
    category: 'bank',
    color: '#005BAA',
    gradient: 'from-[#003B75] via-[#005BAA] to-[#0072CE]',
    badgeBg: 'bg-blue-900/60',
    badgeText: 'text-blue-300',
    shortCode: 'BCA'
  },
  mandiri: {
    name: 'Bank Mandiri',
    category: 'bank',
    color: '#002B49',
    gradient: 'from-[#00223D] via-[#003B64] to-[#B38E33]',
    badgeBg: 'bg-amber-900/50',
    badgeText: 'text-amber-300',
    shortCode: 'MDR'
  },
  bri: {
    name: 'Bank BRI',
    category: 'bank',
    color: '#00529C',
    gradient: 'from-[#003566] via-[#00529C] to-[#0077B6]',
    badgeBg: 'bg-sky-900/50',
    badgeText: 'text-sky-300',
    shortCode: 'BRI'
  },
  bni: {
    name: 'Bank BNI',
    category: 'bank',
    color: '#F15A24',
    gradient: 'from-[#005B60] via-[#007A80] to-[#E65100]',
    badgeBg: 'bg-teal-900/50',
    badgeText: 'text-teal-300',
    shortCode: 'BNI'
  },
  cimb: {
    name: 'CIMB Niaga',
    category: 'bank',
    color: '#7E1119',
    gradient: 'from-[#500B10] via-[#7E1119] to-[#A81822]',
    badgeBg: 'bg-red-900/50',
    badgeText: 'text-red-300',
    shortCode: 'CIMB'
  },
  jago: {
    name: 'Bank Jago',
    category: 'bank',
    color: '#FF692E',
    gradient: 'from-[#2B1B4A] via-[#4A1E6D] to-[#FF692E]',
    badgeBg: 'bg-purple-900/50',
    badgeText: 'text-purple-300',
    shortCode: 'JAGO'
  },
  seabank: {
    name: 'SeaBank',
    category: 'bank',
    color: '#FF5722',
    gradient: 'from-[#E64A19] via-[#FF5722] to-[#FF8A65]',
    badgeBg: 'bg-orange-900/50',
    badgeText: 'text-orange-300',
    shortCode: 'SEA'
  },
  bank_other: {
    name: 'Bank Lainnya',
    category: 'bank',
    color: '#1E293B',
    gradient: 'from-[#0F172A] via-[#1E293B] to-[#334155]',
    badgeBg: 'bg-slate-800',
    badgeText: 'text-slate-300',
    shortCode: 'BANK'
  },
  dana: {
    name: 'DANA',
    category: 'ewallet',
    color: '#108EE9',
    gradient: 'from-[#006BB3] via-[#108EE9] to-[#38A9FF]',
    badgeBg: 'bg-cyan-900/50',
    badgeText: 'text-cyan-300',
    shortCode: 'DANA'
  },
  gopay: {
    name: 'GoPay',
    category: 'ewallet',
    color: '#00AA13',
    gradient: 'from-[#006E0D] via-[#00AA13] to-[#2ECC71]',
    badgeBg: 'bg-emerald-900/50',
    badgeText: 'text-emerald-300',
    shortCode: 'GOPAY'
  },
  ovo: {
    name: 'OVO',
    category: 'ewallet',
    color: '#4C3494',
    gradient: 'from-[#321B66] via-[#4C3494] to-[#7340D3]',
    badgeBg: 'bg-purple-900/50',
    badgeText: 'text-purple-300',
    shortCode: 'OVO'
  },
  shopeepay: {
    name: 'ShopeePay',
    category: 'ewallet',
    color: '#EE4D2D',
    gradient: 'from-[#B82B10] via-[#EE4D2D] to-[#FF7043]',
    badgeBg: 'bg-rose-900/50',
    badgeText: 'text-rose-300',
    shortCode: 'SPAY'
  },
  linkaja: {
    name: 'LinkAja',
    category: 'ewallet',
    color: '#ED1C24',
    gradient: 'from-[#A80B12] via-[#ED1C24] to-[#FF5252]',
    badgeBg: 'bg-red-900/50',
    badgeText: 'text-red-300',
    shortCode: 'LINK'
  },
  wallet_other: {
    name: 'E-Wallet Lainnya',
    category: 'ewallet',
    color: '#334155',
    gradient: 'from-[#1E293B] via-[#334155] to-[#475569]',
    badgeBg: 'bg-slate-800',
    badgeText: 'text-slate-300',
    shortCode: 'E-WAL'
  },
  cash: {
    name: 'Uang Tunai / Cash',
    category: 'cash',
    color: '#059669',
    gradient: 'from-[#064E3B] via-[#059669] to-[#10B981]',
    badgeBg: 'bg-emerald-950',
    badgeText: 'text-emerald-400',
    shortCode: 'CASH'
  }
};
