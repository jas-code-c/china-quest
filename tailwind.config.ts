import type { Config } from 'tailwindcss';

export default {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        glaze: '#2B5B84',
        'glaze-dark': '#234B6E',
        gold: '#D4A843',
        ink: '#1f2d3d'
      }
    }
  },
  plugins: []
} satisfies Config;
