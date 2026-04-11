/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#667eea',
          dark: '#764ba2',
        },
        dark: {
          100: '#303030',
          200: '#2a2a2a',
          300: '#252525',
          400: '#1e1e1e',
          500: '#1a1a1a',
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-dark': 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      },
      keyframes: {
        spin: {
          'to': { transform: 'rotate(360deg)' },
        },
        slideIn: {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
        bounce1: {
          '0%, 80%, 100%': { transform: 'scale(0)' },
          '40%': { transform: 'scale(1)' },
        },
        bounce2: {
          '0%, 80%, 100%': { transform: 'scale(0)' },
          '40%': { transform: 'scale(1)' },
        },
        bounce3: {
          '0%, 80%, 100%': { transform: 'scale(0)' },
          '40%': { transform: 'scale(1)' },
        },
      },
      animation: {
        spin: 'spin 1s linear infinite',
        slideIn: 'slideIn 0.3s ease forwards',
        fadeIn: 'fadeIn 0.3s ease forwards',
        'bounce-dot-1': 'bounce1 1.4s ease-in-out infinite',
        'bounce-dot-2': 'bounce2 1.4s ease-in-out 0.16s infinite',
        'bounce-dot-3': 'bounce3 1.4s ease-in-out 0.32s infinite',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
