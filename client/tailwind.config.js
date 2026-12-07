import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    screens: {
      xs: '360px',
      ...defaultTheme.screens,
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#16A34A',
          dark: '#166534',
          light: '#F0FDF4',
        },
        accent: {
          DEFAULT: '#C2410C',
          warm: '#EA580C',
          soft: '#FFF7ED',
        },
        ink: {
          DEFAULT: '#111827',
          secondary: '#475569',
          muted: '#64748B',
        },
        surface: {
          DEFAULT: '#F8FAFC',
          subtle: '#F1F5F9',
        },
        line: '#E2E8F0',
        danger: '#DC2626',
        warning: '#B45309',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        sm: '8px',
        md: '12px',
        lg: '16px',
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.06)',
        elevated: '0 6px 20px rgba(15, 23, 42, 0.09)',
        overlay: '0 10px 28px rgba(15, 23, 42, 0.12)',
        sheet: '0 -4px 18px rgba(15, 23, 42, 0.08)',
      },
    },
  },
  plugins: [],
};
