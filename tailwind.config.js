/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Noto Sans Myanmar', 'system-ui', 'sans-serif'],
        myanmar: ['"Noto Sans Myanmar"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        night: {
          950: '#0c1220',
          900: '#111a2e',
          800: '#1a2740',
          700: '#243554',
          600: '#33486f',
        },
        gold: {
          300: '#ffe08a',
          400: '#ffc94d',
          500: '#f5b301',
          600: '#d99a00',
        },
      },
    },
  },
  plugins: [],
};
