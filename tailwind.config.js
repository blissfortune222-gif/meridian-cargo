/** @type {import('tailwind').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f2f5fa',
          100: '#e3eaf4',
          200: '#c6d2e6',
          300: '#95abc9',
          400: '#617ea8',
          500: '#3f618e',
          600: '#2f4d74',
          700: '#273e5e',
          800: '#16263c',
          900: '#0c1b2a',
          950: '#071018',
        },
        charcoal: {
          50: '#f6f6f7',
          100: '#e8e8ea',
          200: '#c8c9ce',
          300: '#a2a5ac',
          400: '#74787f',
          500: '#54565e',
          600: '#3c3e46',
          700: '#2c2d33',
          800: '#1b1c20',
          900: '#101114',
          950: '#08090a',
        },
        gold: {
          50: '#fdfaf2',
          100: '#f9f2dd',
          200: '#f2e2b6',
          300: '#e9cd84',
          400: '#e0b95c',
          500: '#d4a341',
          600: '#b98232',
          700: '#93612a',
          800: '#7a4f2a',
          900: '#674226',
          950: '#3b2112',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 2px 16px -2px rgba(12, 27, 42, 0.08)',
        card: '0 4px 24px -6px rgba(12, 27, 42, 0.12)',
        elevated: '0 12px 40px -8px rgba(12, 27, 42, 0.18)',
      },
    },
  },
  plugins: [],
};
