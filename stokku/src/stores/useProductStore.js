import { create } from 'zustand';
import db from '../db';

const useProductStore = create((set, get) => ({
    products: [],
    categories: [],
    searchQuery: '',
    selectedCategory: '',
    loading: false,

    setSearchQuery: (q) => set({ searchQuery: q }),
    setSelectedCategory: (c) => set({ selectedCategory: c }),

    loadProducts: async () => {
        set({ loading: true });
        const products = await db.products.toArray();
        const categories = await db.categories.toArray();
        set({ products, categories, loading: false });
    },

    addProduct: async (product) => {
        const id = await db.products.add({
            ...product,
            stock: product.stock || 0,
            minStock: product.minStock || 5,
            units: product.units || [{ name: 'Pcs', conversionRate: 1 }],
            createdAt: new Date().toISOString()
        });
        await get().loadProducts();
        return id;
    },

    updateProduct: async (id, updates) => {
        await db.products.update(id, updates);
        await get().loadProducts();
    },

    deleteProduct: async (id) => {
        await db.products.delete(id);
        await get().loadProducts();
    },

    addCategory: async (name) => {
        await db.categories.add({ name });
        await get().loadProducts();
    },

    getFilteredProducts: () => {
        const { products, searchQuery, selectedCategory } = get();
        return products.filter(p => {
            const matchSearch = !searchQuery ||
                p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                (p.sku && p.sku.toLowerCase().includes(searchQuery.toLowerCase()));
            const matchCategory = !selectedCategory || p.category === selectedCategory;
            return matchSearch && matchCategory;
        });
    },

    getLowStockProducts: () => {
        const { products } = get();
        return products.filter(p => p.stock <= p.minStock).sort((a, b) => a.stock - b.stock);
    },

    getTotalStockValue: () => {
        const { products } = get();
        return products.reduce((total, p) => total + (p.stock * (p.sellPrice || 0)), 0);
    }
}));

export default useProductStore;
