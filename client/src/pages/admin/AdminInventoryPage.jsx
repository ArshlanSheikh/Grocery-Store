import { useEffect, useState, useCallback } from 'react';
import { PackagePlus, History, AlertTriangle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { formatDate } from '../../utils/formatters';

const AdminInventoryPage = () => {
  const [tab, setTab] = useState('stock');
  const [filter, setFilter] = useState('all');
  const [inventoryData, setInventoryData] = useState({ products: [], summary: {} });
  const [logs, setLogs] = useState([]);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [adjustForm, setAdjustForm] = useState({ newStock: '', changeType: 'restock', note: '' });

  const loadInventory = useCallback(async () => {
    const [invRes, logRes] = await Promise.all([
      api.get(`/inventory?filter=${filter}`),
      api.get('/inventory/history'),
    ]);
    setInventoryData(invRes.data.data);
    setLogs(logRes.data.data || []);
  }, [filter]);

  useEffect(() => {
    document.title = 'Inventory | Admin — Low Price Store';
    loadInventory();
  }, [loadInventory]);

  const handleAdjust = async (e) => {
    e.preventDefault();
    try {
      await api.post('/inventory/adjust', {
        productId: adjustTarget._id,
        newStock: Number(adjustForm.newStock),
        changeType: adjustForm.changeType,
        note: adjustForm.note,
      });
      toast.success('Stock adjusted successfully');
      setAdjustTarget(null);
      loadInventory();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink">Inventory Control</h2>
          <p className="text-xs text-gray-500">
            Low stock: {inventoryData.summary?.lowStockCount || 0} • Out of stock:{' '}
            {inventoryData.summary?.outOfStockCount || 0}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('stock')}
            className={`px-4 py-2 rounded-xl text-xs font-bold ${
              tab === 'stock' ? 'bg-primary text-white' : 'bg-white border border-gray-200'
            }`}
          >
            Current Stock
          </button>
          <button
            onClick={() => setTab('history')}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
              tab === 'history' ? 'bg-primary text-white' : 'bg-white border border-gray-200'
            }`}
          >
            <History className="w-3.5 h-3.5" /> Audit Log
          </button>
        </div>
      </div>

      {tab === 'stock' ? (
        <>
          <div className="flex gap-2">
            {[
              ['all', 'All Products'],
              ['low_stock', 'Low Stock Alerts'],
              ['out_of_stock', 'Out of Stock'],
            ].map(([val, label]) => (
              <button
                key={val}
                onClick={() => setFilter(val)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                  filter === val
                    ? 'bg-primary-light border-primary text-primary-dark'
                    : 'bg-white border-gray-200 text-gray-600'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-100 text-gray-400">
                  <th className="p-4 font-bold">Product</th>
                  <th className="p-4 font-bold">SKU</th>
                  <th className="p-4 font-bold">Current Stock</th>
                  <th className="p-4 font-bold">Threshold</th>
                  <th className="p-4 font-bold">Status</th>
                  <th className="p-4 font-bold text-right">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {inventoryData.products.map((p) => (
                  <tr key={p._id}>
                    <td className="p-4 font-bold text-ink">{p.name}</td>
                    <td className="p-4 text-gray-500">{p.sku}</td>
                    <td className="p-4 font-extrabold text-sm">{p.stock}</td>
                    <td className="p-4 text-gray-500">{p.lowStockThreshold}</td>
                    <td className="p-4">
                      {p.stock <= 0 ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-red-700 font-bold">
                          Out of Stock
                        </span>
                      ) : p.stock <= p.lowStockThreshold ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold inline-flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-green-50 text-primary-dark font-bold">
                          Healthy
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setAdjustTarget(p);
                          setAdjustForm({ newStock: p.stock, changeType: 'restock', note: '' });
                        }}
                        className="px-3 py-1.5 rounded-lg bg-primary-light text-primary-dark font-bold hover:bg-primary hover:text-white inline-flex items-center gap-1"
                      >
                        <PackagePlus className="w-3.5 h-3.5" /> Adjust
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 text-gray-400">
                <th className="p-4 font-bold">Date</th>
                <th className="p-4 font-bold">Product</th>
                <th className="p-4 font-bold">Type</th>
                <th className="p-4 font-bold">Change</th>
                <th className="p-4 font-bold">Stock Flow</th>
                <th className="p-4 font-bold">Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {logs.map((log) => (
                <tr key={log._id}>
                  <td className="p-4 text-gray-500">{formatDate(log.createdAt)}</td>
                  <td className="p-4 font-bold text-ink">{log.product?.name || '-'}</td>
                  <td className="p-4 capitalize">{log.changeType.replace('_', ' ')}</td>
                  <td
                    className={`p-4 font-extrabold ${
                      log.quantityChange >= 0 ? 'text-primary' : 'text-red-600'
                    }`}
                  >
                    {log.quantityChange >= 0 ? `+${log.quantityChange}` : log.quantityChange}
                  </td>
                  <td className="p-4">
                    {log.previousStock} → <strong>{log.newStock}</strong>
                  </td>
                  <td className="p-4 text-gray-500">{log.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {adjustTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-sm w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl safe-pb-lg">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <h3 className="font-extrabold text-base text-ink">Adjust Stock</h3>
              <button onClick={() => setAdjustTarget(null)} className="p-1.5 rounded-lg bg-surface">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdjust} className="space-y-3 text-xs">
              <p className="font-bold text-primary-dark">{adjustTarget.name}</p>
              <div>
                <label className="font-bold text-gray-600 block mb-1">Change Reason</label>
                <select
                  value={adjustForm.changeType}
                  onChange={(e) => setAdjustForm({ ...adjustForm, changeType: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="restock">Restock</option>
                  <option value="adjustment">Manual Audit Adjustment</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-600 block mb-1">New Stock Level</label>
                <input
                  type="number"
                  required
                  min="0"
                  value={adjustForm.newStock}
                  onChange={(e) => setAdjustForm({ ...adjustForm, newStock: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="font-bold text-gray-600 block mb-1">Note</label>
                <input
                  value={adjustForm.note}
                  onChange={(e) => setAdjustForm({ ...adjustForm, note: e.target.value })}
                  placeholder="e.g. Morning farm shipment"
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-primary text-white font-bold hover:bg-primary-dark"
              >
                Update Stock
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminInventoryPage;
