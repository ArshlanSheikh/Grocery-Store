import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../api/axios';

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
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-3xl border border-gray-100 shadow-elevated p-8">
        <h1 className="text-2xl font-extrabold text-ink mb-1">Forgot Password</h1>
        <p className="text-xs sm:text-sm text-gray-500 mb-6">
          Enter your registered email address to generate a password reset link.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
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
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary-dark transition"
          >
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
