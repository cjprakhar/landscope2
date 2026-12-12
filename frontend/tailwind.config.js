/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        navy: {
          50: '#f0f4fa',
          100: '#dde6f3',
          200: '#bccde6',
          300: '#8faacf',
          400: '#5e7fb2',
          500: '#3d5f96',
          600: '#2d4a7a',
          700: '#233a61',
          800: '#172a4a',
          900: '#0b1f3a',
          950: '#06132a',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(11,31,58,0.04), 0 4px 16px rgba(11,31,58,0.06)',
        lift: '0 2px 4px rgba(11,31,58,0.06), 0 12px 32px rgba(11,31,58,0.10)',
      },
    },
  },
  plugins: [],
};
