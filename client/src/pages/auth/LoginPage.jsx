import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, LogIn, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { loginUser } from '../../store/authSlice';
import { syncCartOnLogin } from '../../store/cartSlice';
import { fetchWishlist } from '../../store/wishlistSlice';

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, actionLoading } = useSelector((s) => s.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const from = location.state?.from || '/';

  useEffect(() => {
    document.title = 'Customer Sign In | Low Price Store';
    if (user) navigate(from, { replace: true });
  }, [user, navigate, from]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { user: loggedUser } = await dispatch(
        loginUser({ email, password, portal: 'customer' })
      ).unwrap();
      await Promise.all([dispatch(syncCartOnLogin()), dispatch(fetchWishlist())]);
      toast.success(`Welcome back, ${loggedUser.name.split(' ')[0]}!`);
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-elevated p-7 sm:p-9">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary text-white font-black text-lg flex items-center justify-center mx-auto mb-3">
            LP
          </div>
          <h1 className="text-2xl font-extrabold text-ink">Customer Sign In</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Sign in to your Low Price Store customer account for this tab
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-600 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-gray-600">Password</label>
              <Link to="/forgot-password" className="text-xs font-bold text-primary hover:underline">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={actionLoading}
            className="w-full py-3 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-sm transition flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            {actionLoading ? 'Signing in...' : 'Sign In as Customer'}
          </button>
        </form>

        {/* Demo Customer Quick Fill */}
        <div className="mt-5 p-3.5 rounded-2xl bg-surface border border-gray-100 space-y-2">
          <p className="text-[11px] font-bold text-gray-400 uppercase text-center">
            Demo Customer Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('rahul@example.com');
                setPassword('Password123!');
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-ink hover:border-primary"
            >
              Rahul (Customer)
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('ananya@example.com');
                setPassword('Password123!');
              }}
              className="px-3 py-1.5 rounded-xl bg-white border border-gray-200 text-xs font-bold text-ink hover:border-primary"
            >
              Ananya (Customer)
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-gray-500 mt-5">
          New to Low Price Store?{' '}
          <Link to="/register" className="font-bold text-primary hover:underline">
            Create an Account
          </Link>
        </p>

        <div className="mt-4 pt-4 border-t border-gray-100 text-center">
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-dark hover:underline"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Store Staff? Open Admin Portal Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
