/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', '"Space Grotesk"', 'system-ui', 'sans-serif'],
        grotesk: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
      },
      colors: {
        abyss: {
          950: '#040814',
          900: '#070d1f',
          850: '#0b142b',
          800: '#0f1b38',
          700: '#17274d',
        },
        navy: {
          950: '#040814',
          900: '#081126',
          800: '#0f1f3d',
          700: '#18345a',
        },
        electric: {
          600: '#2563eb',
          500: '#3b82f6',
          400: '#60a5fa',
          100: '#dbeafe',
        },
        cyber: {
          cyan: '#06b6d4',
          glow: '#22d3ee',
          purple: '#8b5cf6',
        },
      },
      boxShadow: {
        card: '0 16px 40px -12px rgba(2, 6, 23, 0.7)',
        glow: '0 0 32px -4px rgba(34, 211, 238, 0.25)',
        'glow-blue': '0 0 36px -6px rgba(59, 130, 246, 0.45)',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s infinite',
        'float-slow': 'floatSlow 5s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
