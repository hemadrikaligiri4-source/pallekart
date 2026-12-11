/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        leaf: {
          50: '#f2f8ef',
          100: '#e0efd8',
          200: '#c2dfb2',
          300: '#9bc985',
          400: '#74b05c',
          500: '#55953d',
          600: '#41772e',
          700: '#345d27',
          800: '#2c4b23',
          900: '#253f1f',
        },
        soil: '#8a5a2b',
        cream: '#faf8f1',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Telugu', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
