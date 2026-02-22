import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import StockIn from './pages/StockIn';
import StockOut from './pages/StockOut';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import useSettingsStore from './stores/useSettingsStore';

export default function App() {
  const theme = useSettingsStore(s => s.theme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/produk" element={<Products />} />
          <Route path="/stok-masuk" element={<StockIn />} />
          <Route path="/stok-keluar" element={<StockOut />} />
          <Route path="/laporan" element={<Reports />} />
          <Route path="/pengaturan" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
