import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import { resolveImageUrl } from '../../utils/formatters';

const AdminCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    image: '',
    bgColor: '#F0FDF4',
    displayOrder: 0,
    isVisible: true,
  });
  const [imageFile, setImageFile] = useState(null);

  const loadCategories = async () => {
    const { data } = await api.get('/categories?all=true');
    setCategories(data.data || []);
  };

  useEffect(() => {
    document.title = 'Manage Categories | Admin — Low Price Store';
    loadCategories();
  }, []);

  const openModal = (cat = null) => {
    if (cat) {
      setEditingId(cat._id);
      setForm({
        name: cat.name,
        description: cat.description || '',
        image: cat.image || '',
        bgColor: cat.bgColor || '#F0FDF4',
        displayOrder: cat.displayOrder || 0,
        isVisible: cat.isVisible,
      });
    } else {
      setEditingId(null);
      setForm({
        name: '',
        description: '',
        image: '',
        bgColor: '#F0FDF4',
        displayOrder: categories.length + 1,
        isVisible: true,
      });
    }
    setImageFile(null);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (imageFile) fd.append('imageFile', imageFile);

      const headers = { 'Content-Type': 'multipart/form-data' };
      if (editingId) {
        await api.put(`/categories/${editingId}`, fd, { headers });
        toast.success('Category updated');
      } else {
        await api.post('/categories', fd, { headers });
        toast.success('Category created');
      }
      setModalOpen(false);
      loadCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      toast.success('Category deleted');
      loadCategories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-ink">Category Management</h2>
          <p className="text-xs text-gray-500">Organize grocery aisles, images, and visibility</p>
        </div>
        <button
          onClick={() => openModal()}
          className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-dark inline-flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <div
            key={cat._id}
            className="bg-white rounded-2xl border border-gray-100 p-4 shadow-card flex flex-col justify-between"
          >
            <div className="flex items-start gap-3">
              <img
                src={resolveImageUrl(cat.image)}
                alt={cat.name}
                className="w-14 h-14 rounded-2xl object-cover bg-surface shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h3 className="font-extrabold text-sm text-ink truncate">{cat.name}</h3>
                <p className="text-[11px] text-gray-400">
                  {cat.productCount || 0} products • Order #{cat.displayOrder}
                </p>
                <span
                  className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    cat.isVisible ? 'bg-green-50 text-primary-dark' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {cat.isVisible ? 'Visible' : 'Hidden'}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 mt-3 border-t border-gray-100">
              <button
                onClick={() => openModal(cat)}
                className="px-3 py-1.5 rounded-xl bg-surface text-xs font-bold hover:bg-primary-light inline-flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" /> Edit
              </button>
              <button
                onClick={() => handleDelete(cat._id)}
                className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 inline-flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full max-h-[90dvh] overflow-y-auto p-5 sm:p-6 shadow-2xl safe-pb-lg">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <h3 className="text-lg font-extrabold text-ink">
                {editingId ? 'Edit Category' : 'New Category'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg bg-surface">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-600 block mb-1">Name</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="font-bold text-gray-600 block mb-1">Description</label>
                <textarea
                  rows="2"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="font-bold text-gray-600 block mb-1">Image URL</label>
                <input
                  value={form.image}
                  onChange={(e) => setForm({ ...form, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>
              <div>
                <label className="font-bold text-gray-600 block mb-1">Or Upload Image</label>
                <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files[0])} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-gray-600 block mb-1">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <label className="flex items-center gap-2 pt-5 font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isVisible}
                    onChange={(e) => setForm({ ...form, isVisible: e.target.checked })}
                    className="accent-primary"
                  />
                  Visible on Store
                </label>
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCategoriesPage;
