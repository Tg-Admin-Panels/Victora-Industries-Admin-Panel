/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Montserrat', 'sans-serif'] },
      colors: {
        // Same palette as the Victora Industries website
        navy: { DEFAULT: '#0d1d3a', 700: '#13284d', 800: '#0f2244', 900: '#081428' },
        heading: '#13285a',
        ink: '#14213d',
        brand: { DEFAULT: '#e31b23', dark: '#c3141b', soft: '#fdecec' },
        page: '#f4f6fa',
      },
      boxShadow: {
        card: '0 1px 2px rgba(19,40,90,.04), 0 8px 24px -12px rgba(19,40,90,.12)',
      },
    },
  },
  plugins: [],
};
