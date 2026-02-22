import { useLocation } from 'react-router-dom';
import { Bell, Menu, Wifi, WifiOff } from 'lucide-react';
import { useState, useEffect } from 'react';
import useSettingsStore from '../../stores/useSettingsStore';
import useProductStore from '../../stores/useProductStore';
import ThemeToggle from '../ui/ThemeToggle';
import './Topbar.css';

const pageTitles = {
    '/': 'Dashboard',
    '/produk': 'Katalog Produk',
    '/stok-masuk': 'Barang Masuk',
    '/stok-keluar': 'Barang Keluar',
    '/laporan': 'Laporan',
    '/pengaturan': 'Pengaturan'
};

export default function Topbar() {
    const location = useLocation();
    const { toggleSidebar, storeName } = useSettingsStore();
    const getLowStockProducts = useProductStore(s => s.getLowStockProducts);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [showNotif, setShowNotif] = useState(false);

    const lowStockItems = getLowStockProducts();
    const pageTitle = pageTitles[location.pathname] || 'StokKu';

    useEffect(() => {
        const handleOnline = () => setIsOnline(true);
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    return (
        <header className="topbar">
            <div className="topbar-left">
                <button className="btn-icon topbar-menu" onClick={toggleSidebar}>
                    <Menu size={20} />
                </button>
                <div>
                    <h1 className="topbar-title">{pageTitle}</h1>
                    <span className="topbar-store">{storeName}</span>
                </div>
            </div>

            <div className="topbar-right">
                {!isOnline && (
                    <div className="offline-badge">
                        <WifiOff size={14} />
                        <span>Offline</span>
                    </div>
                )}

                <ThemeToggle />

                <div className="notification-wrapper">
                    <button
                        className="btn-icon notification-badge"
                        onClick={() => setShowNotif(!showNotif)}
                    >
                        <Bell size={20} />
                        {lowStockItems.length > 0 && (
                            <span className="dot">{lowStockItems.length}</span>
                        )}
                    </button>

                    {showNotif && lowStockItems.length > 0 && (
                        <div className="notif-dropdown glass-card">
                            <div className="notif-header">
                                <h4>⚠️ Stok Rendah</h4>
                                <span className="badge badge-rose">{lowStockItems.length} item</span>
                            </div>
                            <div className="notif-list">
                                {lowStockItems.slice(0, 5).map(item => (
                                    <div key={item.id} className="notif-item">
                                        <span className="notif-name">{item.name}</span>
                                        <span className="notif-stock badge badge-rose">
                                            Sisa: {item.stock}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="topbar-avatar">
                    {(storeName || 'T').charAt(0).toUpperCase()}
                </div>
            </div>
        </header>
    );
}
