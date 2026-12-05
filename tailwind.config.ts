import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        sapphire: { DEFAULT: '#1A6FD4', deep: '#0D3E8A', ice: '#5BB8FF' },
        cherry: { DEFAULT: '#C8102E', deep: '#8B0000' },
        navy: '#0A1428',
        ash: { light: '#F0F4F8', mid: '#D0D8E4' },
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
