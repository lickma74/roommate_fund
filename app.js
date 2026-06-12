// Kinship Finance - Shared State Engine & LocalStorage Manager

const DEFAULT_MEMBERS = [
    { id: 'me', name: 'Me', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80', contributed: 240.50, target: 500.00 },
    { id: 'alex', name: 'Alex', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80', contributed: 500.00, target: 500.00 },
    { id: 'sam', name: 'Sam', avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=100&q=80', contributed: 500.00, target: 500.00 },
    { id: 'alice', name: 'Alice', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80', contributed: 500.00, target: 500.00 },
    { id: 'bob', name: 'Bob', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80', contributed: 500.00, target: 500.00 }
];

const DEFAULT_TRANSACTIONS = [
    {
        id: 'tx-1',
        title: 'Groceries - Whole Foods',
        amount: 145.20,
        type: 'expense', // 'expense' or 'contribution'
        purchaser: 'alex',
        date: new Date().toISOString(), // Today
        category: 'groceries',
        status: 'Split'
    },
    {
        id: 'tx-2',
        title: 'Alice\'s Contribution',
        amount: 500.00,
        type: 'contribution',
        purchaser: 'alice',
        date: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // Yesterday
        category: 'contribution',
        status: 'Settled'
    },
    {
        id: 'tx-3',
        title: 'Electric Bill',
        amount: 92.50,
        type: 'expense',
        purchaser: 'alex',
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
        category: 'utilities',
        status: 'Auto-Pay'
    },
    {
        id: 'tx-4',
        title: 'Bob\'s Contribution',
        amount: 500.00,
        type: 'contribution',
        purchaser: 'bob',
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), // 4 days ago
        category: 'contribution',
        status: 'Settled'
    },
    {
        id: 'tx-5',
        title: 'Rent Pool Payment',
        amount: 850.00,
        type: 'contribution',
        purchaser: 'sam',
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        category: 'contribution',
        status: 'Settled'
    }
];

const DEFAULT_GOALS = [
    { id: 'goal-1', title: 'Living Room TV', target: 600, saved: 320, category: 'electronics' },
    { id: 'goal-2', title: 'Summer Vacation Fund', target: 3000, saved: 1200, category: 'leisure' },
    { id: 'goal-3', title: 'New Couch', target: 1200, saved: 850, category: 'furniture' }
];

const DEFAULT_SETTINGS = {
    monthlyContributionTarget: 500.00,
    nextAutoContributionDate: '2026-07-01'
};

class KinshipFinanceStore {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem('kinship_initialized')) {
            this.resetToDefaults();
        }
    }

    resetToDefaults() {
        localStorage.setItem('kinship_members', JSON.stringify(DEFAULT_MEMBERS));
        localStorage.setItem('kinship_transactions', JSON.stringify(DEFAULT_TRANSACTIONS));
        localStorage.setItem('kinship_goals', JSON.stringify(DEFAULT_GOALS));
        localStorage.setItem('kinship_settings', JSON.stringify(DEFAULT_SETTINGS));
        localStorage.setItem('kinship_balance', '1240.50');
        localStorage.setItem('kinship_initialized', 'true');
    }

    getBalance() {
        return parseFloat(localStorage.getItem('kinship_balance') || '0.00');
    }

    setBalance(value) {
        localStorage.setItem('kinship_balance', parseFloat(value).toFixed(2));
    }

    getMembers() {
        return JSON.parse(localStorage.getItem('kinship_members') || '[]');
    }

    saveMembers(members) {
        localStorage.setItem('kinship_members', JSON.stringify(members));
    }

    getTransactions() {
        return JSON.parse(localStorage.getItem('kinship_transactions') || '[]');
    }

    saveTransactions(transactions) {
        localStorage.setItem('kinship_transactions', JSON.stringify(transactions));
    }

    getGoals() {
        return JSON.parse(localStorage.getItem('kinship_goals') || '[]');
    }

    saveGoals(goals) {
        localStorage.setItem('kinship_goals', JSON.stringify(goals));
    }

    getSettings() {
        return JSON.parse(localStorage.getItem('kinship_settings') || '{}');
    }

    saveSettings(settings) {
        localStorage.setItem('kinship_settings', JSON.stringify(settings));
    }

    // Business Logic Operations
    addExpense(title, amount, purchaserId, category = 'groceries') {
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) return false;

        const transactions = this.getTransactions();
        const newTx = {
            id: 'tx-' + Date.now(),
            title: title || 'Shared Expense',
            amount: parsedAmount,
            type: 'expense',
            purchaser: purchaserId,
            date: new Date().toISOString(),
            category: category,
            status: 'Split'
        };

        transactions.unshift(newTx);
        this.saveTransactions(transactions);

        // Deduct expense from main balance
        const currentBalance = this.getBalance();
        this.setBalance(currentBalance - parsedAmount);

        // Dispatch storage event manually for same-page updates
        window.dispatchEvent(new Event('storage'));
        return true;
    }

    addContribution(amount, memberId, title = '') {
        const parsedAmount = parseFloat(amount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) return false;

        const members = this.getMembers();
        const memberIndex = members.findIndex(m => m.id === memberId);
        if (memberIndex === -1) return false;

        // Create transaction
        const transactions = this.getTransactions();
        const memberName = members[memberIndex].name;
        const newTx = {
            id: 'tx-' + Date.now(),
            title: title || `${memberName}'s Contribution`,
            amount: parsedAmount,
            type: 'contribution',
            purchaser: memberId,
            date: new Date().toISOString(),
            category: 'contribution',
            status: 'Settled'
        };

        transactions.unshift(newTx);
        this.saveTransactions(transactions);

        // Update member's contribution progress
        members[memberIndex].contributed = (members[memberIndex].contributed || 0) + parsedAmount;
        this.saveMembers(members);

        // Increase main balance
        const currentBalance = this.getBalance();
        this.setBalance(currentBalance + parsedAmount);

        window.dispatchEvent(new Event('storage'));
        return true;
    }

    addSavingsGoal(title, targetAmount) {
        const parsedTarget = parseFloat(targetAmount);
        if (isNaN(parsedTarget) || parsedTarget <= 0 || !title) return false;

        const goals = this.getGoals();
        const newGoal = {
            id: 'goal-' + Date.now(),
            title: title,
            target: parsedTarget,
            saved: 0,
            category: 'general'
        };

        goals.push(newGoal);
        this.saveGoals(goals);

        window.dispatchEvent(new Event('storage'));
        return true;
    }

    allocateFundsToGoal(goalId, amount) {
        const parsedAmount = parseFloat(amount);
        const currentBalance = this.getBalance();
        if (isNaN(parsedAmount) || parsedAmount <= 0 || parsedAmount > currentBalance) return false;

        const goals = this.getGoals();
        const goalIndex = goals.findIndex(g => g.id === goalId);
        if (goalIndex === -1) return false;

        const goal = goals[goalIndex];
        const needed = goal.target - goal.saved;
        const actualAllocation = Math.min(parsedAmount, needed);

        if (actualAllocation <= 0) return false;

        // Update Goal
        goals[goalIndex].saved += actualAllocation;
        this.saveGoals(goals);

        // Deduct from Balance
        this.setBalance(currentBalance - actualAllocation);

        // Add a log transaction
        const transactions = this.getTransactions();
        transactions.unshift({
            id: 'tx-' + Date.now(),
            title: `Funded Goal: ${goal.title}`,
            amount: actualAllocation,
            type: 'expense',
            purchaser: 'me',
            date: new Date().toISOString(),
            category: 'savings',
            status: 'Goal Allocation'
        });
        this.saveTransactions(transactions);

        window.dispatchEvent(new Event('storage'));
        return true;
    }

    updateContributionSettings(monthlyAmount) {
        const parsedAmount = parseFloat(monthlyAmount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) return false;

        const settings = this.getSettings();
        settings.monthlyContributionTarget = parsedAmount;
        this.saveSettings(settings);

        // Update target for all members
        const members = this.getMembers();
        members.forEach(m => {
            m.target = parsedAmount;
        });
        this.saveMembers(members);

        window.dispatchEvent(new Event('storage'));
        return true;
    }
}

// Global instance
window.store = new KinshipFinanceStore();

// Utility helpers for UI rendering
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
    }
};
