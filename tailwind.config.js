/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        strawberry: '#FFB5C5',
        berry: '#F2557E',
        vanilla: '#FFEDCC',
        pistachio: '#B8E08E',
        lavender: '#D6C2FF',
        mango: '#FFCA5C',
        cocoa: '#3B231E',
        milk: '#FFFBF7',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
