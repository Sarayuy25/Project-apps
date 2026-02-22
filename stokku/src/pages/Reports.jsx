import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    BarChart3, Download, FileText, FileSpreadsheet, Calendar
} from 'lucide-react';
import {
    LineChart, Line, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import useProductStore from '../stores/useProductStore';
import useTransactionStore from '../stores/useTransactionStore';
import './Reports.css';

function formatRupiah(value) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency', currency: 'IDR',
        minimumFractionDigits: 0, maximumFractionDigits: 0
    }).format(value || 0);
}

const months = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="chart-tooltip">
            <p className="tooltip-label">Tanggal {label}</p>
            {payload.map((p, i) => (
                <p key={i} style={{ color: p.color, fontSize: '0.85rem', fontWeight: 600 }}>
                    {p.name}: {p.value}
                </p>
            ))}
        </div>
    );
};

export default function Reports() {
    const { products, loadProducts } = useProductStore();
    const { transactions, loadTransactions, getMutationReport } = useTransactionStore();

    const now = new Date();
    const [year, setYear] = useState(now.getFullYear());
    const [month, setMonth] = useState(now.getMonth());

    useEffect(() => { loadProducts(); loadTransactions(); }, []);

    const { filtered, productMutations } = getMutationReport(year, month);

    // Build daily chart data
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const dailyData = Array.from({ length: daysInMonth }, (_, i) => {
        const day = i + 1;
        const dayStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayTx = filtered.filter(t => t.date === dayStr);
        return {
            day: String(day),
            masuk: dayTx.filter(t => t.type === 'in').reduce((s, t) => s + t.quantity, 0),
            keluar: dayTx.filter(t => t.type === 'out').reduce((s, t) => s + t.quantity, 0)
        };
    });

    // Mutation table
    const mutationRows = Object.entries(productMutations).map(([pid, mut]) => {
        const product = products.find(p => p.id === Number(pid));
        return {
            id: pid,
            name: product?.name || `Produk #${pid}`,
            stockNow: product?.stock || 0,
            in: mut.in,
            out: mut.out
        };
    });

    const handleExportPDF = async () => {
        const { default: jsPDF } = await import('jspdf');
        const { default: autoTable } = await import('jspdf-autotable');

        const doc = new jsPDF();
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text(`Laporan Mutasi Stok — ${months[month]} ${year}`, 14, 20);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.text(`Dicetak: ${new Date().toLocaleString('id-ID')}`, 14, 28);

        autoTable(doc, {
            startY: 35,
            head: [['Produk', 'Masuk', 'Keluar', 'Netto', 'Stok Sekarang']],
            body: mutationRows.map(r => [
                r.name, r.in, r.out, r.in - r.out, r.stockNow
            ]),
            styles: { fontSize: 9 },
            headStyles: { fillColor: [16, 185, 129] }
        });

        doc.save(`laporan-stok-${months[month]}-${year}.pdf`);
    };

    const handleExportExcel = async () => {
        const XLSX = await import('xlsx');
        const data = mutationRows.map(r => ({
            Produk: r.name,
            Masuk: r.in,
            Keluar: r.out,
            Netto: r.in - r.out,
            'Stok Sekarang': r.stockNow
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, `Mutasi ${months[month]}`);
        XLSX.writeFile(wb, `laporan-stok-${months[month]}-${year}.xlsx`);
    };

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <div className="page-header">
                <h1>📊 Laporan</h1>
                <div className="export-buttons">
                    <button className="btn btn-secondary" onClick={handleExportPDF}>
                        <FileText size={16} /> Export PDF
                    </button>
                    <button className="btn btn-secondary" onClick={handleExportExcel}>
                        <FileSpreadsheet size={16} /> Export Excel
                    </button>
                </div>
            </div>

            {/* Period Selector */}
            <div className="period-selector glass-card">
                <Calendar size={18} />
                <select className="select-input" value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}>
                    {months.map((m, i) => <option key={i} value={i}>{m}</option>)}
                </select>
                <select className="select-input" value={year}
                    onChange={(e) => setYear(Number(e.target.value))}>
                    {[2024, 2025, 2026].map(y => <option key={y} value={y}>{y}</option>)}
                </select>
            </div>

            {/* Chart */}
            <div className="glass-card chart-section">
                <h3 className="card-title">
                    <BarChart3 size={18} />
                    Grafik Mutasi — {months[month]} {year}
                </h3>
                <div className="report-chart">
                    <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={dailyData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                            <XAxis dataKey="day" tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                            <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 11 }} />
                            <Tooltip content={<CustomTooltip />} />
                            <Legend />
                            <Line type="monotone" dataKey="masuk" name="Masuk"
                                stroke="var(--accent-emerald)" strokeWidth={2.5} dot={false} />
                            <Line type="monotone" dataKey="keluar" name="Keluar"
                                stroke="var(--accent-rose)" strokeWidth={2.5} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Mutation Table */}
            <div className="glass-card" style={{ marginTop: 'var(--space-md)' }}>
                <h3 className="card-title">Tabel Mutasi Produk</h3>
                {mutationRows.length > 0 ? (
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Produk</th>
                                    <th>Masuk</th>
                                    <th>Keluar</th>
                                    <th>Netto</th>
                                    <th>Stok Sekarang</th>
                                </tr>
                            </thead>
                            <tbody>
                                {mutationRows.map(row => (
                                    <tr key={row.id}>
                                        <td><strong>{row.name}</strong></td>
                                        <td><span className="badge badge-emerald">+{row.in}</span></td>
                                        <td><span className="badge badge-rose">-{row.out}</span></td>
                                        <td>
                                            <span className={`badge ${row.in - row.out >= 0 ? 'badge-emerald' : 'badge-rose'}`}>
                                                {row.in - row.out >= 0 ? '+' : ''}{row.in - row.out}
                                            </span>
                                        </td>
                                        <td>{row.stockNow}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="empty-state">
                        <BarChart3 size={40} />
                        <p>Tidak ada transaksi pada {months[month]} {year}.</p>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
