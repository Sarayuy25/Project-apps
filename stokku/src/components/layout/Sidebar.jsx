import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    LayoutDashboard,
    Package,
    ArrowDownToLine,
    ArrowUpFromLine,
    BarChart3,
    Settings,
    ChevronLeft,
    Box
} from 'lucide-react';
import useSettingsStore from '../../stores/useSettingsStore';
import './Sidebar.css';

const navItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/produk', icon: Package, label: 'Katalog Produk' },
    { path: '/stok-masuk', icon: ArrowDownToLine, label: 'Barang Masuk' },
    { path: '/stok-keluar', icon: ArrowUpFromLine, label: 'Barang Keluar' },
    { path: '/laporan', icon: BarChart3, label: 'Laporan' },
];

export default function Sidebar() {
    const { sidebarCollapsed, toggleSidebar } = useSettingsStore();
    const location = useLocation();

    return (
        <motion.aside
            className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}
            animate={{ width: sidebarCollapsed ? 72 : 260 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
        >
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="logo-icon">
                        <Box size={24} />
                    </div>
                    {!sidebarCollapsed && (
                        <motion.span
                            className="logo-text"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.1 }}
                        >
                            StokKu
                        </motion.span>
                    )}
                </div>
                <button className="btn-icon sidebar-toggle" onClick={toggleSidebar}>
                    <ChevronLeft
                        size={18}
                        style={{
                            transform: sidebarCollapsed ? 'rotate(180deg)' : 'none',
                            transition: 'transform 0.25s ease'
                        }}
                    />
                </button>
            </div>

            <nav className="sidebar-nav">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            `sidebar-link ${isActive ? 'active' : ''}`
                        }
                        end={item.path === '/'}
                    >
                        <item.icon size={20} />
                        {!sidebarCollapsed && (
                            <motion.span
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.05 }}
                            >
                                {item.label}
                            </motion.span>
                        )}
                        {(location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))) && (
                            <motion.div
                                className="active-indicator"
                                layoutId="activeNav"
                                transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                            />
                        )}
                    </NavLink>
                ))}
            </nav>

            <div className="sidebar-footer">
                <NavLink to="/pengaturan" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                    <Settings size={20} />
                    {!sidebarCollapsed && <span>Pengaturan</span>}
                </NavLink>
            </div>
        </motion.aside>
    );
}
