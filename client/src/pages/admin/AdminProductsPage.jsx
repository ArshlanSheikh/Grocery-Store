import { useEffect, useState, useCallback } from 'react';
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { formatPrice, resolveImageUrl } from '../../utils/formatters';

const EMPTY_FORM = {
  name: '',
  brand: '',
  category: '',
  description: '',
  shortDescription: '',
  regularPrice: '',
  discountedPrice: '',
  unit: 'kg',
  unitValue: 1,
  unitLabel: '1 kg',
  stock: 50,
  lowStockThreshold: 10,
  isLooseItem: false,
  isActive: true,
  isFeatured: false,
  isBestSeller: false,
  isDailyDeal: false,
  images: '',
};

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFiles, setImageFiles] = useState([]);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get(`/products?includeInactive=true&limit=60&search=${encodeURIComponent(search)}`),
        api.get('/categories?all=true'),
      ]);
      setProducts(prodRes.data.data.products || []);
      setCategories(catRes.data.data || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    document.title = 'Manage Products | Admin — Low Price Store';
    loadData();
  }, [loadData]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setImageFiles([]);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name,
      brand: p.brand,
      category: p.category?._id || p.category || '',
      description: p.description,
      shortDescription: p.shortDescription || '',
      regularPrice: p.regularPrice,
      discountedPrice: p.discountedPrice,
      unit: p.unit,
      unitValue: p.unitValue,
      unitLabel: p.unitLabel,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      isLooseItem: p.isLooseItem,
      isActive: p.isActive,
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      isDailyDeal: p.isDailyDeal,
      images: (p.images || []).join(', '),
    });
    setImageFiles([]);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        fd.append(k, v);
      });
      Array.from(imageFiles).forEach((file) => {
        fd.append('imageFiles', file);
      });

      const headers = { 'Content-Type': 'multipart/form-data' };
      if (editingId) {
        await api.put(`/products/${editingId}`, fd, { headers });
        toast.success('Product updated');
      } else {
        await api.post('/products', fd, { headers });
        toast.success('Product created');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product permanently?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      loadData();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink">Product Catalog</h2>
          <p className="text-xs text-gray-500">Add, edit, price, and feature grocery items</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <div className="relative flex-1 min-w-[160px] sm:flex-initial">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-9 pr-3 py-2 min-h-[40px] rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:border-primary"
            />
          </div>
          <button
            onClick={openCreate}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark inline-flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400">
              <th className="p-4 font-bold">Product</th>
              <th className="p-4 font-bold">Category</th>
              <th className="p-4 font-bold">Price</th>
              <th className="p-4 font-bold">Unit</th>
              <th className="p-4 font-bold">Stock</th>
              <th className="p-4 font-bold">Flags</th>
              <th className="p-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr>
                <td colSpan="7" className="p-8 text-center text-gray-400">
                  Loading products...
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p._id} className="hover:bg-surface/60">
                  <td className="p-4 flex items-center gap-3">
                    <img
                      src={resolveImageUrl(p.images?.[0])}
                      alt=""
                      className="w-10 h-10 rounded-xl object-cover bg-surface shrink-0"
                    />
                    <div>
                      <p className="font-bold text-ink">{p.name}</p>
                      <p className="text-[11px] text-gray-400">
                        {p.brand} • {p.sku}
                      </p>
                    </div>
                  </td>
                  <td className="p-4 text-gray-600">{p.category?.name}</td>
                  <td className="p-4">
                    <span className="font-extrabold text-primary-dark">
                      {formatPrice(p.discountedPrice)}
                    </span>
                    {p.regularPrice > p.discountedPrice && (
                      <span className="text-gray-400 line-through ml-1.5">
                        {formatPrice(p.regularPrice)}
                      </span>
                    )}
                  </td>
                  <td className="p-4">{p.unitLabel}</td>
                  <td className="p-4 font-bold">{p.stock}</td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.isActive ? 'bg-green-50 text-primary-dark' : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {p.isActive ? 'Active' : 'Disabled'}
                      </span>
                      {p.isFeatured && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700">
                          Featured
                        </span>
                      )}
                      {p.isDailyDeal && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-50 text-accent">
                          Deal
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-right space-x-1.5">
                    <button
                      onClick={() => openEdit(p)}
                      className="p-1.5 rounded-lg bg-surface hover:bg-primary-light text-ink"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(p._id)}
                      className="p-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl safe-pb-lg">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-ink">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg bg-surface">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Product Name</label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Brand</label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Category</label>
                  <select
                    required
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                  >
                    <option value="">Select category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Unit Label</label>
                  <input
                    required
                    value={form.unitLabel}
                    onChange={(e) => setForm({ ...form, unitLabel: e.target.value })}
                    placeholder="e.g. 500 g, 1 kg, 1 litre"
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Regular Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.regularPrice}
                    onChange={(e) => setForm({ ...form, regularPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Discount Price (₹)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={form.discountedPrice}
                    onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Unit Type</label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                  >
                    {['kg', 'g', 'litre', 'ml', 'piece', 'packet'].map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Stock</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-gray-600 block mb-1">Description</label>
                <textarea
                  rows="3"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Image URLs (comma-separated)</label>
                  <input
                    value={form.images}
                    onChange={(e) => setForm({ ...form, images: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Or Upload Images</label>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setImageFiles(e.target.files)}
                    className="w-full text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-2">
                {[
                  ['isActive', 'Active'],
                  ['isFeatured', 'Featured'],
                  ['isBestSeller', 'Best Seller'],
                  ['isDailyDeal', 'Daily Deal'],
                  ['isLooseItem', 'Loose Item (Fractional Qty)'],
                ].map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-1.5 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key])}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                      className="accent-primary"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-primary text-white font-bold hover:bg-primary-dark"
                >
                  {saving ? 'Saving...' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
