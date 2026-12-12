/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'sans-serif'],
        display: ['"DM Serif Display"', 'Georgia', '"Times New Roman"', 'serif'],
        num: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // LandScope design tokens
        forest: { DEFAULT: '#174C3C', deep: '#103B30', 600: '#1D5A47', 50: '#EEF3EF', 100: '#DCE7DF' },
        canvas: '#F7F7F2',
        ink: '#202923',
        muted: '#707A72',
        sage: { DEFAULT: '#A9BDAE', light: '#E3EBE4' },
        gold: { DEFAULT: '#C49A52', light: '#F6EEDF', dark: '#8F6B2C' },
        line: '#E7E9E4',
        success: { DEFAULT: '#27835B', bg: '#E8F3EC' },
        warning: { DEFAULT: '#D89A36', bg: '#FBF1E1', ink: '#8A5D14' },
        danger: { DEFAULT: '#CE5757', bg: '#FBEAEA', ink: '#A23C3C' },
        info: { DEFAULT: '#4C83B6', bg: '#EBF2F8' },
        // Validated categorical pair for charts (A / B)
        series: { a: '#1E7F5C', b: '#B9822F' },
      },
      borderRadius: { card: '14px' },
      boxShadow: {
        card: '0 1px 2px rgba(32,41,35,0.04)',
        lift: '0 2px 6px rgba(32,41,35,0.05), 0 12px 32px rgba(32,41,35,0.08)',
        pop: '0 8px 30px rgba(16,59,48,0.14)',
      },
      maxWidth: { page: '1240px' },
      keyframes: {
        heart: { '0%': { transform: 'scale(1)' }, '40%': { transform: 'scale(1.28)' }, '100%': { transform: 'scale(1)' } },
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(6px)' }, '100%': { opacity: 1, transform: 'none' } },
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
      },
      animation: {
        heart: 'heart .35s ease-out',
        'fade-up': 'fadeUp .35s ease-out both',
        'fade-in': 'fadeIn .2s ease-out both',
      },
    },
  },
  plugins: [],
};
