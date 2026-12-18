import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        sapphire: {
          DEFAULT: "#1A6FD4",
          deep: "#0D3E8A",
          ice: "#5BB8FF",
          crystal: "#E8F4FF",
        },
        cherry: {
          DEFAULT: "#C8102E",
          deep: "#8B0000",
          glow: "#FF2A4A",
        },
        silver: "#A8B2C1",
        steel: "#5B6472",
        ash: {
          light: "#F3F4F7",
          DEFAULT: "#E5E8EE",
          mid: "#D2D7E0",
          dark: "#252A34",
          charcoal: "#1C2028",
        },
        navy: "#232832",
        royalNavy: "#0A1428",
        nearblack: "#161922",
        champagne: {
          DEFAULT: "#C8A866",
          light: "#E7D5A7",
          deep: "#8A6B31",
        },
      },
      fontFamily: {
        cinzel: ['"Cinzel"', "Georgia", "serif"],
        editorial: ["Iowan Old Style", "Baskerville", "Palatino Linotype", "Georgia", "serif"],
        display: [
          '"Plus Jakarta Sans Variable"',
          '"Plus Jakarta Sans"',
          '"Inter Variable"',
          "system-ui",
          "sans-serif",
        ],
        body: [
          '"Inter Variable"',
          '"Inter"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
      },
      boxShadow: {
        "gem-blue":
          "0 0 20px rgba(26,111,212,0.5), 0 0 48px rgba(91,184,255,0.2)",
        "gem-red":
          "0 0 20px rgba(200,16,46,0.5), 0 0 48px rgba(255,42,74,0.2)",
        card: "0 4px 24px rgba(13,62,138,0.08)",
        "card-hover":
          "0 20px 40px rgba(13,62,138,0.14), 0 0 24px rgba(91,184,255,0.12)",
      },
      backgroundImage: {
        "gem-blue":
          "linear-gradient(135deg, #5BB8FF 0%, #1A6FD4 35%, #0D3E8A 70%, #1A6FD4 100%)",
        "gem-red":
          "linear-gradient(135deg, #FF6B7A 0%, #C8102E 35%, #8B0000 70%, #C8102E 100%)",
        hero: "linear-gradient(135deg, #F0F4F8 0%, #FFFFFF 50%, #E8F4FF 100%)",
        "gem-text": "linear-gradient(135deg, #5BB8FF, #1A6FD4)",
      },
    },
  },
  plugins: [],
};

export default config;
