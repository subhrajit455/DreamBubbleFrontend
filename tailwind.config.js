/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        navy: {
          900: 'var(--navy-900)',
          700: 'var(--navy-700)',
          500: 'var(--navy-500)',
          300: '#8FA6D1',
          100: '#DCE4F3',
        },
        beige: {
          50: 'var(--beige-50)',
          100: 'var(--beige-100)',
          300: 'var(--beige-300)',
        },
        gold: {
          300: 'var(--gold-300)',
          500: 'var(--gold-500)',
          700: 'var(--gold-700)',
        },
        cream: 'var(--beige-50)',
        ink: 'var(--navy-900)',
        accent: 'var(--gold-500)',
        success: 'var(--success)',
        danger: 'var(--danger)',
        bubble: {
          50: 'var(--navy-100)',
          100: 'var(--navy-100)',
          200: 'var(--navy-300)',
          300: 'var(--navy-300)',
          400: 'var(--navy-500)',
          500: 'var(--navy-500)',
          600: 'var(--navy-700)',
          700: 'var(--navy-900)',
          800: 'var(--navy-900)',
          900: 'var(--navy-900)',
          950: '#0A1530',
        },
        glass: {
          DEFAULT: 'rgba(255,255,255,0.12)',
          light: 'rgba(255,255,255,0.08)',
          dark: 'rgba(0,0,0,0.4)',
        },
      },
      fontFamily: {
        heading: ['Quicksand', 'Nunito', 'sans-serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 4px 20px rgba(20, 41, 90, 0.25)',
        'card': '0 4px 20px rgba(20, 41, 90, 0.25)',
        'soft': '0 4px 20px rgba(20, 41, 90, 0.15)',
        'bubble': '0 4px 20px rgba(20, 41, 90, 0.25)',
      },
      borderRadius: {
        'card': '12px',
      },
    },
  },
  plugins: [],
};