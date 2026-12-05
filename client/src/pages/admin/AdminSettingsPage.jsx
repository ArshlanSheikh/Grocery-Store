import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { updateSettingsLocal } from '../../store/storeSlice';

const AdminSettingsPage = () => {
  const dispatch = useDispatch();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = 'Store Settings | Admin — Low Price Store';
    api.get('/settings').then((res) => setForm(res.data.data));
  }, []);

  if (!form) {
    return <div className="p-8 text-center text-sm text-gray-400">Loading store settings...</div>;
  }

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/settings', form);
      setForm(data.data);
      dispatch(updateSettingsLocal(data.data));
      toast.success('Store settings saved!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-ink">Store Settings</h2>
        <p className="text-xs text-gray-500">
          Manage store branding, tax, currency (INR), announcement bar, and payment methods
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card space-y-4 text-xs">
        <h3 className="text-sm font-extrabold text-ink border-b border-gray-100 pb-2">
          Brand &amp; Contact Information
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-bold text-gray-600 block mb-1">Store Name</label>
            <input
              value={form.storeName || ''}
              onChange={(e) => setForm({ ...form, storeName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">Tagline</label>
            <input
              value={form.tagline || ''}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">Support Email</label>
            <input
              value={form.email || ''}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">Phone Number</label>
            <input
              value={form.phone || ''}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">WhatsApp Support Number</label>
            <input
              value={form.whatsappNumber || ''}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">Business Hours</label>
            <input
              value={form.businessHours || ''}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-bold text-gray-600 block mb-1">Store Address</label>
            <input
              value={form.address || ''}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="font-bold text-gray-600 block mb-1">Top Announcement Bar Text</label>
            <input
              value={form.announcementText || ''}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-card space-y-4 text-xs">
        <h3 className="text-sm font-extrabold text-ink border-b border-gray-100 pb-2">
          Currency, Tax &amp; Payment Options
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="font-bold text-gray-600 block mb-1">Currency</label>
            <input
              value={form.currency || 'INR'}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">GST / Tax Rate (%)</label>
            <input
              type="number"
              min="0"
              max="30"
              step="0.5"
              value={form.taxRate ?? 5}
              onChange={(e) => setForm({ ...form, taxRate: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="font-bold text-gray-600 block mb-1">Free Delivery Threshold (₹)</label>
            <input
              type="number"
              min="0"
              value={form.freeDeliveryThreshold ?? 499}
              onChange={(e) =>
                setForm({ ...form, freeDeliveryThreshold: Number(e.target.value) })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.codEnabled)}
              onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
              className="accent-primary"
            />
            Enable Cash on Delivery (COD)
          </label>
          <label className="inline-flex items-center gap-2 font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(form.razorpayEnabled)}
              onChange={(e) => setForm({ ...form, razorpayEnabled: e.target.checked })}
              className="accent-primary"
            />
            Enable Razorpay Online Payment
          </label>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-7 py-3 rounded-xl bg-primary text-white text-sm font-extrabold hover:bg-primary-dark transition"
      >
        {saving ? 'Saving Settings...' : 'Save Store Settings'}
      </button>
    </form>
  );
};

export default AdminSettingsPage;
