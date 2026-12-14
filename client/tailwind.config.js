/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        suite: {
          bg: '#08080A',
          surface: '#101013',
          raised: '#16161A',
          hairline: 'rgba(255, 255, 255, 0.08)',
          text: '#ECE8E1',
          muted: '#8C8780',
          accent: '#C9954A',
          paradeRed: '#C84B4B',
          paradeGreen: '#4EA86A',
          paradeBlue: '#4A7BC8'
        }
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Inter Tight"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      transitionTimingFunction: {
        suite: 'cubic-bezier(0.22, 1, 0.36, 1)'
      },
      transitionDuration: {
        'suite-fast': '600ms',
        'suite-base': '800ms',
        'suite-slow': '1200ms'
      },
      aspectRatio: {
        scope: '2.39 / 1'
      },
      letterSpacing: {
        micro: '0.2em'
      }
    }
  },
  plugins: []
};
