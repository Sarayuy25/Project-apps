import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownToLine, Search, Clock } from 'lucide-react';
import useProductStore from '../stores/useProductStore';
import useTransactionStore from '../stores/useTransactionStore';
import './StockTransaction.css';

const reasons = ['Kiriman Supplier', 'Retur Pelanggan', 'Penyesuaian Stok', 'Lainnya'];

export default function StockIn() {
    const { products, loadProducts } = useProductStore();
    const { transactions, loadTransactions, addTransaction } = useTransactionStore();

    const [form, setForm] = useState({
        productId: '', quantity: '', unit: 'Pcs',
        reason: reasons[0], notes: '',
        date: new Date().toISOString().split('T')[0], user: 'Admin'
    });
    const [searchProduct, setSearchProduct] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [success, setSuccess] = useState(false);

    useEffect(() => { loadProducts(); loadTransactions(); }, []);

    const selectedProduct = products.find(p => p.id === Number(form.productId));
    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchProduct.toLowerCase())
    );
    const todayTx = transactions.filter(t =>
        t.type === 'in' && t.date === new Date().toISOString().split('T')[0]
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.productId || !form.quantity) return;
        await addTransaction({
            productId: Number(form.productId),
            type: 'in',
            quantity: Number(form.quantity),
            unit: form.unit,
            reason: form.reason,
            notes: form.notes,
            date: form.date,
            user: form.user
        }, loadProducts);
        setForm({ ...form, productId: '', quantity: '', notes: '' });
        setSearchProduct('');
        setSuccess(true);
        setTimeout(() => setSuccess(false), 2000);
    };

    const selectProduct = (product) => {
        setForm({ ...form, productId: String(product.id), unit: product.units?.[0]?.name || 'Pcs' });
        setSearchProduct(product.name);
        setShowDropdown(false);
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="page-header">
                <h1>📥 Barang Masuk</h1>
            </div>

            <div className="transaction-layout">
                <div className="glass-card transaction-form-card">
                    {success && (
                        <motion.div
                            className="success-toast"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                        >
                            ✅ Stok berhasil ditambahkan!
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="input-group">
                            <label>Produk *</label>
                            <div className="product-search-wrap">
                                <Search size={16} className="product-search-icon" />
                                <input
                                    className="input"
                                    style={{ paddingLeft: 36 }}
                                    placeholder="Cari produk..."
                                    value={searchProduct}
                                    onChange={(e) => { setSearchProduct(e.target.value); setShowDropdown(true); }}
                                    onFocus={() => setShowDropdown(true)}
                                />
                                {showDropdown && (
                                    <div className="product-dropdown">
                                        {filteredProducts.length > 0 ? filteredProducts.map(p => (
                                            <button key={p.id} type="button" className="product-option" onClick={() => selectProduct(p)}>
                                                <span className="product-option-name">{p.name}</span>
                                                <span className="product-option-stock">Stok: {p.stock}</span>
                                            </button>
                                        )) : (
                                            <div className="product-option-empty">Produk tidak ditemukan</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="form-row">
                            <div className="input-group" style={{ flex: 2 }}>
                                <label>Jumlah *</label>
                                <input
                                    className="input" type="number" min="1" required
                                    value={form.quantity}
                                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                                    placeholder="0"
                                />
                            </div>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label>Satuan</label>
                                <select
                                    className="select-input"
                                    value={form.unit}
                                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                                >
                                    {(selectedProduct?.units || [{ name: 'Pcs' }]).map(u => (
                                        <option key={u.name} value={u.name}>{u.name}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="input-group">
                            <label>Alasan</label>
                            <select className="select-input" value={form.reason}
                                onChange={(e) => setForm({ ...form, reason: e.target.value })}>
                                {reasons.map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                        </div>

                        <div className="input-group">
                            <label>Catatan</label>
                            <input className="input" value={form.notes}
                                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                placeholder="Catatan opsional..." />
                        </div>

                        <div className="input-group">
                            <label>Tanggal</label>
                            <input className="input" type="date" value={form.date}
                                onChange={(e) => setForm({ ...form, date: e.target.value })} />
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg submit-btn"
                            disabled={!form.productId || !form.quantity}>
                            <ArrowDownToLine size={20} /> Simpan Barang Masuk
                        </button>
                    </form>
                </div>

                {/* Today's History */}
                <div className="glass-card transaction-history-card">
                    <h3 className="card-title">
                        <Clock size={18} />
                        Riwayat Hari Ini
                        {todayTx.length > 0 && <span className="badge badge-emerald">{todayTx.length}</span>}
                    </h3>

                    {todayTx.length > 0 ? (
                        <div className="table-container">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Waktu</th>
                                        <th>Produk</th>
                                        <th>Qty</th>
                                        <th>Alasan</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {todayTx.map(tx => {
                                        const prod = products.find(p => p.id === tx.productId);
                                        return (
                                            <tr key={tx.id}>
                                                <td>{new Date(tx.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</td>
                                                <td>{prod?.name || '-'}</td>
                                                <td><span className="badge badge-emerald">+{tx.quantity} {tx.unit}</span></td>
                                                <td>{tx.reason}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <ArrowDownToLine size={40} />
                            <p>Belum ada barang masuk hari ini.</p>
                        </div>
                    )}
                </div>
            </div>
        </motion.div>
    );
}
