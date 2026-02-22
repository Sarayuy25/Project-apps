import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRef } from 'react';
import {
    Search, Plus, Package, Pencil, Trash2, X, ImagePlus, Upload
} from 'lucide-react';
import useProductStore from '../stores/useProductStore';
import './Products.css';

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR',
        minimumFractionDigits: 0, maximumFractionDigits: 0
    }).format(value || 0);
}

const emptyProduct = {
    name: '', sku: '', category: '', buyPrice: 0, sellPrice: 0,
    stock: 0, minStock: 5, imageUrl: '',
    units: [{ name: 'Pcs', conversionRate: 1 }]
};

export default function Products() {
    const {
        products, categories, loading, loadProducts,
        addProduct, updateProduct, deleteProduct,
        searchQuery, setSearchQuery, selectedCategory, setSelectedCategory,
        getFilteredProducts
    } = useProductStore();

    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [form, setForm] = useState({ ...emptyProduct });
    const [deleteConfirm, setDeleteConfirm] = useState(null);
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => { loadProducts(); }, []);

    const filteredProducts = getFilteredProducts();

    const openAddModal = () => {
        setEditingProduct(null);
        setForm({ ...emptyProduct });
        setShowModal(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setForm({ ...product });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (editingProduct) {
            await updateProduct(editingProduct.id, form);
        } else {
            await addProduct(form);
        }
        setShowModal(false);
    };

    const handleDelete = async (id) => {
        await deleteProduct(id);
        setDeleteConfirm(null);
    };

    const handleUnitChange = (index, field, value) => {
        const newUnits = [...form.units];
        newUnits[index] = { ...newUnits[index], [field]: field === 'conversionRate' ? Number(value) : value };
        setForm({ ...form, units: newUnits });
    };

    const addUnit = () => {
        setForm({ ...form, units: [...form.units, { name: '', conversionRate: 1 }] });
    };

    const removeUnit = (index) => {
        if (form.units.length <= 1) return;
        setForm({ ...form, units: form.units.filter((_, i) => i !== index) });
    };

    const handleImageUpload = (file) => {
        if (!file || !file.type.startsWith('image/')) return;
        // Limit to 2MB
        if (file.size > 2 * 1024 * 1024) {
            alert('Ukuran gambar maksimal 2MB');
            return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
            setForm({ ...form, imageUrl: e.target.result });
        };
        reader.readAsDataURL(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        handleImageUpload(file);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = () => setDragOver(false);

    const removeImage = () => {
        setForm({ ...form, imageUrl: '' });
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const getStockStatus = (stock, minStock) => {
        if (stock === 0) return 'critical';
        if (stock <= minStock) return 'warning';
        return 'good';
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="page-header">
                <h1>Katalog Produk</h1>
                <button className="btn btn-primary" onClick={openAddModal}>
                    <Plus size={18} /> Tambah Produk
                </button>
            </div>

            {/* Search & Filter */}
            <div className="products-toolbar">
                <div className="search-bar">
                    <Search size={18} />
                    <input
                        className="input"
                        placeholder="Cari nama atau SKU..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <select
                    className="select-input category-filter"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                >
                    <option value="">Semua Kategori</option>
                    {categories.map(c => (
                        <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                </select>
            </div>

            {/* Products Grid */}
            {filteredProducts.length > 0 ? (
                <motion.div className="products-grid" layout>
                    <AnimatePresence>
                        {filteredProducts.map(product => (
                            <motion.div
                                key={product.id}
                                className="product-card glass-card"
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                            >
                                <div className="product-image">
                                    {product.imageUrl ? (
                                        <img src={product.imageUrl} alt={product.name} />
                                    ) : (
                                        <div className="product-image-placeholder">
                                            <Package size={32} />
                                        </div>
                                    )}
                                    {product.category && (
                                        <span className="product-category badge badge-blue">
                                            {product.category}
                                        </span>
                                    )}
                                </div>

                                <div className="product-info">
                                    <h3 className="product-name">{product.name}</h3>
                                    {product.sku && (
                                        <span className="product-sku">SKU: {product.sku}</span>
                                    )}

                                    <div className={`stock-indicator ${getStockStatus(product.stock, product.minStock)}`}>
                                        <span className="stock-dot" />
                                        <span>Stok: {product.stock}</span>
                                        {product.stock <= product.minStock && (
                                            <span className="stock-warning">⚠️</span>
                                        )}
                                    </div>

                                    <div className="progress-bar" style={{ marginTop: 4 }}>
                                        <div
                                            className={`progress-fill ${getStockStatus(product.stock, product.minStock) === 'good' ? 'emerald' : getStockStatus(product.stock, product.minStock) === 'warning' ? 'amber' : 'rose'}`}
                                            style={{ width: `${Math.min(100, (product.stock / Math.max(1, product.minStock * 2)) * 100)}%` }}
                                        />
                                    </div>

                                    <div className="product-prices">
                                        <div className="price-item">
                                            <span className="price-label">Beli</span>
                                            <span className="price-value">{formatRupiah(product.buyPrice)}</span>
                                        </div>
                                        <div className="price-item">
                                            <span className="price-label">Jual</span>
                                            <span className="price-value sell">{formatRupiah(product.sellPrice)}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="product-actions">
                                    <button className="btn btn-ghost btn-sm" onClick={() => openEditModal(product)}>
                                        <Pencil size={14} /> Edit
                                    </button>
                                    <button className="btn btn-ghost btn-sm" onClick={() => setDeleteConfirm(product.id)}
                                        style={{ color: 'var(--accent-rose)' }}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>

                                {deleteConfirm === product.id && (
                                    <div className="delete-confirm">
                                        <p>Hapus produk ini?</p>
                                        <div className="delete-actions">
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(product.id)}>Ya, Hapus</button>
                                            <button className="btn btn-secondary btn-sm" onClick={() => setDeleteConfirm(null)}>Batal</button>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            ) : (
                <motion.div className="empty-state" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <Package size={56} />
                    <h3>{searchQuery || selectedCategory ? 'Produk tidak ditemukan' : 'Katalog masih kosong'}</h3>
                    <p>{searchQuery || selectedCategory ? 'Coba ubah kata kunci atau filter' : 'Mulai tambahkan produk pertama Anda!'}</p>
                    {!searchQuery && !selectedCategory && (
                        <button className="btn btn-primary" onClick={openAddModal}>
                            <Plus size={18} /> Tambah Produk
                        </button>
                    )}
                </motion.div>
            )}

            {/* Modal Form */}
            <AnimatePresence>
                {showModal && (
                    <motion.div
                        className="modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            className="modal"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="modal-header">
                                <h2>{editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
                                <button className="btn-icon" onClick={() => setShowModal(false)}>
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="modal-body">
                                    <div className="form-grid">
                                        <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                                            <label>Nama Produk *</label>
                                            <input
                                                className="input" required
                                                value={form.name}
                                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                                placeholder="Contoh: Indomie Goreng"
                                            />
                                        </div>

                                        <div className="input-group">
                                            <label>SKU / Kode Barang</label>
                                            <input
                                                className="input"
                                                value={form.sku}
                                                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                                                placeholder="Contoh: SKU-001"
                                            />
                                        </div>

                                        <div className="input-group">
                                            <label>Kategori</label>
                                            <select
                                                className="select-input"
                                                value={form.category}
                                                onChange={(e) => setForm({ ...form, category: e.target.value })}
                                            >
                                                <option value="">Pilih Kategori</option>
                                                {categories.map(c => (
                                                    <option key={c.id} value={c.name}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="input-group">
                                            <label>Harga Beli (Rp)</label>
                                            <input
                                                className="input" type="number" min="0"
                                                value={form.buyPrice}
                                                onChange={(e) => setForm({ ...form, buyPrice: Number(e.target.value) })}
                                            />
                                        </div>

                                        <div className="input-group">
                                            <label>Harga Jual (Rp)</label>
                                            <input
                                                className="input" type="number" min="0"
                                                value={form.sellPrice}
                                                onChange={(e) => setForm({ ...form, sellPrice: Number(e.target.value) })}
                                            />
                                        </div>

                                        <div className="input-group">
                                            <label>Stok Awal</label>
                                            <input
                                                className="input" type="number" min="0"
                                                value={form.stock}
                                                onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                                            />
                                        </div>

                                        <div className="input-group">
                                            <label>Stok Minimum</label>
                                            <input
                                                className="input" type="number" min="0"
                                                value={form.minStock}
                                                onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })}
                                            />
                                        </div>

                                        <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                                            <label>Foto Produk (opsional)</label>
                                            {form.imageUrl ? (
                                                <div className="image-preview">
                                                    <img src={form.imageUrl} alt="Preview" />
                                                    <button type="button" className="image-remove-btn" onClick={removeImage}>
                                                        <X size={16} />
                                                    </button>
                                                    <button type="button" className="image-change-btn btn btn-ghost btn-sm"
                                                        onClick={() => fileInputRef.current?.click()}>
                                                        <ImagePlus size={14} /> Ganti Foto
                                                    </button>
                                                </div>
                                            ) : (
                                                <div
                                                    className={`image-dropzone ${dragOver ? 'drag-over' : ''}`}
                                                    onClick={() => fileInputRef.current?.click()}
                                                    onDrop={handleDrop}
                                                    onDragOver={handleDragOver}
                                                    onDragLeave={handleDragLeave}
                                                >
                                                    <Upload size={28} />
                                                    <p className="dropzone-text">Klik untuk pilih foto</p>
                                                    <p className="dropzone-hint">atau drag & drop gambar ke sini</p>
                                                    <p className="dropzone-format">JPG, PNG, WebP — Maks. 2MB</p>
                                                </div>
                                            )}
                                            <input
                                                ref={fileInputRef}
                                                type="file"
                                                accept="image/*"
                                                hidden
                                                onChange={(e) => handleImageUpload(e.target.files[0])}
                                            />
                                        </div>

                                        {/* Multi-unit */}
                                        <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                                            <label>Satuan</label>
                                            <div className="units-list">
                                                {form.units.map((unit, i) => (
                                                    <div key={i} className="unit-row">
                                                        <input
                                                            className="input"
                                                            placeholder="Nama satuan"
                                                            value={unit.name}
                                                            onChange={(e) => handleUnitChange(i, 'name', e.target.value)}
                                                        />
                                                        <input
                                                            className="input"
                                                            type="number" min="1"
                                                            placeholder="Konversi"
                                                            value={unit.conversionRate}
                                                            onChange={(e) => handleUnitChange(i, 'conversionRate', e.target.value)}
                                                        />
                                                        {form.units.length > 1 && (
                                                            <button type="button" className="btn-icon" onClick={() => removeUnit(i)}>
                                                                <X size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                ))}
                                                <button type="button" className="btn btn-ghost btn-sm" onClick={addUnit}>
                                                    <Plus size={14} /> Tambah Satuan
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                        Batal
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        {editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
