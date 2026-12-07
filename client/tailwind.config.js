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
          DEFAULT: '#F97316',
        },
        ink: '#1F2937',
        surface: '#F8FAFC',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(15, 23, 42, 0.05)',
        elevated: '0 10px 28px rgba(22, 101, 52, 0.09)',
        sheet: '0 -8px 32px rgba(15, 23, 42, 0.14)',
      },
    },
  },
  plugins: [],
};
