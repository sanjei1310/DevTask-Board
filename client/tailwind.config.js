/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sidebar: '#1e1e2e',
        accent: '#6366f1',
      },
    },
  },
  plugins: [],
};
