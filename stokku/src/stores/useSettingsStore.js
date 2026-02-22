import { create } from 'zustand';

const useSettingsStore = create((set) => ({
    theme: localStorage.getItem('stokku-theme') || 'dark',
    storeName: 'Toko Saya',
    storeAddress: '',
    sidebarCollapsed: false,

    toggleTheme: () => set((state) => {
        const newTheme = state.theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem('stokku-theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
        return { theme: newTheme };
    }),

    toggleSidebar: () => set((state) => ({
        sidebarCollapsed: !state.sidebarCollapsed
    })),

    setStoreName: (name) => set({ storeName: name }),
    setStoreAddress: (address) => set({ storeAddress: address }),
}));

export default useSettingsStore;
