import React, { useState } from 'react';
import { FinancialProvider, useFinancial } from './context/FinancialContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { DashboardTab } from './pages/DashboardTab';
import { TransactionsTab } from './pages/TransactionsTab';
import { AnalyticsTab } from './pages/AnalyticsTab';
import { BudgetsGoalsTab } from './pages/BudgetsGoalsTab';
import { AccountsTab } from './pages/AccountsTab';
import { ProfileTab } from './pages/ProfileTab';

// Modals
import { TransactionModal } from './components/TransactionModal';
import { TransactionDetailModal } from './components/TransactionDetailModal';
import { AddAccountModal } from './components/AddAccountModal';
import { AddBudgetModal } from './components/AddBudgetModal';
import { AddGoalModal } from './components/AddGoalModal';
import { DepositGoalModal } from './components/DepositGoalModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { PWAInstallModal } from './components/PWAInstallModal';
import { PinLockScreen } from './components/PinLockScreen';

import type { Transaction, FinancialAccount, Budget, SavingsGoal, TransactionType, TabType } from './types';

const MainApp: React.FC = () => {
  const { currentTab, setCurrentTab, user } = useFinancial();

  // Modal States
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txModalType, setTxModalType] = useState<TransactionType>('expense');
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  const [selectedTxDetail, setSelectedTxDetail] = useState<Transaction | null>(null);

  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<FinancialAccount | null>(null);

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  const [isDepositModalOpen, setIsDepositModalOpen] = useState(false);
  const [depositingGoal, setDepositingGoal] = useState<SavingsGoal | null>(null);

  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isPWAInstallOpen, setIsPWAInstallOpen] = useState(false);

  // Filter transaction by account helper
  const [filterAccountId, setFilterAccountId] = useState<string | null>(null);

  const handleOpenTransactionModal = (type: TransactionType = 'expense', txToEdit?: Transaction) => {
    setTxModalType(type);
    setEditingTransaction(txToEdit || null);
    setIsTxModalOpen(true);
  };

  const handleFilterTransactionsByAccount = (accountId: string) => {
    setFilterAccountId(accountId);
    setCurrentTab('transactions');
  };

  return (
    <div className="min-h-screen bg-[#0A1128] text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-white">
      {/* PIN Lock Screen Overlay if active */}
      <PinLockScreen />

      {/* Mobile-First Shell */}
      <div className="w-full max-w-md mx-auto flex-1 flex flex-col relative bg-[#0A1128] shadow-2xl border-x border-slate-900/40 min-h-screen">
        {/* Top Header */}
        <Header
          onOpenNotifications={() => setIsNotificationsOpen(true)}
          onOpenPWAInstall={() => setIsPWAInstallOpen(true)}
        />

        {/* Dynamic Main Body Content */}
        <main className="flex-1 px-4 pt-4 pb-20">
          {currentTab === 'dashboard' && (
            <DashboardTab
              onOpenTransactionModal={(type) => handleOpenTransactionModal(type)}
              onOpenAddAccountModal={() => {
                setEditingAccount(null);
                setIsAccountModalOpen(true);
              }}
              onSelectTransaction={(tx) => setSelectedTxDetail(tx)}
              onSelectAccount={(acc) => {
                setEditingAccount(acc);
                setIsAccountModalOpen(true);
              }}
              onGoToTransactions={() => setCurrentTab('transactions')}
              onGoToAccounts={() => setCurrentTab('accounts')}
            />
          )}

          {currentTab === 'transactions' && (
            <TransactionsTab
              onSelectTransaction={(tx) => setSelectedTxDetail(tx)}
              onOpenAddModal={() => handleOpenTransactionModal('expense')}
              filterAccountId={filterAccountId}
            />
          )}

          {currentTab === 'analytics' && <AnalyticsTab />}

          {currentTab === 'budgets' && (
            <BudgetsGoalsTab
              onOpenAddBudgetModal={(budget) => {
                setEditingBudget(budget || null);
                setIsBudgetModalOpen(true);
              }}
              onOpenAddGoalModal={(goal) => {
                setEditingGoal(goal || null);
                setIsGoalModalOpen(true);
              }}
              onOpenDepositGoalModal={(goal) => {
                setDepositingGoal(goal);
                setIsDepositModalOpen(true);
              }}
            />
          )}

          {currentTab === 'accounts' && (
            <AccountsTab
              onOpenAddAccountModal={(acc) => {
                setEditingAccount(acc || null);
                setIsAccountModalOpen(true);
              }}
              onFilterTransactionsByAccount={handleFilterTransactionsByAccount}
            />
          )}

          {currentTab === 'profile' && (
            <ProfileTab onOpenPWAInstall={() => setIsPWAInstallOpen(true)} />
          )}
        </main>

        {/* Mobile Sticky Bottom Navigation */}
        <BottomNav
          currentTab={currentTab}
          onChangeTab={(tab) => {
            setFilterAccountId(null);
            setCurrentTab(tab);
          }}
          onOpenQuickAdd={() => handleOpenTransactionModal('expense')}
        />
      </div>

      {/* Modals & Drawers */}
      <TransactionModal
        isOpen={isTxModalOpen}
        onClose={() => {
          setIsTxModalOpen(false);
          setEditingTransaction(null);
        }}
        editingTransaction={editingTransaction}
        defaultType={txModalType}
      />

      <TransactionDetailModal
        transaction={selectedTxDetail}
        onClose={() => setSelectedTxDetail(null)}
        onEdit={(tx) => handleOpenTransactionModal(tx.type, tx)}
      />

      <AddAccountModal
        isOpen={isAccountModalOpen}
        onClose={() => {
          setIsAccountModalOpen(false);
          setEditingAccount(null);
        }}
        editingAccount={editingAccount}
      />

      <AddBudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => {
          setIsBudgetModalOpen(false);
          setEditingBudget(null);
        }}
        editingBudget={editingBudget}
      />

      <AddGoalModal
        isOpen={isGoalModalOpen}
        onClose={() => {
          setIsGoalModalOpen(false);
          setEditingGoal(null);
        }}
        editingGoal={editingGoal}
      />

      <DepositGoalModal
        goal={depositingGoal}
        isOpen={isDepositModalOpen}
        onClose={() => {
          setIsDepositModalOpen(false);
          setDepositingGoal(null);
        }}
      />

      <NotificationDrawer
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <PWAInstallModal
        isOpen={isPWAInstallOpen}
        onClose={() => setIsPWAInstallOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <FinancialProvider>
      <MainApp />
    </FinancialProvider>
  );
}
