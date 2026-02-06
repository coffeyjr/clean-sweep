import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f3f6f9',
          100: '#e3ebf2',
          200: '#c2d3e2',
          300: '#9bb6cd',
          400: '#6b93b4',
          500: '#86AA60',
          600: '#3b6c95',
          700: '#013662',
          800: '#022645',
          900: '#021a2e'
        },
        ink: '#0b1f17'
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif']
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)'
      }
    }
  },
  plugins: []
} satisfies Config;
