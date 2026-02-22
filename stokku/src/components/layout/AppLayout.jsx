import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import BottomNav from './BottomNav';
import useSettingsStore from '../../stores/useSettingsStore';
import './AppLayout.css';

export default function AppLayout() {
    const { sidebarCollapsed } = useSettingsStore();

    return (
        <div className={`app-layout ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
            <Sidebar />
            <Topbar />
            <main className="main-content">
                <Outlet />
            </main>
            <BottomNav />
        </div>
    );
}
