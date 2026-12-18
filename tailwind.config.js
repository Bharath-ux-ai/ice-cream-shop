/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        strawberry: '#F8C9D0',
        vanilla: '#FFF3DF',
        pistachio: '#C9D9B5',
        lavender: '#DCD2F3',
        cocoa: '#49342F',
        milk: '#FFFAF5',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
