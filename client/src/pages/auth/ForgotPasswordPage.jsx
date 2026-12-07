import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import BrandLogo from '../../components/common/BrandLogo';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetToken, setResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.data?.resetToken) {
        setResetToken(data.data.resetToken);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-3 xs:px-4 py-6 sm:py-10">
      <div className="w-full max-w-md bg-white rounded-2xl border border-gray-200/80 shadow-card p-5 sm:p-8">
        <div className="mb-4">
          <BrandLogo size="sm" />
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-ink mb-1">Forgot Password</h1>
        <p className="text-xs sm:text-sm text-gray-500 mb-6">
          Enter your registered email address to generate a password reset link.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              inputMode="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field pl-10"
            />
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Sending...' : 'Request Reset Link'}
          </button>
        </form>

        {resetToken && (
          <div className="mt-5 p-4 rounded-2xl bg-primary-light border border-primary/20 text-xs space-y-2">
            <p className="font-bold text-primary-dark">Development Reset Token Ready:</p>
            <button
              onClick={() => navigate(`/reset-password/${resetToken}`)}
              className="inline-flex items-center gap-1.5 font-extrabold text-primary hover:underline"
            >
              Proceed to Reset Password <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <p className="text-center text-xs text-gray-500 mt-6">
          Remembered your password?{' '}
          <Link to="/login" className="font-bold text-primary hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
