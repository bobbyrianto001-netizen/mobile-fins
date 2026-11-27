import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import confetti from 'canvas-confetti';
import type {
  FinancialAccount,
  Transaction,
  Budget,
  SavingsGoal,
  AppNotification,
  UserProfile,
  TabType,
  ExpenseCategory
} from '../types';
import {
  INITIAL_ACCOUNTS,
  INITIAL_TRANSACTIONS,
  INITIAL_BUDGETS,
  INITIAL_GOALS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USER
} from './initialData';
import { formatRupiah } from '../utils/formatters';

interface FinancialContextType {
  accounts: FinancialAccount[];
  transactions: Transaction[];
  budgets: Budget[];
  goals: SavingsGoal[];
  notifications: AppNotification[];
  user: UserProfile;
  currentTab: TabType;
  setCurrentTab: (tab: TabType) => void;
  hideBalances: boolean;
  setHideBalances: React.Dispatch<React.SetStateAction<boolean>>;
  isLocked: boolean;
  setIsLocked: (locked: boolean) => void;
  unlockWithPin: (pin: string) => boolean;
  lockApp: () => void;

  // Computed Financial Metrics
  totalBalance: number;
  thisMonthIncome: number;
  thisMonthExpense: number;
  netCashFlow: number;
  balanceGrowthPercentage: number;
  unreadNotificationCount: number;

  // CRUD Operations
  addTransaction: (tx: Omit<Transaction, 'id' | 'createdAt'>) => { success: boolean; message?: string };
  updateTransaction: (tx: Transaction) => { success: boolean; message?: string };
  deleteTransaction: (id: string) => void;

  addAccount: (account: Omit<FinancialAccount, 'id' | 'currentBalance' | 'createdAt' | 'updatedAt'>) => void;
  updateAccount: (account: FinancialAccount) => void;
  deleteAccount: (id: string) => { success: boolean; message?: string };

  addBudget: (budget: Omit<Budget, 'id'>) => void;
  updateBudget: (budget: Budget) => void;
  deleteBudget: (id: string) => void;

  addGoal: (goal: Omit<SavingsGoal, 'id' | 'currentAmount' | 'createdAt'>) => void;
  updateGoal: (goal: SavingsGoal) => void;
  deleteGoal: (id: string) => void;
  depositToGoal: (goalId: string, sourceAccountId: string, amount: number) => { success: boolean; message?: string };

  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  clearNotification: (id: string) => void;
  clearAllNotifications: () => void;

  updateUserProfile: (profile: Partial<UserProfile>) => void;
  exportAllDataJSON: () => string;
  importAllDataJSON: (jsonStr: string) => { success: boolean; message: string };
  resetToDemoData: () => void;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

const STORAGE_KEYS = {
  ACCOUNTS: 'akhafin_accounts_v1',
  TRANSACTIONS: 'akhafin_transactions_v1',
  BUDGETS: 'akhafin_budgets_v1',
  GOALS: 'akhafin_goals_v1',
  NOTIFICATIONS: 'akhafin_notifications_v1',
  USER: 'akhafin_user_v1',
  HIDE_BALANCES: 'akhafin_hide_balances'
};

export const FinancialProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Initial State from localStorage or Defaults
  const [accounts, setAccounts] = useState<FinancialAccount[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    return saved ? JSON.parse(saved) : INITIAL_ACCOUNTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    return saved ? JSON.parse(saved) : INITIAL_TRANSACTIONS;
  });

  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BUDGETS);
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  const [goals, setGoals] = useState<SavingsGoal[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.GOALS);
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER);
    return saved ? JSON.parse(saved) : INITIAL_USER;
  });

  const [hideBalances, setHideBalances] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.HIDE_BALANCES);
    return saved ? JSON.parse(saved) : false;
  });

  const [currentTab, setCurrentTab] = useState<TabType>('dashboard');
  const [isLocked, setIsLocked] = useState<boolean>(() => user.pinEnabled);

  // 2. Persist to localStorage on Changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.HIDE_BALANCES, JSON.stringify(hideBalances));
  }, [hideBalances]);

  // Sync theme class to document element
  useEffect(() => {
    if (user.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [user.theme]);

  // 3. Computed Financial Metrics
  const totalBalance = useMemo(() => {
    return accounts.reduce((sum, acc) => sum + (acc.currentBalance || 0), 0);
  }, [accounts]);

  const currentMonthPrefix = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }, []);

  const lastMonthPrefix = useMemo(() => {
    const now = new Date();
    now.setMonth(now.getMonth() - 1);
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }, []);

  const thisMonthIncome = useMemo(() => {
    return transactions
      .filter((t) => t.type === 'income' && t.date.startsWith(currentMonthPrefix))
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, currentMonthPrefix]);

  const thisMonthExpense = useMemo(() => {
    return transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(currentMonthPrefix))
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions, currentMonthPrefix]);

  const netCashFlow = useMemo(() => {
    return thisMonthIncome - thisMonthExpense;
  }, [thisMonthIncome, thisMonthExpense]);

  const balanceGrowthPercentage = useMemo(() => {
    const lastIncome = transactions
      .filter((t) => t.type === 'income' && t.date.startsWith(lastMonthPrefix))
      .reduce((sum, t) => sum + t.amount, 0);
    const lastExpense = transactions
      .filter((t) => t.type === 'expense' && t.date.startsWith(lastMonthPrefix))
      .reduce((sum, t) => sum + t.amount, 0);
    const lastNet = lastIncome - lastExpense;

    if (lastNet === 0) return 0;
    const diff = netCashFlow - lastNet;
    return Math.round((diff / Math.abs(lastNet)) * 100);
  }, [transactions, lastMonthPrefix, netCashFlow]);

  const unreadNotificationCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  // Helper to add internal notification
  const pushNotification = (
    title: string,
    message: string,
    type: 'success' | 'warning' | 'danger' | 'info'
  ) => {
    const newNotif: AppNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      title,
      message,
      type,
      date: new Date().toISOString().split('T')[0],
      read: false,
      timestamp: Date.now()
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  // 4. Transaction Operations
  const addTransaction = (txData: Omit<Transaction, 'id' | 'createdAt'>): { success: boolean; message?: string } => {
    const newTx: Transaction = {
      ...txData,
      id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      createdAt: new Date().toISOString()
    };

    const sourceAcc = accounts.find((a) => a.id === txData.sourceAccount);
    if (!sourceAcc) {
      return { success: false, message: 'Rekening sumber tidak ditemukan.' };
    }

    // A. Expense Validation
    if (txData.type === 'expense') {
      const isNegativeAllowed = sourceAcc.allowNegativeBalance || user.allowNegativeDefault;
      if (!isNegativeAllowed && sourceAcc.currentBalance < txData.amount) {
        return {
          success: false,
          message: `Saldo tidak mencukupi! Saldo ${sourceAcc.name} saat ini ${formatRupiah(sourceAcc.currentBalance)}, nominal pengeluaran ${formatRupiah(txData.amount)}.`
        };
      }

      // Deduct balance
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === sourceAcc.id
            ? { ...acc, currentBalance: acc.currentBalance - txData.amount, updatedAt: new Date().toISOString() }
            : acc
        )
      );

      // Check Low Balance Alert (< Rp 50.000)
      const postBalance = sourceAcc.currentBalance - txData.amount;
      if (postBalance <= 50000 && postBalance >= 0) {
        pushNotification(
          'Peringatan Saldo Rendah!',
          `Saldo ${sourceAcc.name} tersisa ${formatRupiah(postBalance)}. Harap perhatikan sisa dana Anda.`,
          'warning'
        );
      }

      // Check Budget Limit Alerts
      const categoryBudget = budgets.find(
        (b) => b.category === txData.category && b.month === currentMonthPrefix
      );
      if (categoryBudget) {
        const currentSpent = transactions
          .filter((t) => t.type === 'expense' && t.category === txData.category && t.date.startsWith(currentMonthPrefix))
          .reduce((sum, t) => sum + t.amount, 0);
        const newTotalSpent = currentSpent + txData.amount;
        const percentage = Math.round((newTotalSpent / categoryBudget.limitAmount) * 100);

        if (percentage >= 100) {
          pushNotification(
            'Anggaran Terlampaui!',
            `Pengeluaran kategori ${txData.category} telah mencapai ${formatRupiah(newTotalSpent)} (100% dari batas ${formatRupiah(categoryBudget.limitAmount)}).`,
            'danger'
          );
        } else if (percentage >= 80) {
          pushNotification(
            'Anggaran Mendekati Batas!',
            `Pengeluaran kategori ${txData.category} telah mencapai ${percentage}% dari batas anggaran bulanan.`,
            'warning'
          );
        }
      }

      pushNotification(
        'Pengeluaran Dicatat',
        `Pengeluaran ${txData.category} sebesar ${formatRupiah(txData.amount)} dari ${sourceAcc.name} berhasil disimpan.`,
        'success'
      );
    }

    // B. Income Execution
    else if (txData.type === 'income') {
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === sourceAcc.id
            ? { ...acc, currentBalance: acc.currentBalance + txData.amount, updatedAt: new Date().toISOString() }
            : acc
        )
      );

      pushNotification(
        'Pemasukan Diterima!',
        `Pemasukan ${txData.category} sebesar ${formatRupiah(txData.amount)} berhasil masuk ke ${sourceAcc.name}.`,
        'success'
      );
    }

    // C. Transfer Execution
    else if (txData.type === 'transfer') {
      if (!txData.destinationAccount) {
        return { success: false, message: 'Rekening tujuan transfer belum dipilih.' };
      }
      if (txData.sourceAccount === txData.destinationAccount) {
        return { success: false, message: 'Rekening asal dan rekening tujuan tidak boleh sama.' };
      }

      const destAcc = accounts.find((a) => a.id === txData.destinationAccount);
      if (!destAcc) {
        return { success: false, message: 'Rekening tujuan tidak ditemukan.' };
      }

      const totalDeduction = txData.amount + (txData.adminFee || 0);
      const isNegativeAllowed = sourceAcc.allowNegativeBalance || user.allowNegativeDefault;
      if (!isNegativeAllowed && sourceAcc.currentBalance < totalDeduction) {
        return {
          success: false,
          message: `Saldo tidak mencukupi untuk transfer! Saldo ${sourceAcc.name}: ${formatRupiah(sourceAcc.currentBalance)}, dibutuhkan: ${formatRupiah(totalDeduction)} (termasuk biaya admin).`
        };
      }

      // Update source & destination balances atomically
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === sourceAcc.id) {
            return {
              ...acc,
              currentBalance: acc.currentBalance - totalDeduction,
              updatedAt: new Date().toISOString()
            };
          }
          if (acc.id === destAcc.id) {
            return {
              ...acc,
              currentBalance: acc.currentBalance + txData.amount,
              updatedAt: new Date().toISOString()
            };
          }
          return acc;
        })
      );

      pushNotification(
        'Transfer Berhasil',
        `Transfer sebesar ${formatRupiah(txData.amount)} dari ${sourceAcc.name} ke ${destAcc.name} berhasil.`,
        'success'
      );
    }

    // Save transaction
    setTransactions((prev) => [newTx, ...prev]);
    return { success: true };
  };

  const deleteTransaction = (id: string) => {
    const tx = transactions.find((t) => t.id === id);
    if (!tx) return;

    // Rollback balance impact
    setAccounts((prev) =>
      prev.map((acc) => {
        if (tx.type === 'income' && acc.id === tx.sourceAccount) {
          return { ...acc, currentBalance: acc.currentBalance - tx.amount };
        }
        if (tx.type === 'expense' && acc.id === tx.sourceAccount) {
          return { ...acc, currentBalance: acc.currentBalance + tx.amount };
        }
        if (tx.type === 'transfer') {
          if (acc.id === tx.sourceAccount) {
            return { ...acc, currentBalance: acc.currentBalance + tx.amount + (tx.adminFee || 0) };
          }
          if (acc.id === tx.destinationAccount) {
            return { ...acc, currentBalance: acc.currentBalance - tx.amount };
          }
        }
        return acc;
      })
    );

    setTransactions((prev) => prev.filter((t) => t.id !== id));
    pushNotification('Transaksi Dihapus', `Transaksi sebesar ${formatRupiah(tx.amount)} telah dihapus dan saldo dikembalikan.`, 'info');
  };

  const updateTransaction = (updatedTx: Transaction): { success: boolean; message?: string } => {
    const oldTx = transactions.find((t) => t.id === updatedTx.id);
    if (!oldTx) return { success: false, message: 'Transaksi tidak ditemukan.' };

    // 1. Rollback old transaction impact
    const rolledBackAccounts = accounts.map((acc) => {
      let bal = acc.currentBalance;
      if (oldTx.type === 'income' && acc.id === oldTx.sourceAccount) {
        bal -= oldTx.amount;
      } else if (oldTx.type === 'expense' && acc.id === oldTx.sourceAccount) {
        bal += oldTx.amount;
      } else if (oldTx.type === 'transfer') {
        if (acc.id === oldTx.sourceAccount) {
          bal += oldTx.amount + (oldTx.adminFee || 0);
        } else if (acc.id === oldTx.destinationAccount) {
          bal -= oldTx.amount;
        }
      }
      return { ...acc, currentBalance: bal };
    });

    // 2. Validate new transaction against rolledBackAccounts
    const newSource = rolledBackAccounts.find((a) => a.id === updatedTx.sourceAccount);
    if (!newSource) return { success: false, message: 'Rekening sumber tidak valid.' };

    if (updatedTx.type === 'expense') {
      const allowNeg = newSource.allowNegativeBalance || user.allowNegativeDefault;
      if (!allowNeg && newSource.currentBalance < updatedTx.amount) {
        return {
          success: false,
          message: `Saldo tidak mencukupi untuk perubahan ini! Saldo tersedia: ${formatRupiah(newSource.currentBalance)}.`
        };
      }
    } else if (updatedTx.type === 'transfer') {
      if (updatedTx.sourceAccount === updatedTx.destinationAccount) {
        return { success: false, message: 'Rekening asal dan tujuan tidak boleh sama.' };
      }
      const totalDed = updatedTx.amount + (updatedTx.adminFee || 0);
      const allowNeg = newSource.allowNegativeBalance || user.allowNegativeDefault;
      if (!allowNeg && newSource.currentBalance < totalDed) {
        return {
          success: false,
          message: `Saldo tidak mencukupi untuk transfer ini! Dibutuhkan: ${formatRupiah(totalDed)}.`
        };
      }
    }

    // 3. Apply new transaction impact
    const finalAccounts = rolledBackAccounts.map((acc) => {
      let bal = acc.currentBalance;
      if (updatedTx.type === 'income' && acc.id === updatedTx.sourceAccount) {
        bal += updatedTx.amount;
      } else if (updatedTx.type === 'expense' && acc.id === updatedTx.sourceAccount) {
        bal -= updatedTx.amount;
      } else if (updatedTx.type === 'transfer') {
        if (acc.id === updatedTx.sourceAccount) {
          bal -= updatedTx.amount + (updatedTx.adminFee || 0);
        } else if (acc.id === updatedTx.destinationAccount) {
          bal += updatedTx.amount;
        }
      }
      return { ...acc, currentBalance: bal, updatedAt: new Date().toISOString() };
    });

    setAccounts(finalAccounts);
    setTransactions((prev) => prev.map((t) => (t.id === updatedTx.id ? updatedTx : t)));
    pushNotification('Transaksi Diperbarui', `Transaksi sebesar ${formatRupiah(updatedTx.amount)} berhasil diperbarui.`, 'success');
    return { success: true };
  };

  // 5. Account Operations
  const addAccount = (accData: Omit<FinancialAccount, 'id' | 'currentBalance' | 'createdAt' | 'updatedAt'>) => {
    const newAcc: FinancialAccount = {
      ...accData,
      id: `acc-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      currentBalance: accData.initialBalance,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setAccounts((prev) => [...prev, newAcc]);
    pushNotification('Akun Ditambahkan', `Rekening / e-wallet ${newAcc.name} berhasil ditambahkan dengan saldo awal ${formatRupiah(newAcc.initialBalance)}.`, 'success');
  };

  const updateAccount = (acc: FinancialAccount) => {
    setAccounts((prev) => prev.map((a) => (a.id === acc.id ? { ...acc, updatedAt: new Date().toISOString() } : a)));
    pushNotification('Akun Diperbarui', `Informasi rekening ${acc.name} berhasil disimpan.`, 'success');
  };

  const deleteAccount = (id: string): { success: boolean; message?: string } => {
    if (accounts.length <= 1) {
      return { success: false, message: 'Anda harus memiliki setidaknya satu akun keuangan.' };
    }
    const hasTransactions = transactions.some((t) => t.sourceAccount === id || t.destinationAccount === id);
    if (hasTransactions) {
      return {
        success: false,
        message: 'Akun ini memiliki riwayat transaksi terkait. Hapus transaksi terkait terlebih dahulu sebelum menghapus akun.'
      };
    }
    setAccounts((prev) => prev.filter((a) => a.id !== id));
    pushNotification('Akun Dihapus', 'Rekening berhasil dihapus.', 'info');
    return { success: true };
  };

  // 6. Budget Operations
  const addBudget = (budgetData: Omit<Budget, 'id'>) => {
    const existing = budgets.find((b) => b.category === budgetData.category && b.month === budgetData.month);
    if (existing) {
      updateBudget({ ...existing, limitAmount: budgetData.limitAmount });
      return;
    }
    const newBudget: Budget = {
      ...budgetData,
      id: `bdg-${Date.now()}`
    };
    setBudgets((prev) => [...prev, newBudget]);
    pushNotification('Anggaran Dibuat', `Batas anggaran untuk ${budgetData.category} sebesar ${formatRupiah(budgetData.limitAmount)} telah diatur.`, 'success');
  };

  const updateBudget = (budget: Budget) => {
    setBudgets((prev) => prev.map((b) => (b.id === budget.id ? budget : b)));
    pushNotification('Anggaran Diperbarui', `Anggaran kategori ${budget.category} diperbarui menjadi ${formatRupiah(budget.limitAmount)}.`, 'success');
  };

  const deleteBudget = (id: string) => {
    setBudgets((prev) => prev.filter((b) => b.id !== id));
    pushNotification('Anggaran Dihapus', 'Anggaran kategori berhasil dihapus.', 'info');
  };

  // 7. Savings Goal Operations
  const addGoal = (goalData: Omit<SavingsGoal, 'id' | 'currentAmount' | 'createdAt'>) => {
    const newGoal: SavingsGoal = {
      ...goalData,
      id: `goal-${Date.now()}`,
      currentAmount: 0,
      createdAt: new Date().toISOString()
    };
    setGoals((prev) => [...prev, newGoal]);
    pushNotification('Target Baru Dibuat', `Target finansial "${newGoal.name}" sebesar ${formatRupiah(newGoal.targetAmount)} berhasil dibuat. Semangat mencapai target!`, 'success');
  };

  const updateGoal = (goal: SavingsGoal) => {
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? goal : g)));
    pushNotification('Target Diperbarui', `Target finansial "${goal.name}" berhasil diperbarui.`, 'success');
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
    pushNotification('Target Dihapus', 'Target finansial telah dihapus.', 'info');
  };

  const depositToGoal = (goalId: string, sourceAccountId: string, amount: number): { success: boolean; message?: string } => {
    if (amount <= 0) return { success: false, message: 'Nominal tabungan harus lebih dari 0.' };

    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return { success: false, message: 'Target finansial tidak ditemukan.' };

    const sourceAcc = accounts.find((a) => a.id === sourceAccountId);
    if (!sourceAcc) return { success: false, message: 'Rekening sumber tidak ditemukan.' };

    const isNegativeAllowed = sourceAcc.allowNegativeBalance || user.allowNegativeDefault;
    if (!isNegativeAllowed && sourceAcc.currentBalance < amount) {
      return {
        success: false,
        message: `Saldo ${sourceAcc.name} tidak mencukupi (${formatRupiah(sourceAcc.currentBalance)}).`
      };
    }

    // 1. Deduct from Account
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === sourceAcc.id
          ? { ...acc, currentBalance: acc.currentBalance - amount, updatedAt: new Date().toISOString() }
          : acc
      )
    );

    // 2. Add to Goal
    const newGoalAmount = goal.currentAmount + amount;
    const isCompleted = newGoalAmount >= goal.targetAmount;

    setGoals((prev) =>
      prev.map((g) => (g.id === goalId ? { ...g, currentAmount: newGoalAmount } : g))
    );

    // 3. Record transaction as expense under "Investasi" or tabungan note
    const tabunganTx: Transaction = {
      id: `tx-goal-${Date.now()}`,
      type: 'expense',
      amount,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      category: 'Lainnya',
      sourceAccount: sourceAccountId,
      note: `Alokasi Tabungan: ${goal.name}`,
      createdAt: new Date().toISOString()
    };
    setTransactions((prev) => [tabunganTx, ...prev]);

    // Celebration if 100% completed
    if (isCompleted) {
      try {
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // ignore if confetti unavailable
      }
      pushNotification(
        'Selamat! Target Tercapai!',
        `Luar biasa! Target tabungan "${goal.name}" sebesar ${formatRupiah(goal.targetAmount)} telah 100% tercapai!`,
        'success'
      );
    } else {
      pushNotification(
        'Tabungan Bertambah!',
        `Berhasil menyetor ${formatRupiah(amount)} dari ${sourceAcc.name} ke target "${goal.name}".`,
        'success'
      );
    }

    return { success: true };
  };

  // 8. Notification Operations
  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // 9. User Profile & Security Operations
  const updateUserProfile = (newProfile: Partial<UserProfile>) => {
    setUser((prev) => {
      const updated = { ...prev, ...newProfile };
      return updated;
    });
    pushNotification('Profil Disimpan', 'Perubahan pengaturan profil berhasil disimpan.', 'success');
  };

  const unlockWithPin = (pin: string): boolean => {
    if (!user.pinEnabled || user.pinCode === pin) {
      setIsLocked(false);
      return true;
    }
    return false;
  };

  const lockApp = () => {
    if (user.pinEnabled) {
      setIsLocked(true);
    }
  };

  // 10. Backup & Restore Operations
  const exportAllDataJSON = (): string => {
    const backup = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      user,
      accounts,
      transactions,
      budgets,
      goals,
      notifications
    };
    return JSON.stringify(backup, null, 2);
  };

  const importAllDataJSON = (jsonStr: string): { success: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonStr);
      if (!parsed.accounts || !parsed.transactions) {
        return { success: false, message: 'Format data JSON tidak valid untuk AkhaFin.' };
      }
      if (parsed.user) setUser(parsed.user);
      if (parsed.accounts) setAccounts(parsed.accounts);
      if (parsed.transactions) setTransactions(parsed.transactions);
      if (parsed.budgets) setBudgets(parsed.budgets);
      if (parsed.goals) setGoals(parsed.goals);
      if (parsed.notifications) setNotifications(parsed.notifications);

      pushNotification('Data Dipulihkan', 'Semua data keuangan berhasil dipulihkan dari cadangan.', 'success');
      return { success: true, message: 'Data berhasil diimpor sepenuhnya!' };
    } catch {
      return { success: false, message: 'Gagal memproses file cadangan. Pastikan file berupa JSON yang valid.' };
    }
  };

  const resetToDemoData = () => {
    setAccounts(INITIAL_ACCOUNTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setBudgets(INITIAL_BUDGETS);
    setGoals(INITIAL_GOALS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setUser(INITIAL_USER);
    setIsLocked(false);
    pushNotification('Data Demo Dimuat', 'Data keuangan telah direset ke set data demo awal.', 'info');
  };

  return (
    <FinancialContext.Provider
      value={{
        accounts,
        transactions,
        budgets,
        goals,
        notifications,
        user,
        currentTab,
        setCurrentTab,
        hideBalances,
        setHideBalances,
        isLocked,
        setIsLocked,
        unlockWithPin,
        lockApp,
        totalBalance,
        thisMonthIncome,
        thisMonthExpense,
        netCashFlow,
        balanceGrowthPercentage,
        unreadNotificationCount,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addAccount,
        updateAccount,
        deleteAccount,
        addBudget,
        updateBudget,
        deleteBudget,
        addGoal,
        updateGoal,
        deleteGoal,
        depositToGoal,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        clearNotification,
        clearAllNotifications,
        updateUserProfile,
        exportAllDataJSON,
        importAllDataJSON,
        resetToDemoData
      }}
    >
      {children}
    </FinancialContext.Provider>
  );
};

export const useFinancial = () => {
  const context = useContext(FinancialContext);
  if (!context) {
    throw new Error('useFinancial must be used within a FinancialProvider');
  }
  return context;
};
