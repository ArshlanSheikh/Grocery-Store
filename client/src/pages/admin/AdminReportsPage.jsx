import { useEffect, useState, useCallback } from 'react';
import { Download } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../api/axios';
import { exportRowsToCsv, formatPrice } from '../../utils/formatters';

const AdminReportsPage = () => {
  const [reportType, setReportType] = useState('sales');
  const [period, setPeriod] = useState('monthly');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/analytics/reports?type=${reportType}&period=${period}`
      );
      setRows(data.data || []);
    } finally {
      setLoading(false);
    }
  }, [reportType, period]);

  useEffect(() => {
    document.title = 'Reports & Analytics | Admin — Low Price Store';
    loadReport();
  }, [loadReport]);

  const headers = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink">Reports &amp; CSV Exports</h2>
          <p className="text-xs text-gray-500">
            Analyze daily, weekly, monthly, and yearly sales, product performance, customers, and orders
          </p>
        </div>

        <button
          disabled={rows.length === 0}
          onClick={() => exportRowsToCsv(`low-price-store-${reportType}-${period}.csv`, rows)}
          className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark disabled:opacity-40 inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4" /> Download CSV
        </button>
      </div>

      {/* Report Selectors */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex bg-white rounded-xl border border-gray-200 p-1">
          {[
            ['sales', 'Revenue & Sales'],
            ['products', 'Product Performance'],
            ['customers', 'Customer Report'],
            ['orders', 'Order Report'],
          ].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setReportType(val)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                reportType === val ? 'bg-primary text-white' : 'text-gray-600 hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {reportType === 'sales' && (
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white text-xs font-bold"
          >
            <option value="daily">Daily Sales</option>
            <option value="weekly">Weekly Sales</option>
            <option value="monthly">Monthly Sales</option>
            <option value="yearly">Yearly Sales</option>
          </select>
        )}
      </div>

      {/* Chart for Sales Report */}
      {reportType === 'sales' && rows.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card">
          <h3 className="text-sm font-extrabold text-ink mb-4">Revenue Trend ({period})</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(val) => formatPrice(val)} />
                <Bar dataKey="revenue" name="Revenue" fill="#16A34A" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              {headers.map((h) => (
                <th key={h} className="p-4 font-bold uppercase">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan={headers.length || 4} className="p-8 text-center text-gray-400">
                  Generating report...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan="4" className="p-8 text-center text-gray-400">
                  No data available for this report.
                </td>
              </tr>
            ) : (
              rows.map((r, idx) => (
                <tr key={idx} className="hover:bg-surface/60">
                  {headers.map((h) => (
                    <td key={h} className="p-4 font-medium text-ink">
                      {typeof r[h] === 'number' &&
                      /(revenue|spent|subtotal|tax|delivery|total|price)/i.test(h)
                        ? formatPrice(r[h])
                        : String(r[h] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminReportsPage;
