/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['IBM Plex Sans Variable', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Manrope Variable', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono Variable', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        // Neutrals: cream (light) to deep navy (dark)
        ink: {
          50:  '#fbf7ee',
          100: '#f5efe1',
          200: '#ebe3d0',
          300: '#dcd2bb',
          400: '#a8a493',
          500: '#6b7284',
          600: '#4d566c',
          700: '#363f57',
          800: '#252d44',
          900: '#18203a',
          950: '#0f1630',
        },
        // Accent: dark blue
        primary: {
          50:  '#eef2fa',
          100: '#d8e1f3',
          200: '#b2c3e6',
          300: '#7f9bd2',
          400: '#4c70b8',
          500: '#1f3f8a',
          600: '#1a3576',
          700: '#162c62',
          800: '#12234f',
          900: '#0e1b3d',
          950: '#081129',
        },
      },
      animation: {
        'fade-in':  'fadeIn 0.5s ease-in',
        'slide-up': 'slideUp 0.4s ease-out',
        'dot-pulse': 'dotPulse 1.2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%':   { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        dotPulse: {
          '0%, 80%, 100%': { transform: 'translateY(0) scale(0.8)',    opacity: '0.35' },
          '40%':           { transform: 'translateY(-6px) scale(1)',  opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
