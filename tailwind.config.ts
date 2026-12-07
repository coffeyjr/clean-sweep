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
        ink: '#1f2a33',
        // Warm & local design system (2026 redesign)
        cream: '#f8f4ec',
        paper: '#fffdf8',
        line: '#e4ddd0',
        muted: '#5d6670',
        navy: { DEFAULT: '#163352', dark: '#10273f', soft: '#c9d4df' },
        sage: { DEFAULT: '#6f8f52', dark: '#5b7843', soft: '#e6ecdc' }
      },
      fontFamily: {
        display: ['"Young Serif"', 'Georgia', 'serif'],
        sans: ['"Figtree"', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)'
      }
    }
  },
  plugins: []
} satisfies Config;
