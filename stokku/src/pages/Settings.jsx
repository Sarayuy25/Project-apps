import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    Store, MapPin, Tag, Plus, X, Download, Upload, Trash2, Moon, Sun
} from 'lucide-react';
import useSettingsStore from '../stores/useSettingsStore';
import useProductStore from '../stores/useProductStore';
import db from '../db';
import './Settings.css';

export default function Settings() {
    const { theme, toggleTheme, storeName, storeAddress, setStoreName, setStoreAddress } = useSettingsStore();
    const { categories, loadProducts, addCategory } = useProductStore();

    const [newCategory, setNewCategory] = useState('');
    const [saved, setSaved] = useState(false);

    useEffect(() => { loadProducts(); }, []);

    const handleAddCategory = async () => {
        if (!newCategory.trim()) return;
        await addCategory(newCategory.trim());
        setNewCategory('');
    };

    const handleDeleteCategory = async (id) => {
        await db.categories.delete(id);
        loadProducts();
    };

    const handleExportData = async () => {
        const products = await db.products.toArray();
        const transactions = await db.transactions.toArray();
        const categoriesList = await db.categories.toArray();

        const data = JSON.stringify({ products, transactions, categories: categoriesList }, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stokku-backup-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImportData = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const text = await file.text();
        try {
            const data = JSON.parse(text);
            if (data.products) {
                await db.products.clear();
                await db.products.bulkAdd(data.products);
            }
            if (data.transactions) {
                await db.transactions.clear();
                await db.transactions.bulkAdd(data.transactions);
            }
            if (data.categories) {
                await db.categories.clear();
                await db.categories.bulkAdd(data.categories);
            }
            loadProducts();
            alert('Data berhasil diimpor!');
        } catch {
            alert('Format file tidak valid.');
        }
    };

    const handleResetData = async () => {
        if (!confirm('⚠️ Semua data akan dihapus. Lanjutkan?')) return;
        await db.products.clear();
        await db.transactions.clear();
        loadProducts();
    };

    const handleSaveProfile = () => {
        db.settings.put({ key: 'storeName', value: storeName });
        db.settings.put({ key: 'storeAddress', value: storeAddress });
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="settings-page">
            <div className="page-header">
                <h1>⚙️ Pengaturan</h1>
            </div>

            {/* Store Profile */}
            <div className="glass-card settings-section">
                <h3 className="card-title"><Store size={18} /> Profil Toko</h3>
                <div className="settings-form">
                    <div className="input-group">
                        <label>Nama Toko</label>
                        <input className="input" value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            placeholder="Nama toko Anda" />
                    </div>
                    <div className="input-group">
                        <label>Alamat</label>
                        <input className="input" value={storeAddress}
                            onChange={(e) => setStoreAddress(e.target.value)}
                            placeholder="Alamat toko" />
                    </div>
                    <button className="btn btn-primary" onClick={handleSaveProfile}>
                        {saved ? '✅ Tersimpan!' : 'Simpan'}
                    </button>
                </div>
            </div>

            {/* Theme */}
            <div className="glass-card settings-section">
                <h3 className="card-title">
                    {theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />}
                    Tampilan
                </h3>
                <div className="theme-toggle-row">
                    <div>
                        <p className="setting-label">Mode Gelap</p>
                        <p className="setting-desc">Nyaman untuk pengecekan stok malam hari</p>
                    </div>
                    <button
                        className={`toggle-switch ${theme === 'dark' ? 'active' : ''}`}
                        onClick={toggleTheme}
                    >
                        <div className="toggle-knob" />
                    </button>
                </div>
            </div>

            {/* Categories */}
            <div className="glass-card settings-section">
                <h3 className="card-title"><Tag size={18} /> Kategori Produk</h3>
                <div className="category-add">
                    <input className="input" value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        placeholder="Nama kategori baru..."
                        onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()} />
                    <button className="btn btn-primary btn-sm" onClick={handleAddCategory}>
                        <Plus size={16} /> Tambah
                    </button>
                </div>
                <div className="category-list">
                    {categories.map(c => (
                        <div key={c.id} className="category-tag">
                            <span>{c.name}</span>
                            <button className="btn-icon" onClick={() => handleDeleteCategory(c.id)}
                                style={{ width: 24, height: 24 }}>
                                <X size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {/* Data Management */}
            <div className="glass-card settings-section">
                <h3 className="card-title"><Download size={18} /> Kelola Data</h3>
                <div className="data-actions">
                    <button className="btn btn-secondary" onClick={handleExportData}>
                        <Download size={16} /> Export Backup (JSON)
                    </button>
                    <label className="btn btn-secondary import-btn">
                        <Upload size={16} /> Import Data
                        <input type="file" accept=".json" onChange={handleImportData} hidden />
                    </label>
                    <button className="btn btn-danger" onClick={handleResetData}>
                        <Trash2 size={16} /> Reset Semua Data
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
