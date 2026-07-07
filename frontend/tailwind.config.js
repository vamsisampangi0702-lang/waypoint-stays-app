/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#1B2B3A',
        paper: '#F7EFE0',
        paperDim: '#EFE4CE',
        brass: '#C08A2E',
        brassDark: '#9A6E22',
        forest: '#2F5233',
        slate: '#5B6B73',
        rust: '#A6572E',
      },
      fontFamily: {
        display: ['Fraunces', 'serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
