import { useEffect, useState } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  User,
  MapPin,
  Package,
  Heart,
  KeyRound,
  LogOut,
  Plus,
  Trash2,
  Eye,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { setUser, logoutUser } from '../store/authSlice';
import { clearWishlistState } from '../store/wishlistSlice';
import { resetCartState } from '../store/cartSlice';
import ProductCard from '../components/common/ProductCard';
import { formatPrice, formatDate } from '../utils/formatters';

const AccountPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((s) => s.auth);
  const { products: wishlistProducts } = useSelector((s) => s.wishlist);

  const activeTab = searchParams.get('tab') || 'profile';

  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newAddress, setNewAddress] = useState({
    houseNo: '',
    street: '',
    landmark: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    addressType: 'Home',
    isDefault: true,
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    document.title = 'My Account | Low Price Store';
    if (user) {
      setProfileForm({ name: user.name, phone: user.phone || '' });
      api.get('/orders/my-orders').then((res) => setOrders(res.data.data || [])).catch(() => {});
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/users/profile', profileForm);
      dispatch(setUser(data.data.user));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/users/addresses', newAddress);
      dispatch(setUser({ ...user, addresses: data.data.addresses }));
      toast.success('Address saved!');
      setNewAddress({
        houseNo: '',
        street: '',
        landmark: '',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
        addressType: 'Home',
        isDefault: false,
      });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      const { data } = await api.delete(`/users/addresses/${addrId}`);
      dispatch(setUser({ ...user, addresses: data.data.addresses }));
      toast.success('Address deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const { data } = await api.post(`/orders/${orderId}/cancel`, {
        reason: 'Cancelled from customer account',
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? data.data : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(data.data);
      toast.success('Order cancelled and stock restored.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', pwForm);
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleLogout = async () => {
    await dispatch(logoutUser('customer'));
    dispatch(clearWishlistState());
    dispatch(resetCartState());
    toast.success('Logged out');
    navigate('/');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
    { id: 'password', label: 'Password', icon: KeyRound },
  ];

  return (
    <div className="app-container py-5 sm:py-8 space-y-4">
      {/* Mobile User Card + Horizontal Tab Bar */}
      <div className="lg:hidden space-y-3">
        <div className="bg-white rounded-2xl border border-gray-100 p-3.5 shadow-card flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-primary text-white font-extrabold text-base flex items-center justify-center shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-sm text-ink truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[40px] px-3 py-2 rounded-xl bg-red-50 text-red-600 text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-3 xs:-mx-4 px-3 xs:px-4">
          {tabs.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSearchParams({ tab: t.id })}
                className={`shrink-0 min-h-[40px] px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 border transition ${
                  isActive
                    ? 'bg-primary text-white border-primary shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-primary'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white rounded-3xl border border-gray-100 p-5 shadow-card space-y-2">
          <div className="flex items-center gap-3 pb-4 mb-2 border-b border-gray-100">
            <div className="w-12 h-12 rounded-2xl bg-primary text-white font-extrabold text-lg flex items-center justify-center shrink-0">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-sm text-ink truncate">{user?.name}</p>
              <p className="text-xs text-gray-400 truncate">{user?.email}</p>
            </div>
          </div>

          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSearchParams({ tab: t.id })}
                className={`w-full flex items-center gap-3 px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-bold transition ${
                  activeTab === t.id
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-surface'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 min-h-[42px] rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition mt-2"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-8 shadow-card min-w-0">
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="max-w-lg space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-ink">Profile Information</h2>
              <div>
                <label htmlFor="acc-name" className="text-xs font-bold text-gray-600 block mb-1">
                  Full Name
                </label>
                <input
                  id="acc-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label htmlFor="acc-email" className="text-xs font-bold text-gray-600 block mb-1">
                  Email
                </label>
                <input
                  id="acc-email"
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="input-field bg-surface text-gray-500"
                />
              </div>
              <div>
                <label htmlFor="acc-phone" className="text-xs font-bold text-gray-600 block mb-1">
                  Mobile Number
                </label>
                <input
                  id="acc-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="input-field"
                />
              </div>
              <button type="submit" className="btn-primary px-6">
                Save Changes
              </button>
            </form>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-4 sm:space-y-5">
              <h2 className="text-lg sm:text-xl font-extrabold text-ink">My Orders</h2>
              {orders.length === 0 ? (
                <p className="text-sm text-gray-500">You have not placed any orders yet.</p>
              ) : (
                <div className="space-y-3.5 sm:space-y-4">
                  {orders.map((order) => (
                    <div
                      key={order._id}
                      className="rounded-2xl border border-gray-100 p-3.5 sm:p-4 bg-surface/60 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-extrabold text-sm text-primary-dark">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs text-gray-400 ml-2.5">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary-light text-primary-dark">
                            {order.orderStatus}
                          </span>
                          <span className="font-extrabold text-sm text-ink">
                            {formatPrice(order.grandTotal)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs">
                        <span className="text-gray-500">
                          {order.items?.length} items • {order.paymentMethod} ({order.paymentStatus})
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedOrder(selectedOrder?._id === order._id ? null : order)
                            }
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-white border border-gray-200 font-bold text-ink hover:border-primary inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>
                          <Link
                            to={`/track-order?order=${order.orderNumber}`}
                            className="min-h-[38px] px-3 py-1.5 rounded-xl bg-primary text-white font-bold hover:bg-primary-dark inline-flex items-center"
                          >
                            Track
                          </Link>
                          {['Order Placed', 'Confirmed', 'Processing', 'Packed'].includes(
                            order.orderStatus
                          ) && (
                            <button
                              type="button"
                              onClick={() => handleCancelOrder(order._id)}
                              className="min-h-[38px] px-3 py-1.5 rounded-xl bg-red-50 text-red-600 font-bold hover:bg-red-100 inline-flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Cancel
                            </button>
                          )}
                        </div>
                      </div>

                      {selectedOrder?._id === order._id && (
                        <div className="pt-3 border-t border-gray-200 text-xs space-y-2">
                          {order.items.map((item, i) => (
                            <div key={i} className="flex justify-between gap-2">
                              <span className="min-w-0">
                                {item.quantity} × {item.name} ({item.unitLabel})
                              </span>
                              <span className="font-bold shrink-0">
                                {formatPrice(item.lineTotal)}
                              </span>
                            </div>
                          ))}
                          <div className="pt-2 border-t border-gray-200 text-gray-500 break-words">
                            Deliver to: {order.shippingAddress.houseNo},{' '}
                            {order.shippingAddress.street}, {order.shippingAddress.city} -{' '}
                            {order.shippingAddress.pincode}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <h2 className="text-lg sm:text-xl font-extrabold text-ink">
                Saved Delivery Addresses
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                {(user?.addresses || []).map((addr) => (
                  <div
                    key={addr._id}
                    className="p-4 rounded-2xl border border-gray-200 bg-surface relative pr-11"
                  >
                    <span className="px-2.5 py-0.5 rounded-full bg-primary-light text-primary-dark text-[11px] font-bold">
                      {addr.addressType} {addr.isDefault && '• Default'}
                    </span>
                    <p className="text-sm font-bold text-ink mt-2 break-words">
                      {addr.houseNo}, {addr.street}
                    </p>
                    <p className="text-xs text-gray-500">
                      {addr.city}, {addr.state} - {addr.pincode}
                    </p>
                    <button
                      type="button"
                      aria-label="Delete address"
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="absolute top-3 right-3 w-9 h-9 rounded-xl flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddAddress}
                className="bg-surface p-4 sm:p-5 rounded-2xl border border-gray-100 space-y-3"
              >
                <h3 className="text-sm font-extrabold text-ink flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-primary" /> Add New Address
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    placeholder="House / Flat No."
                    value={newAddress.houseNo}
                    onChange={(e) => setNewAddress({ ...newAddress, houseNo: e.target.value })}
                    className="input-field"
                  />
                  <input
                    required
                    placeholder="Street / Locality"
                    value={newAddress.street}
                    onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                    className="input-field"
                  />
                  <input
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="input-field"
                  />
                  <input
                    required
                    inputMode="numeric"
                    placeholder="PIN Code"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                    className="input-field"
                  />
                </div>
                <button type="submit" className="btn-primary text-xs px-5">
                  Save Address
                </button>
              </form>
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-ink">My Wishlist</h2>
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-gray-500">Your wishlist is empty.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
                  {wishlistProducts.map((prod) => (
                    <ProductCard key={prod._id} product={prod} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'password' && (
            <form onSubmit={handleChangePassword} className="max-w-md space-y-4">
              <h2 className="text-lg sm:text-xl font-extrabold text-ink">Change Password</h2>
              <input
                type="password"
                autoComplete="current-password"
                required
                placeholder="Current Password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="input-field"
              />
              <input
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                placeholder="New Password (min 6 chars)"
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="input-field"
              />
              <button type="submit" className="btn-primary px-6">
                Update Password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
