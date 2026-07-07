// Keurgui Finance - Supabase-Backed State Engine & Realtime Manager

const SUPABASE_URL = 'https://fraqdpojjilqujzhbexu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZyYXFkcG9qamlscXVqemhiZXh1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEyMzUyNDEsImV4cCI6MjA5NjgxMTI0MX0.c-tqEiTqeSgRz4Ejnsix00M_Qk-Kt6fiP9U2x6X8PWE';

// Initialize Supabase client (loaded via CDN as global `supabase`)
const db = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

class KeurguiFinanceStore {
    constructor() {
        this._autoContributionPromise = null;
        this._processingAutoContributions = false;
        this._setupRealtime();
        this._setupAutoContributionScheduler();
    }

    // ─── Auto Contribution Scheduling ─────────────────────────────────

    _localDateString(date = new Date()) {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, '0');
        const d = String(date.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    _firstOfNextMonth(dateStr) {
        const [y, m] = dateStr.split('-').map(Number);
        const next = new Date(y, m, 1);
        return this._localDateString(next);
    }

    async _ensureAutoContributions() {
        if (this._processingAutoContributions) return;
        if (!this._autoContributionPromise) {
            this._autoContributionPromise = this._runAutoContributions();
        }
        await this._autoContributionPromise;
    }

    async _runAutoContributions() {
        this._processingAutoContributions = true;
        try {
            const { data: settings, error: settingsError } = await db.from('settings')
                .select('next_auto_contribution_date')
                .eq('id', 1)
                .single();
            if (settingsError || !settings?.next_auto_contribution_date) {
                console.error('processAutoContributions settings error:', settingsError);
                return;
            }

            let nextDate = settings.next_auto_contribution_date;
            const today = this._localDateString();

            while (nextDate <= today) {
                const { data: members, error: membersError } = await db.from('members').select('*');
                if (membersError || !members?.length) {
                    console.error('processAutoContributions members error:', membersError);
                    break;
                }

                for (const member of members) {
                    await db.from('members').update({ contributed: 0 }).eq('id', member.id);
                }

                let monthApplied = true;
                for (const member of members) {
                    const target = parseFloat(member.target);
                    if (target > 0) {
                        const contributed = await this._applyContribution(
                            target,
                            member.id,
                            `${member.name}'s Auto Contribution`
                        );
                        if (!contributed) {
                            monthApplied = false;
                            break;
                        }
                    }
                }
                if (!monthApplied) break;

                nextDate = this._firstOfNextMonth(nextDate);
                const { error: dateError } = await db.from('settings')
                    .update({ next_auto_contribution_date: nextDate })
                    .eq('id', 1);
                if (dateError) {
                    console.error('processAutoContributions date update error:', dateError);
                    break;
                }
            }
        } finally {
            this._processingAutoContributions = false;
        }
    }

    async _applyContribution(amount, memberId, title) {
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) return false;

        const { data: member, error: memberError } = await db.from('members')
            .select('*')
            .eq('id', memberId)
            .single();
        if (memberError || !member) {
            console.error('applyContribution member error:', memberError);
            return false;
        }

        const { error: txError } = await db.from('transactions').insert({
            id: 'tx-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
            title: title || `${member.name}'s Contribution`,
            amount: parsedAmount,
            type: 'contribution',
            purchaser: memberId,
            category: 'contribution',
            status: 'Settled'
        });
        if (txError) {
            console.error('applyContribution tx error:', txError);
            return false;
        }

        const { error: memError } = await db.from('members')
            .update({ contributed: parseFloat(member.contributed) + parsedAmount })
            .eq('id', memberId);
        if (memError) {
            console.error('applyContribution member update error:', memError);
            return false;
        }

        const { data: balanceRow, error: balanceReadError } = await db.from('settings')
            .select('balance')
            .eq('id', 1)
            .single();
        if (balanceReadError) {
            console.error('applyContribution balance read error:', balanceReadError);
            return false;
        }

        const { error: balError } = await db.from('settings')
            .update({ balance: parseFloat(balanceRow.balance) + parsedAmount })
            .eq('id', 1);
        if (balError) {
            console.error('applyContribution balance error:', balError);
            return false;
        }

        return true;
    }

    _setupAutoContributionScheduler() {
        const scheduleNext = () => {
            const now = new Date();
            const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
            const delay = midnight.getTime() - now.getTime();
            this._midnightTimer = setTimeout(async () => {
                this._autoContributionPromise = null;
                await this._ensureAutoContributions();
                this._broadcast();
                scheduleNext();
            }, delay);
        };
        scheduleNext();
    }

    // ─── Realtime Subscriptions ───────────────────────────────────────

    _setupRealtime() {
        this._channel = db.channel('Keurgui-realtime')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'members' }, () => this._broadcast())
            .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => this._broadcast())
            .on('postgres_changes', { event: '*', schema: 'public', table: 'goals' }, () => this._broadcast())
            .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => this._broadcast())
            .subscribe((status) => {
                console.log('[Keurgui Realtime]', status);
            });
    }

    _broadcast() {
        // Dispatch a custom event so each page's render function re-fires
        window.dispatchEvent(new Event('supabase-update'));
    }

    // ─── Read Operations ──────────────────────────────────────────────

    async getBalance() {
        await this._ensureAutoContributions();
        const { data, error } = await db.from('settings').select('balance').eq('id', 1).single();
        if (error) { console.error('getBalance error:', error); return 0; }
        return parseFloat(data.balance);
    }

    async getMembers() {
        await this._ensureAutoContributions();
        const { data, error } = await db.from('members').select('*');
        if (error) { console.error('getMembers error:', error); return []; }
        return data.map(m => ({
            ...m,
            contributed: parseFloat(m.contributed),
            target: parseFloat(m.target)
        }));
    }

    async getTransactions() {
        await this._ensureAutoContributions();
        const { data, error } = await db.from('transactions').select('*').order('date', { ascending: false });
        if (error) { console.error('getTransactions error:', error); return []; }
        return data.map(tx => ({
            ...tx,
            amount: parseFloat(tx.amount)
        }));
    }

    async getGoals() {
        await this._ensureAutoContributions();
        const { data, error } = await db.from('goals').select('*');
        if (error) { console.error('getGoals error:', error); return []; }
        return data.map(g => ({
            ...g,
            target: parseFloat(g.target),
            saved: parseFloat(g.saved)
        }));
    }

    async getSettings() {
        await this._ensureAutoContributions();
        const { data, error } = await db.from('settings').select('*').eq('id', 1).single();
        if (error) { console.error('getSettings error:', error); return {}; }
        return {
            monthlyContributionTarget: parseFloat(data.monthly_contribution_target),
            nextAutoContributionDate: data.next_auto_contribution_date,
            balance: parseFloat(data.balance)
        };
    }

    // ─── Write Operations ─────────────────────────────────────────────

    async addExpense(title, amount, purchaserId, category = 'other') {
        await this._ensureAutoContributions();
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) return false;

        const { error: txError } = await db.from('transactions').insert({
            id: 'tx-' + Date.now(),
            title: title || 'Shared Expense',
            amount: parsedAmount,
            type: 'expense',
            purchaser: purchaserId,
            category: category,
            status: 'Split'
        });
        if (txError) { console.error('addExpense tx error:', txError); return false; }

        // Deduct expense from main balance
        const currentBalance = await this.getBalance();
        const { error: balError } = await db.from('settings')
            .update({ balance: currentBalance - parsedAmount })
            .eq('id', 1);
        if (balError) { console.error('addExpense balance error:', balError); return false; }

        return true;
    }

    async addContribution(amount, memberId, title = '') {
        await this._ensureAutoContributions();
        return this._applyContribution(amount, memberId, title);
    }

    async addSavingsGoal(title, targetAmount) {
        await this._ensureAutoContributions();
        const parsedTarget = parseFloat(targetAmount);
        if (isNaN(parsedTarget) || parsedTarget <= 0 || !title) return false;

        const { error } = await db.from('goals').insert({
            id: 'goal-' + Date.now(),
            title: title,
            target: parsedTarget,
            saved: 0,
            category: 'general'
        });

        if (error) { console.error('addSavingsGoal error:', error); return false; }
        return true;
    }

    async allocateFundsToGoal(goalId, amount) {
        await this._ensureAutoContributions();
        const parsedAmount = parseFloat(amount);
        const currentBalance = await this.getBalance();
        if (isNaN(parsedAmount) || parsedAmount <= 0 || parsedAmount > currentBalance) return false;

        const goals = await this.getGoals();
        const goal = goals.find(g => g.id === goalId);
        if (!goal) return false;

        const needed = goal.target - goal.saved;
        const actualAllocation = Math.min(parsedAmount, needed);
        if (actualAllocation <= 0) return false;

        // Update Goal saved amount
        const { error: goalError } = await db.from('goals')
            .update({ saved: goal.saved + actualAllocation })
            .eq('id', goalId);
        if (goalError) { console.error('allocate goal error:', goalError); return false; }

        // Deduct from Balance
        const { error: balError } = await db.from('settings')
            .update({ balance: currentBalance - actualAllocation })
            .eq('id', 1);
        if (balError) { console.error('allocate balance error:', balError); return false; }

        // Add a log transaction
        const { error: txError } = await db.from('transactions').insert({
            id: 'tx-' + Date.now(),
            title: `Funded Goal: ${goal.title}`,
            amount: actualAllocation,
            type: 'expense',
            purchaser: 'milkoo',
            category: 'savings',
            status: 'Goal Allocation'
        });
        if (txError) { console.error('allocate tx error:', txError); }

        return true;
    }

    async updateContributionSettings(monthlyAmount) {
        await this._ensureAutoContributions();
        const parsedAmount = parseFloat(monthlyAmount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) return false;

        const { error: setError } = await db.from('settings')
            .update({ monthly_contribution_target: parsedAmount })
            .eq('id', 1);
        if (setError) { console.error('updateSettings error:', setError); return false; }

        // Update target for all members
        const { error: memError } = await db.from('members')
            .update({ target: parsedAmount });
        if (memError) { console.error('updateMembers target error:', memError); return false; }

        return true;
    }

    async resetToDefaults() {
        // Clear all data and re-seed
        await db.from('transactions').delete().neq('id', '');
        await db.from('goals').delete().neq('id', '');
        await db.from('members').delete().neq('id', '');
        await db.from('settings').delete().eq('id', 1);

        await db.from('members').insert([
            { id: 'milkoo', name: 'Milkoo', avatar: null, contributed: 22.00, target: 22.00 },
            { id: 'sylla', name: 'Sylla', avatar: null, contributed: 22.00, target: 22.00 }
        ]);

        await db.from('settings').insert({
            id: 1,
            monthly_contribution_target: 22.00,
            next_auto_contribution_date: '2026-07-01',
            balance: 44.00
        });

        return true;
    }
}

// Global instance
window.store = new KeurguiFinanceStore();

// Utility helpers for UI rendering (unchanged)
window.utils = {
    formatCurrency: function(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(value);
    },

    formatDateRelative: function(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) - 1;

        if (diffDays === 0) {
            // Check if same calendar day
            if (date.getDate() === now.getDate()) {
                return 'Today, ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }
            return 'Yesterday';
        } else if (diffDays === 1) {
            return 'Yesterday';
        } else {
            return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
        }
    },

    getCategoryIcon: function(category) {
        switch(category?.toLowerCase()) {
            case 'groceries': return 'shopping_cart';
            case 'utilities': return 'bolt';
            case 'rent': return 'home';
            case 'entertainment': return 'movie';
            case 'savings': return 'savings';
            case 'contribution': return 'payments';
            default: return 'receipt';
        }
    },

    getCategoryBgClass: function(category) {
        switch(category?.toLowerCase()) {
            case 'groceries': return 'bg-error-container text-on-error-container';
            case 'utilities': return 'bg-tertiary-container text-on-tertiary-container';
            case 'rent': return 'bg-primary-container text-on-primary-container';
            case 'savings': return 'bg-secondary-container text-on-secondary-container';
            case 'contribution': return 'bg-secondary-container text-on-secondary-container';
            default: return 'bg-surface-container-high text-on-surface-variant';
        }
    },

    // Generate initials-based avatar fallback
    getInitials: function(name) {
        return (name || '?').charAt(0).toUpperCase();
    }
};
