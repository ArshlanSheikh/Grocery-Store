import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { formatDate, formatPrice } from '../../utils/formatters';

const AdminCouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: 15,
    minOrderAmount: 299,
    maxDiscountLimit: 150,
    expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    usageLimit: 200,
    isActive: true,
  });

  const loadCoupons = async () => {
    const { data } = await api.get('/coupons');
    setCoupons(data.data || []);
  };

  useEffect(() => {
    document.title = 'Coupons | Admin — Low Price Store';
    loadCoupons();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', form);
      toast.success('Coupon created');
      setModalOpen(false);
      loadCoupons();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleActive = async (c) => {
    try {
      await api.put(`/coupons/${c._id}`, { isActive: !c.isActive });
      toast.success('Coupon status updated');
      loadCoupons();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    await api.delete(`/coupons/${id}`);
    toast.success('Coupon deleted');
    loadCoupons();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink">Coupon Management</h2>
          <p className="text-xs text-gray-500">Create percentage &amp; flat discount promo codes</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> New Coupon
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="p-4 font-bold">Code</th>
              <th className="p-4 font-bold">Discount</th>
              <th className="p-4 font-bold">Min Order</th>
              <th className="p-4 font-bold">Usage</th>
              <th className="p-4 font-bold">Expiry</th>
              <th className="p-4 font-bold">Status</th>
              <th className="p-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {coupons.map((c) => (
              <tr key={c._id}>
                <td className="p-4">
                  <span className="font-extrabold text-primary-dark">{c.code}</span>
                  <p className="text-[11px] text-gray-400">{c.description}</p>
                </td>
                <td className="p-4 font-bold">
                  {c.discountType === 'percentage'
                    ? `${c.discountValue}% (Max ${formatPrice(c.maxDiscountLimit)})`
                    : formatPrice(c.discountValue)}
                </td>
                <td className="p-4">{formatPrice(c.minOrderAmount)}</td>
                <td className="p-4">
                  {c.usedCount} / {c.usageLimit}
                </td>
                <td className="p-4">{formatDate(c.expiryDate)}</td>
                <td className="p-4">
                  <button
                    onClick={() => toggleActive(c)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      c.isActive ? 'bg-green-50 text-primary-dark' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleDelete(c._id)}
                    className="p-1.5 rounded-lg bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl safe-pb-lg">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-ink">Create Discount Coupon</h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg bg-surface">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <input
                required
                placeholder="Coupon Code (e.g. MONSOON25)"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 font-bold uppercase"
              />
              <input
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={form.discountType}
                  onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                  className="px-3 py-2 rounded-xl border border-gray-200 bg-white"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
                <input
                  type="number"
                  required
                  min="1"
                  placeholder="Discount Value"
                  value={form.discountValue}
                  onChange={(e) => setForm({ ...form, discountValue: Number(e.target.value) })}
                  className="px-3 py-2 rounded-xl border border-gray-200"
                />
                <div>
                  <label className="font-bold text-gray-500 block mb-1">Min Order (₹)</label>
                  <input
                    type="number"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-500 block mb-1">Max Discount (₹)</label>
                  <input
                    type="number"
                    value={form.maxDiscountLimit}
                    onChange={(e) => setForm({ ...form, maxDiscountLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-500 block mb-1">Expiry Date</label>
                  <input
                    type="date"
                    required
                    value={form.expiryDate}
                    onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-500 block mb-1">Usage Limit</label>
                  <input
                    type="number"
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 font-bold"
                >
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-primary text-white font-bold">
                  Create Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCouponsPage;
