import toast from 'react-hot-toast';

export const TOASTER_CONFIG = {
  position: 'top-center',
  toastOptions: {
    duration: 2800,
    style: {
      borderRadius: '12px',
      background: '#111827',
      color: '#FFFFFF',
      fontSize: '13px',
      fontWeight: 600,
      padding: '10px 14px',
      boxShadow: '0 8px 24px rgba(15, 23, 42, 0.16)',
    },
    success: {
      iconTheme: {
        primary: '#16A34A',
        secondary: '#FFFFFF',
      },
    },
    error: {
      iconTheme: {
        primary: '#DC2626',
        secondary: '#FFFFFF',
      },
    },
  },
};

export const notify = {
  success: (msg) => toast.success(msg),
  error: (msg) => toast.error(msg || 'Something went wrong'),
};

export default notify;
