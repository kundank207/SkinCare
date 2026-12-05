/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF8F4',
        beige: {
          DEFAULT: '#EFE9DF',
          dark: '#E3D9C8',
          light: '#F5F1EA',
        },
        olive: {
          DEFAULT: '#3E4F3C',
          deep: '#2B3829',
          muted: '#62735E',
          soft: '#EEF2EC',
        },
        gold: {
          DEFAULT: '#C8A96B',
          dark: '#B39252',
          light: '#DFC99B',
        },
        ink: '#1E221D',
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxury: '0 12px 40px -12px rgba(43, 56, 41, 0.08)',
        card: '0 4px 20px -4px rgba(43, 56, 41, 0.05)',
      },
    },
  },
  plugins: [],
};
