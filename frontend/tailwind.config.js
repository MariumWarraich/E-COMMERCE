/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#FAFAF8',
        surface: '#FFFFFF',
        ink: '#14171A',
        mute: '#6B7280',
        line: '#E7E5DE',
        pine: {
          DEFAULT: '#1F6F54',
          dark: '#154D3A',
          light: '#E7F2ED',
        },
        coral: {
          DEFAULT: '#FF6B4A',
          dark: '#E4522F',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(20,23,26,0.04), 0 8px 24px -12px rgba(20,23,26,0.12)',
        pop: '0 20px 40px -18px rgba(20,23,26,0.28)',
      },
      perspective: {
        '1200': '1200px',
      },
    },
  },
  plugins: [],
}
