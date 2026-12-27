/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        night: '#000000',
        graphite: '#171717',
        surface: '#0d0d0d',
        snow: '#FFFFFF',
        stone: '#F5F5F5',
        pale: '#EFF5F2',
        'pale-ink': '#1F5140',
        'pale-soft': '#57756B',
        'pale-grid': '#244238',
        accent: {
          100: '#ECFDF5',
          200: '#D1FAE5',
          300: '#6EE7B7',
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
          900: '#064E3B',
          950: '#022C22',
        },
        live: '#47D193',
        danger: '#EF4444',
      },
      fontFamily: {
        display: ['"Antonio"', '"Inter"', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        sm: '8px',
        md: '16px',
        lg: '24px',
      },
      boxShadow: {
        card: '0 18px 40px -16px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        emeraldGlow: '0 0 50px rgba(16, 185, 129, 0.15)',
        emeraldHalo: '0 0 80px rgba(16, 185, 129, 0.18)',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
