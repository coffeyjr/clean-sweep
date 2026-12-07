import type { Config } from 'tailwindcss';

// Design tokens. Keep these in sync with the CSS variables in src/styles.css (:root).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary navy. 700 is the core brand color (#013662).
        brand: {
          50: '#f3f6f9',
          100: '#e3ebf2',
          200: '#c2d3e2',
          300: '#9bb6cd',
          400: '#6b93b4',
          500: '#52809f',
          600: '#3b6c95',
          700: '#013662',
          800: '#022645',
          900: '#021a2e'
        },
        // Secondary green. 500 is the core accent color (#86aa60).
        accent: {
          50: '#f5f8f0',
          100: '#e9f0dd',
          200: '#d3e1bc',
          300: '#b6cc93',
          400: '#9dbb77',
          500: '#86aa60',
          600: '#6f8f4d',
          deep: '#5f7f42',
          700: '#58723d',
          800: '#425630',
          900: '#2e3c22'
        },
        ink: '#0b1f17',
        'ink-blue': '#163046',
        cream: '#f3f4ec'
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'sans-serif']
      },
      boxShadow: {
        soft: '0 10px 30px rgba(15, 23, 42, 0.08)',
        'elev-sm': 'var(--shadow-sm)',
        'elev-md': 'var(--shadow-md)',
        'elev-lg': 'var(--shadow-lg)'
      },
      borderRadius: {
        'token-sm': 'var(--radius-sm)',
        'token-md': 'var(--radius-md)',
        'token-lg': 'var(--radius-lg)',
        'token-xl': 'var(--radius-xl)'
      },
      transitionDuration: {
        DEFAULT: '200ms'
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }
    }
  },
  plugins: []
} satisfies Config;
