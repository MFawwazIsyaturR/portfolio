/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#05070C',
        panel: '#0B0F19',
        ink: '#F8FAFC',
        muted: '#94A3B8',
        celestial: '#38BDF8',
        indigo: '#818CF8',
      },
      fontFamily: {
        sans: ['Geist', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      letterSpacing: {
        label: '0.24em',
      },
      keyframes: {
        statusPulse: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.45', transform: 'scale(0.82)' },
        },
        haloPulse: {
          '0%, 100%': { opacity: '0.35' },
          '50%': { opacity: '0.7' },
        },
        scrollHint: {
          '0%': { transform: 'translateY(0)', opacity: '0.2' },
          '50%': { transform: 'translateY(6px)', opacity: '1' },
          '100%': { transform: 'translateY(0)', opacity: '0.2' },
        },
        riseIn: {
          from: { opacity: '0', transform: 'translateY(18px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        statusPulse: 'statusPulse 2.4s ease-in-out infinite',
        haloPulse: 'haloPulse 5s ease-in-out infinite',
        scrollHint: 'scrollHint 2s ease-in-out infinite',
        riseIn: 'riseIn 0.8s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
      boxShadow: {
        glass: 'inset 0 1px 0 rgba(255,255,255,0.06), 0 24px 60px -32px rgba(2, 6, 23, 0.9)',
        glow: '0 0 42px -12px rgba(56, 189, 248, 0.55)',
      },
      maxWidth: {
        content: '76rem',
      },
    },
  },
  plugins: [],
};
