import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, ShieldCheck, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import { loginUser } from '../../store/authSlice';

const AdminLoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { adminUser, actionLoading } = useSelector((s) => s.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const from = location.state?.from || '/admin';

  useEffect(() => {
    document.title = 'Admin Portal Sign In | Low Price Store';
    if (adminUser && adminUser.role === 'admin') {
      navigate(from, { replace: true });
    }
  }, [adminUser, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { user } = await dispatch(
        loginUser({ email, password, portal: 'admin' })
      ).unwrap();
      toast.success(`Admin session started for ${user.name}`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center px-3 xs:px-4 py-6 sm:py-10">
      <div className="w-full max-w-md bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-elevated p-5 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary-dark text-white flex items-center justify-center mx-auto mb-3 shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-ink">Admin Portal Login</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Isolated store administrator session for Low Price Store
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="text-xs font-bold text-gray-600 block mb-1">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lowpricestore.in"
                className="input-field pl-10"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="text-xs font-bold text-gray-600 block mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field pl-10"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="btn-primary w-full bg-primary-dark hover:bg-primary"
          >
            <ShieldCheck className="w-4 h-4" />
            {actionLoading ? 'Verifying...' : 'Sign In to Admin Dashboard'}
          </button>
        </form>

        <div className="mt-5 p-3.5 rounded-2xl bg-primary-light/60 border border-primary/15 text-center">
          <p className="text-[11px] font-bold text-gray-500 uppercase mb-2">Demo Admin Credentials</p>
          <button
            type="button"
            onClick={() => {
              setEmail('admin@lowpricestore.in');
              setPassword('Password123!');
            }}
            className="px-4 py-1.5 rounded-xl bg-white border border-primary/20 text-xs font-bold text-primary-dark hover:bg-primary hover:text-white transition"
          >
            Fill Admin Credentials
          </button>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-primary"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Customer Storefront
          </Link>
        </div>
      </div>
    </div>
  );
};

export default AdminLoginPage;
