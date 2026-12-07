/**
 * Tailwind tokens mirror src/theme/colors.ts so className utilities and
 * StyleSheet styles stay visually identical.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ['./App.tsx', './src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#673AB7', dark: '#4A2491', light: '#9575CD' },
        secondary: { DEFAULT: '#EC4899', light: '#F9A8D4' },
        lavender: '#F5F0FF',
        emergency: '#E53935',
        success: '#2E7D32',
        ink: { DEFAULT: '#1C1530', muted: '#6B6280' },
      },
      borderRadius: { card: '20px' },
    },
  },
  plugins: [],
};
