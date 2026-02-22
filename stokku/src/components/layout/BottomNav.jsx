import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Package, PlusCircle, BarChart3, MoreHorizontal } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './BottomNav.css';

export default function BottomNav() {
    const [showStockActions, setShowStockActions] = useState(false);

    return (
        <>
            <AnimatePresence>
                {showStockActions && (
                    <motion.div
                        className="fab-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowStockActions(false)}
                    >
                        <motion.div
                            className="fab-actions"
                            initial={{ scale: 0.8, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.8, opacity: 0, y: 20 }}
                        >
                            <NavLink to="/stok-masuk" className="fab-action in" onClick={() => setShowStockActions(false)}>
                                <span>📥</span>
                                <span>Barang Masuk</span>
                            </NavLink>
                            <NavLink to="/stok-keluar" className="fab-action out" onClick={() => setShowStockActions(false)}>
                                <span>📤</span>
                                <span>Barang Keluar</span>
                            </NavLink>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <nav className="bottom-nav">
                <NavLink to="/" end className={({ isActive }) => `bnav-item ${isActive ? 'active' : ''}`}>
                    <LayoutDashboard size={20} />
                    <span>Home</span>
                </NavLink>

                <NavLink to="/produk" className={({ isActive }) => `bnav-item ${isActive ? 'active' : ''}`}>
                    <Package size={20} />
                    <span>Produk</span>
                </NavLink>

                <button className="bnav-fab" onClick={() => setShowStockActions(!showStockActions)}>
                    <PlusCircle size={28} />
                </button>

                <NavLink to="/laporan" className={({ isActive }) => `bnav-item ${isActive ? 'active' : ''}`}>
                    <BarChart3 size={20} />
                    <span>Laporan</span>
                </NavLink>

                <NavLink to="/pengaturan" className={({ isActive }) => `bnav-item ${isActive ? 'active' : ''}`}>
                    <MoreHorizontal size={20} />
                    <span>Lainnya</span>
                </NavLink>
            </nav>
        </>
    );
}
