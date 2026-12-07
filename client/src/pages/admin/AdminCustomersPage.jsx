import { useEffect, useState, useCallback } from 'react';
import { Search, Eye, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { formatPrice, formatDate } from '../../utils/formatters';

const AdminCustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedDetail, setSelectedDetail] = useState(null);

  const loadCustomers = useCallback(async () => {
    const { data } = await api.get(
      `/users/admin/customers?search=${encodeURIComponent(search)}`
    );
    setCustomers(data.data || []);
  }, [search]);

  useEffect(() => {
    document.title = 'Customers | Admin — Low Price Store';
    loadCustomers();
  }, [loadCustomers]);

  const toggleStatus = async (id) => {
    try {
      const { data } = await api.patch(`/users/admin/customers/${id}/toggle-status`);
      toast.success(data.message);
      loadCustomers();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const viewDetails = async (id) => {
    try {
      const { data } = await api.get(`/users/admin/customers/${id}`);
      setSelectedDetail(data.data);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink">Customer Management</h2>
          <p className="text-xs text-gray-500">View customer profiles, spend history, and account status</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, phone..."
            className="pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="p-4 font-bold">Customer</th>
              <th className="p-4 font-bold">Phone</th>
              <th className="p-4 font-bold">Orders</th>
              <th className="p-4 font-bold">Total Spent</th>
              <th className="p-4 font-bold">Status</th>
              <th className="p-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {customers.map((c) => (
              <tr key={c._id} className="hover:bg-surface/60">
                <td className="p-4">
                  <p className="font-bold text-ink">{c.name}</p>
                  <p className="text-[11px] text-gray-400">{c.email}</p>
                </td>
                <td className="p-4">{c.phone || '-'}</td>
                <td className="p-4 font-bold">{c.orderCount}</td>
                <td className="p-4 font-extrabold text-primary-dark">{formatPrice(c.totalSpent)}</td>
                <td className="p-4">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      c.isActive ? 'bg-green-50 text-primary-dark' : 'bg-red-50 text-red-600'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Deactivated'}
                  </span>
                </td>
                <td className="p-4 text-right space-x-2">
                  <button
                    onClick={() => viewDetails(c._id)}
                    className="px-3 py-1.5 rounded-lg bg-surface hover:bg-primary-light font-bold inline-flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> History
                  </button>
                  <button
                    onClick={() => toggleStatus(c._id)}
                    className={`px-3 py-1.5 rounded-lg font-bold inline-flex items-center gap-1 ${
                      c.isActive
                        ? 'bg-red-50 text-red-600 hover:bg-red-100'
                        : 'bg-green-50 text-primary-dark hover:bg-green-100'
                    }`}
                  >
                    {c.isActive ? (
                      <>
                        <ShieldAlert className="w-3.5 h-3.5" /> Deactivate
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" /> Activate
                      </>
                    )}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4 safe-pb-lg">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <h3 className="text-lg font-extrabold text-ink">{selectedDetail.customer.name}</h3>
                <p className="text-xs text-gray-400">{selectedDetail.customer.email}</p>
              </div>
              <button onClick={() => setSelectedDetail(null)} className="p-1.5 rounded-lg bg-surface">
                <X className="w-4 h-4" />
              </button>
            </div>
            <h4 className="text-xs font-bold uppercase text-gray-400">
              Order History ({selectedDetail.orders.length})
            </h4>
            <div className="space-y-2 text-xs">
              {selectedDetail.orders.length === 0 ? (
                <p className="text-gray-500">No orders placed yet.</p>
              ) : (
                selectedDetail.orders.map((o) => (
                  <div key={o._id} className="p-3 rounded-xl bg-surface flex justify-between items-center">
                    <div>
                      <p className="font-bold text-primary-dark">{o.orderNumber}</p>
                      <p className="text-gray-400">
                        {formatDate(o.createdAt)} • {o.orderStatus}
                      </p>
                    </div>
                    <span className="font-extrabold">{formatPrice(o.grandTotal)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCustomersPage;
