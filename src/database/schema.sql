-- ==============================================================================
-- AKHAFIN SMART FINANCIAL MANAGEMENT
-- Database Schema & Row Level Security (PostgreSQL & Supabase)
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. USERS / PROFILES TABLE
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    avatar_url TEXT,
    pin_code VARCHAR(6),
    pin_enabled BOOLEAN DEFAULT FALSE,
    currency VARCHAR(10) DEFAULT 'IDR',
    theme VARCHAR(10) DEFAULT 'dark',
    allow_negative_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. FINANCIAL ACCOUNTS TABLE (Rekening Bank, E-Wallet, Cash)
CREATE TABLE IF NOT EXISTS public.financial_accounts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL, -- 'bca', 'bri', 'dana', 'gopay', 'cash', etc.
    category VARCHAR(20) NOT NULL, -- 'bank', 'ewallet', 'cash'
    bank_name VARCHAR(100) NOT NULL,
    account_holder VARCHAR(150) NOT NULL,
    account_number VARCHAR(100),
    initial_balance NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    current_balance NUMERIC(15, 2) NOT NULL DEFAULT 0.00,
    color_gradient VARCHAR(50) DEFAULT 'navy',
    allow_negative_balance BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TRANSACTION CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.transaction_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE, -- NULL for default system categories
    name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL, -- 'income' or 'expense'
    icon VARCHAR(50),
    color VARCHAR(30),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL, -- 'income', 'expense', 'transfer'
    amount NUMERIC(15, 2) NOT NULL CHECK (amount > 0),
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    time TIME NOT NULL DEFAULT CURRENT_TIME,
    category VARCHAR(100) NOT NULL,
    source_account_id UUID NOT NULL REFERENCES public.financial_accounts(id) ON DELETE CASCADE,
    destination_account_id UUID REFERENCES public.financial_accounts(id) ON DELETE CASCADE, -- For transfers
    admin_fee NUMERIC(15, 2) DEFAULT 0.00 CHECK (admin_fee >= 0),
    source_name VARCHAR(150), -- Sumber pemasukan
    payment_method VARCHAR(50),
    note TEXT,
    receipt_image_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT chk_transfer_diff_accounts CHECK (
        (type <> 'transfer') OR (destination_account_id IS NOT NULL AND source_account_id <> destination_account_id)
    )
);

-- 6. BUDGETS TABLE (Anggaran Bulanan per Kategori)
CREATE TABLE IF NOT EXISTS public.budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    month VARCHAR(7) NOT NULL, -- YYYY-MM
    limit_amount NUMERIC(15, 2) NOT NULL CHECK (limit_amount > 0),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, category, month)
);

-- 7. SAVINGS GOALS TABLE (Target Finansial)
CREATE TABLE IF NOT EXISTS public.savings_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    name VARCHAR(150) NOT NULL,
    target_amount NUMERIC(15, 2) NOT NULL CHECK (target_amount > 0),
    current_amount NUMERIC(15, 2) NOT NULL DEFAULT 0.00 CHECK (current_amount >= 0),
    deadline DATE NOT NULL,
    category VARCHAR(50),
    icon VARCHAR(50) DEFAULT 'target',
    color VARCHAR(30) DEFAULT 'emerald',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. NOTIFICATIONS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(30) NOT NULL, -- 'success', 'warning', 'danger', 'info'
    read BOOLEAN NOT NULL DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- 9. ATOMIC BALANCE CALCULATION TRIGGER
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.fn_process_transaction_balance()
RETURNS TRIGGER AS $$
BEGIN
    -- HANDLE INSERT
    IF (TG_OP = 'INSERT') THEN
        IF (NEW.type = 'income') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance + NEW.amount, updated_at = NOW()
            WHERE id = NEW.source_account_id;
        ELSIF (NEW.type = 'expense') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance - NEW.amount, updated_at = NOW()
            WHERE id = NEW.source_account_id;
        ELSIF (NEW.type = 'transfer') THEN
            -- Deduct amount + fee from source
            UPDATE public.financial_accounts
            SET current_balance = current_balance - (NEW.amount + COALESCE(NEW.admin_fee, 0)), updated_at = NOW()
            WHERE id = NEW.source_account_id;
            -- Add amount to destination
            UPDATE public.financial_accounts
            SET current_balance = current_balance + NEW.amount, updated_at = NOW()
            WHERE id = NEW.destination_account_id;
        END IF;
        RETURN NEW;

    -- HANDLE DELETE
    ELSIF (TG_OP = 'DELETE') THEN
        IF (OLD.type = 'income') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance - OLD.amount, updated_at = NOW()
            WHERE id = OLD.source_account_id;
        ELSIF (OLD.type = 'expense') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance + OLD.amount, updated_at = NOW()
            WHERE id = OLD.source_account_id;
        ELSIF (OLD.type = 'transfer') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance + (OLD.amount + COALESCE(OLD.admin_fee, 0)), updated_at = NOW()
            WHERE id = OLD.source_account_id;
            UPDATE public.financial_accounts
            SET current_balance = current_balance - OLD.amount, updated_at = NOW()
            WHERE id = OLD.destination_account_id;
        END IF;
        RETURN OLD;

    -- HANDLE UPDATE (Rollback OLD, Apply NEW)
    ELSIF (TG_OP = 'UPDATE') THEN
        -- 1. Rollback OLD
        IF (OLD.type = 'income') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance - OLD.amount
            WHERE id = OLD.source_account_id;
        ELSIF (OLD.type = 'expense') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance + OLD.amount
            WHERE id = OLD.source_account_id;
        ELSIF (OLD.type = 'transfer') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance + (OLD.amount + COALESCE(OLD.admin_fee, 0))
            WHERE id = OLD.source_account_id;
            UPDATE public.financial_accounts
            SET current_balance = current_balance - OLD.amount
            WHERE id = OLD.destination_account_id;
        END IF;

        -- 2. Apply NEW
        IF (NEW.type = 'income') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance + NEW.amount, updated_at = NOW()
            WHERE id = NEW.source_account_id;
        ELSIF (NEW.type = 'expense') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance - NEW.amount, updated_at = NOW()
            WHERE id = NEW.source_account_id;
        ELSIF (NEW.type = 'transfer') THEN
            UPDATE public.financial_accounts
            SET current_balance = current_balance - (NEW.amount + COALESCE(NEW.admin_fee, 0)), updated_at = NOW()
            WHERE id = NEW.source_account_id;
            UPDATE public.financial_accounts
            SET current_balance = current_balance + NEW.amount, updated_at = NOW()
            WHERE id = NEW.destination_account_id;
        END IF;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_balance_ledger ON public.transactions;
CREATE TRIGGER trg_balance_ledger
AFTER INSERT OR UPDATE OR DELETE ON public.transactions
FOR EACH ROW EXECUTE FUNCTION public.fn_process_transaction_balance();

-- ==============================================================================
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaction_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.savings_goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Policy Users: each user manages only their own profile
CREATE POLICY "Users can only view their own profile" ON public.users
    FOR ALL USING (auth.uid() = id);

-- Policy Accounts: each user manages only their own financial accounts
CREATE POLICY "Users can manage own accounts" ON public.financial_accounts
    FOR ALL USING (auth.uid() = user_id);

-- Policy Transactions: each user manages only their own transactions
CREATE POLICY "Users can manage own transactions" ON public.transactions
    FOR ALL USING (auth.uid() = user_id);

-- Policy Categories: user can read defaults or own categories
CREATE POLICY "Users can view categories" ON public.transaction_categories
    FOR SELECT USING (user_id IS NULL OR auth.uid() = user_id);
CREATE POLICY "Users can manage own categories" ON public.transaction_categories
    FOR ALL USING (auth.uid() = user_id);

-- Policy Budgets
CREATE POLICY "Users can manage own budgets" ON public.budgets
    FOR ALL USING (auth.uid() = user_id);

-- Policy Goals
CREATE POLICY "Users can manage own savings goals" ON public.savings_goals
    FOR ALL USING (auth.uid() = user_id);

-- Policy Notifications
CREATE POLICY "Users can manage own notifications" ON public.notifications
    FOR ALL USING (auth.uid() = user_id);
