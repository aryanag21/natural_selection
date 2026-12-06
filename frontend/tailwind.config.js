/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-main': '#090D13',
        'panel-primary': '#101722',
        'panel-secondary': '#151E2A',
        'panel-elevated': '#192432',
        'border-subtle': '#263342',
        'text-primary': '#E8EDF4',
        'text-secondary': '#8B9AAA',
        'text-muted': '#5A6978',
        'accent-primary': '#35C8C0',
        'accent-secondary': '#8B7CFF',
        'sci-warning': '#E8B94D',
        'sci-danger': '#EF6262',
        'sci-success': '#55C995',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
