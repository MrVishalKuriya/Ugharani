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
        google: {
          blue: '#1A73E8',
          blueDark: '#8AB4F8',
          blueContainer: '#E8F0FE',
          green: '#1E8E3E',
          greenDark: '#81C995',
          greenContainer: '#E6F4EA',
          red: '#D93025',
          redDark: '#F28B82',
          redContainer: '#FCE8E6',
          yellow: '#F9AB00',
          yellowDark: '#FDD663',
          yellowContainer: '#FEF7E0',
          outline: '#DADCE0',
          outlineDark: '#444746',
        }
      }
    },
  },
  plugins: [],
}
