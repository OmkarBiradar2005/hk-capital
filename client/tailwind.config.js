/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // HK Capital Brand Colors — Black & Gold Theme
        brand: {
          black: '#0A0A0A',
          gold: '#C9A84C',
          'gold-light': '#E2C97A',
          'gold-dark': '#A8863A',
          white: '#F5F5F5',
          cream: '#FAF7F2',
          gray: {
            50: '#FAFAFA',
            100: '#F4F4F4',
            200: '#E8E8E8',
            300: '#D1D1D1',
            400: '#A8A8A8',
            500: '#737373',
            600: '#525252',
            700: '#3D3D3D',
            800: '#262626',
            900: '#141414',
          },
        },
        // Status colors
        success: '#22C55E',
        error: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6',
      },
      fontFamily: {
        // Premium fashion typography
        heading: ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        '2xs': ['0.625rem', { lineHeight: '1rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #C9A84C 0%, #E2C97A 50%, #A8863A 100%)',
        'dark-gradient': 'linear-gradient(180deg, #0A0A0A 0%, #1a1a1a 100%)',
      },
      boxShadow: {
        'gold': '0 0 0 1px #C9A84C',
        'gold-lg': '0 4px 24px rgba(201, 168, 76, 0.25)',
        'premium': '0 8px 40px rgba(0, 0, 0, 0.15)',
      },
      transitionDuration: {
        '400': '400ms',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        'slide-out': {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(100%)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out',
        'slide-in': 'slide-in 0.3s ease-out',
        'slide-out': 'slide-out 0.3s ease-in',
        'shimmer': 'shimmer 1.5s infinite linear',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/aspect-ratio'),
  ],
}
