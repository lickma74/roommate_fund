-- Keurgui Finance - Supabase Schema
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)

-- Members table
CREATE TABLE members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  avatar TEXT,
  contributed NUMERIC(12,2) DEFAULT 0,
  target NUMERIC(12,2) DEFAULT 22.00
);

-- Transactions table
CREATE TABLE transactions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('expense', 'contribution')),
  purchaser TEXT REFERENCES members(id),
  date TIMESTAMPTZ DEFAULT now(),
  category TEXT DEFAULT 'other',
  status TEXT DEFAULT 'Settled'
);

-- Goals table
CREATE TABLE goals (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  target NUMERIC(12,2) NOT NULL,
  saved NUMERIC(12,2) DEFAULT 0,
  category TEXT DEFAULT 'general'
);

-- Settings table (single row)
CREATE TABLE settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  monthly_contribution_target NUMERIC(12,2) DEFAULT 22.00,
  next_auto_contribution_date DATE DEFAULT '2026-07-01',
  balance NUMERIC(12,2) DEFAULT 44.00
);

-- Disable Row Level Security (private household app)
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;

-- Allow all access for anon role (no login required)
CREATE POLICY "Allow all access to members" ON members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to transactions" ON transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to goals" ON goals FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all access to settings" ON settings FOR ALL USING (true) WITH CHECK (true);

-- Enable Realtime on all tables
ALTER PUBLICATION supabase_realtime ADD TABLE members;
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE goals;
ALTER PUBLICATION supabase_realtime ADD TABLE settings;

-- Seed initial data: 2 roommates, $44 balance ($22 each)
INSERT INTO members (id, name, avatar, contributed, target) VALUES
  ('milkoo', 'Milkoo', NULL, 22.00, 22.00),
  ('sylla', 'Sylla', NULL, 22.00, 22.00);

INSERT INTO settings (id, monthly_contribution_target, next_auto_contribution_date, balance) VALUES
  (1, 22.00, '2026-07-01', 44.00);
