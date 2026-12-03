/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        linen: {
          50: '#fbf9f6',
          100: '#f4efe6',
          200: '#e9e1d3',
          300: '#d9cdb8',
        },
        clay: {
          50: '#f3d5c8',
          100: '#eac3b1',
          500: '#b05c3b',
          600: '#974c2f',
          700: '#7c3d26',
        },
        ink: {
          900: '#1c1917',
          700: '#44403c',
          500: '#78716c',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'badge-pop': {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.35)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
        'badge-pop': 'badge-pop 0.45s ease-out',
      },
    },
  },
  plugins: [],
};
