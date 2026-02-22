import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    DollarSign,
    AlertTriangle,
    TrendingUp,
    Package,
    ArrowDownToLine,
    ArrowUpFromLine,
    Clock
} from 'lucide-react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid
} from 'recharts';
import useProductStore from '../stores/useProductStore';
import useTransactionStore from '../stores/useTransactionStore';
import './Dashboard.css';

const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08 } }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
};

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
}

function formatTimeAgo(dateStr) {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - d) / 1000);
    if (diff < 60) return 'Baru saja';
    if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
    return `${Math.floor(diff / 86400)} hari lalu`;
}

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tooltip">
            <p className="tooltip-label">{label}</p>
            <p className="tooltip-value">{payload[0].value} terjual</p>
        </div>
    );
};

export default function Dashboard() {
    const { products, loadProducts, getLowStockProducts, getTotalStockValue } = useProductStore();
    const { transactions, loadTransactions, getTopSellingProducts, getRecentTransactions } = useTransactionStore();
    const [topProducts, setTopProducts] = useState([]);

    useEffect(() => {
        loadProducts();
        loadTransactions();
    }, []);

    useEffect(() => {
        if (products.length > 0 && transactions.length > 0) {
            const top = getTopSellingProducts(5);
            const data = top.map(t => {
                const prod = products.find(p => p.id === t.productId);
                return { name: prod?.name || `Produk #${t.productId}`, total: t.totalSold };
            });
            setTopProducts(data);
        }
    }, [products, transactions]);

    const lowStockItems = getLowStockProducts();
    const totalStockValue = getTotalStockValue();
    const recentTx = getRecentTransactions(5);

    return (
        <motion.div
            className="dashboard"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
        >
            <motion.div className="page-header" variants={itemVariants}>
                <h1>Dashboard</h1>
                <span className="date-label">
                    {new Date().toLocaleDateString('id-ID', {
                        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                    })}
                </span>
            </motion.div>

            {/* Stats Cards */}
            <motion.div className="stats-grid" variants={itemVariants}>
                <div className="stat-card emerald">
                    <div className="stat-icon-wrap emerald-bg">
                        <DollarSign size={22} />
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">Total Nilai Stok</span>
                        <span className="stat-value">{formatRupiah(totalStockValue)}</span>
                    </div>
                </div>

                <div className="stat-card amber">
                    <div className="stat-icon-wrap amber-bg">
                        <AlertTriangle size={22} />
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">Stok Rendah</span>
                        <span className="stat-value">{lowStockItems.length} <small>item</small></span>
                    </div>
                </div>

                <div className="stat-card blue">
                    <div className="stat-icon-wrap blue-bg">
                        <Package size={22} />
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">Total Produk</span>
                        <span className="stat-value">{products.length}</span>
                    </div>
                </div>

                <div className="stat-card rose">
                    <div className="stat-icon-wrap rose-bg">
                        <TrendingUp size={22} />
                    </div>
                    <div className="stat-info">
                        <span className="stat-label">Transaksi Bulan Ini</span>
                        <span className="stat-value">{transactions.filter(t => {
                            const d = new Date(t.date);
                            const now = new Date();
                            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
                        }).length}</span>
                    </div>
                </div>
            </motion.div>

            {/* Charts & Alerts */}
            <div className="content-grid">
                <motion.div className="glass-card chart-card" variants={itemVariants}>
                    <h3 className="card-title">
                        <TrendingUp size={18} />
                        Barang Terlaris
                    </h3>
                    {topProducts.length > 0 ? (
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={240}>
                                <BarChart data={topProducts} layout="vertical" margin={{ left: 0, right: 16 }}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                    <XAxis type="number" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                                    <YAxis
                                        dataKey="name"
                                        type="category"
                                        width={100}
                                        tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar
                                        dataKey="total"
                                        fill="var(--accent-emerald)"
                                        radius={[0, 6, 6, 0]}
                                        barSize={24}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="empty-state">
                            <TrendingUp size={40} />
                            <p>Belum ada data penjualan. Mulai catat transaksi untuk melihat barang terlaris.</p>
                        </div>
                    )}
                </motion.div>

                <motion.div className="glass-card alerts-card" variants={itemVariants}>
                    <h3 className="card-title">
                        <AlertTriangle size={18} />
                        Stok Rendah
                        {lowStockItems.length > 0 && (
                            <span className="badge badge-rose">{lowStockItems.length}</span>
                        )}
                    </h3>
                    {lowStockItems.length > 0 ? (
                        <div className="alert-list">
                            {lowStockItems.slice(0, 6).map(item => {
                                const percentage = Math.min(100, (item.stock / item.minStock) * 100);
                                const colorClass = percentage <= 25 ? 'rose' : percentage <= 50 ? 'amber' : 'emerald';
                                return (
                                    <div key={item.id} className="alert-item">
                                        <div className="alert-info">
                                            <span className="alert-name">{item.name}</span>
                                            <span className="alert-meta">
                                                Sisa <strong>{item.stock}</strong> / Min. {item.minStock}
                                            </span>
                                        </div>
                                        <div className="progress-bar">
                                            <div
                                                className={`progress-fill ${colorClass}`}
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="empty-state">
                            <AlertTriangle size={40} />
                            <p>Semua stok aman! Tidak ada barang yang mendekati batas minimum.</p>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Recent Activity */}
            <motion.div className="glass-card activity-card" variants={itemVariants}>
                <h3 className="card-title">
                    <Clock size={18} />
                    Aktivitas Terakhir
                </h3>
                {recentTx.length > 0 ? (
                    <div className="activity-list">
                        {recentTx.map(tx => {
                            const product = products.find(p => p.id === tx.productId);
                            return (
                                <div key={tx.id} className="activity-item">
                                    <div className={`activity-icon ${tx.type}`}>
                                        {tx.type === 'in' ? <ArrowDownToLine size={16} /> : <ArrowUpFromLine size={16} />}
                                    </div>
                                    <div className="activity-info">
                                        <span className="activity-product">{product?.name || 'Produk'}</span>
                                        <span className="activity-detail">
                                            {tx.type === 'in' ? '+' : '-'}{tx.quantity} {tx.unit || 'Pcs'} — {tx.reason}
                                        </span>
                                    </div>
                                    <span className="activity-time">{formatTimeAgo(tx.createdAt)}</span>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="empty-state">
                        <Clock size={40} />
                        <p>Belum ada aktivitas. Mulai catat barang masuk atau keluar.</p>
                    </div>
                )}
            </motion.div>
        </motion.div>
    );
}
