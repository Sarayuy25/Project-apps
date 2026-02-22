import { create } from 'zustand';
import db from '../db';

const useTransactionStore = create((set, get) => ({
    transactions: [],
    loading: false,

    loadTransactions: async () => {
        set({ loading: true });
        const transactions = await db.transactions.orderBy('createdAt').reverse().toArray();
        set({ transactions, loading: false });
    },

    addTransaction: async (transaction, updateStock) => {
        const tx = {
            ...transaction,
            createdAt: new Date().toISOString(),
            date: transaction.date || new Date().toISOString().split('T')[0]
        };
        await db.transactions.add(tx);

        // Update product stock
        const product = await db.products.get(transaction.productId);
        if (product) {
            const qtyChange = transaction.type === 'in'
                ? transaction.quantity
                : -transaction.quantity;
            await db.products.update(transaction.productId, {
                stock: Math.max(0, product.stock + qtyChange)
            });
        }

        if (updateStock) await updateStock();
        await get().loadTransactions();
    },

    getTransactionsByDate: (date) => {
        return get().transactions.filter(t => t.date === date);
    },

    getTransactionsByProduct: (productId) => {
        return get().transactions.filter(t => t.productId === productId);
    },

    getTransactionsByType: (type) => {
        return get().transactions.filter(t => t.type === type);
    },

    getRecentTransactions: (limit = 5) => {
        return get().transactions.slice(0, limit);
    },

    getTopSellingProducts: (limit = 5) => {
        const { transactions } = get();
        const salesMap = {};
        transactions
            .filter(t => t.type === 'out' && t.reason === 'Penjualan')
            .forEach(t => {
                salesMap[t.productId] = (salesMap[t.productId] || 0) + t.quantity;
            });

        return Object.entries(salesMap)
            .sort(([, a], [, b]) => b - a)
            .slice(0, limit)
            .map(([productId, totalSold]) => ({ productId: parseInt(productId), totalSold }));
    },

    getMutationReport: (year, month) => {
        const { transactions } = get();
        const filtered = transactions.filter(t => {
            const d = new Date(t.date);
            return d.getFullYear() === year && d.getMonth() === month;
        });

        const productMutations = {};
        filtered.forEach(t => {
            if (!productMutations[t.productId]) {
                productMutations[t.productId] = { in: 0, out: 0 };
            }
            productMutations[t.productId][t.type] += t.quantity;
        });

        return { filtered, productMutations };
    }
}));

export default useTransactionStore;
