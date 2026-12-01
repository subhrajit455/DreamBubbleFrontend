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
        // Warm smoky espresso / charcoal surfaces
        dark: {
          950: '#0E0C0A',
          900: '#14110F',
          800: '#1B1714',
          700: '#221D19',
          600: '#29231E',
          500: '#322B25',
          400: '#3C332C',
          300: '#493E36',
          200: '#5E5046',
          100: '#7D6C60',
        },
        // Vibrant Flame Orange + Warm Golden Amber palette
        accent: {
          DEFAULT: '#FF7A1A',
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FF9442',
          500: '#FF7A1A',
          600: '#EA5B12',
          700: '#C2440C',
          800: '#9A3412',
          900: '#7C2D12',
          amber: '#F39A3E',
        },
        // Warm readable text shades
        txt: {
          primary: '#F7F3EF',
          secondary: '#C2B8AE',
          muted: '#8E8379',
        },
        // Compatibility aliases
        cream: '#14110F',
        ink: '#F7F3EF',
        navy: {
          900: '#14110F',
          700: '#221D19',
          500: '#322B25',
          300: '#C2B8AE',
          100: '#29231E',
        },
        beige: {
          50: '#221D19',
          100: '#29231E',
          300: '#493E36',
        },
        gold: {
          300: '#FF9442',
          500: '#FF7A1A',
          700: '#EA5B12',
        },
        success: '#22C55E',
        danger: '#EF4444',
        warning: '#F59E0B',
      },
      fontFamily: {
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 4px 18px rgba(0, 0, 0, 0.35)',
        'card': '0 14px 36px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.08)',
        'soft': '0 8px 24px rgba(0, 0, 0, 0.3)',
        'glow-orange': '0 8px 24px rgba(242, 106, 24, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
        'glow-tile': '0 10px 26px rgba(235, 112, 28, 0.28), inset 0 1px 0 rgba(255, 200, 150, 0.25)',
      },
      borderRadius: {
        'card': '22px',
      },
    },
  },
  plugins: [],
};
