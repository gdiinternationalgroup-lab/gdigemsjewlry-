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
          DEFAULT: "rgb(var(--gdi-sapphire-bright-rgb) / <alpha-value>)",
          deep: "rgb(var(--gdi-sapphire-deep-rgb) / <alpha-value>)",
          mid: "rgb(var(--gdi-sapphire-rgb) / <alpha-value>)",
          ice: "rgb(var(--gdi-blue-ice-rgb) / <alpha-value>)",
          crystal: "var(--gdi-blue-ash-100)",
        },
        ruby: {
          DEFAULT: "rgb(var(--gdi-ruby-rgb) / <alpha-value>)",
          deep: "rgb(var(--gdi-ruby-deep-rgb) / <alpha-value>)",
          bright: "rgb(var(--gdi-ruby-highlight-rgb) / <alpha-value>)",
        },
        cherry: {
          DEFAULT: "rgb(var(--gdi-ruby-rgb) / <alpha-value>)",
          deep: "rgb(var(--gdi-ruby-deep-rgb) / <alpha-value>)",
          glow: "rgb(var(--gdi-ruby-highlight-rgb) / <alpha-value>)",
        },
        blueash: {
          DEFAULT: "var(--gdi-blue-ash-100)",
          mid: "var(--gdi-blue-ash-200)",
          deep: "var(--gdi-blue-ash-300)",
        },
        pearl: {
          DEFAULT: "var(--gdi-pearl)",
          soft: "var(--gdi-pearl-soft)",
        },
        midnight: {
          DEFAULT: "var(--gdi-midnight)",
          soft: "var(--gdi-midnight-soft)",
        },
        silver: "var(--gdi-silver-mid)",
        steel: "var(--gdi-ice-blue-shadow)",
        ash: {
          light: "var(--gdi-blue-ash-50)",
          DEFAULT: "var(--gdi-blue-ash-100)",
          mid: "var(--gdi-blue-ash-200)",
          deep: "var(--gdi-blue-ash-300)",
          dark: "var(--gdi-sapphire-mid)",
          charcoal: "var(--gdi-graphite-shadow)",
        },
        navy: "var(--gdi-sapphire-mid)",
        royalNavy: "var(--gdi-sapphire-deep)",
        nearblack: "var(--gdi-graphite-mid)",
        // Legacy utility alias retained for compatibility; it resolves to graphite.
        champagne: {
          DEFAULT: "var(--gdi-sapphire-mid)",
          light: "var(--gdi-blue-ash-200)",
          deep: "var(--gdi-sapphire-deep)",
        },
      },
      fontFamily: {
        cinzel: ["Manrope Variable", "Manrope", "system-ui", "sans-serif"],
        editorial: ["Manrope Variable", "Manrope", "system-ui", "sans-serif"],
        display: ["Manrope Variable", "Manrope", "system-ui", "sans-serif"],
        body: ["Manrope Variable", "Manrope", "system-ui", "sans-serif"],
      },
      boxShadow: {
        "gem-blue": "0 12px 22px -13px rgba(23, 23, 23, .55), 0 3px 6px rgba(32,33,34,.14), inset 0 1px 0 rgba(255,255,255,.5)",
        "gem-red": "0 12px 22px -13px rgba(86,0,0,.5), 0 3px 6px rgba(32,33,34,.14), inset 0 1px 0 rgba(255,255,255,.5)",
        card: "0 14px 32px -12px rgba(23, 23, 23, .16), 0 3px 10px rgba(32,33,34,.045), inset 0 1px 0 rgba(255,255,255,.96)",
        "card-hover": "0 22px 42px -16px rgba(23, 23, 23, .22), 0 6px 16px rgba(78, 78, 78, .12), inset 0 1px 0 rgba(255,255,255,1)",
      },
      backgroundImage: {
        "gem-blue": "var(--gdi-sapphire-glass-surface)",
        "gem-red": "var(--gdi-ruby-glass-surface)",
        hero: "linear-gradient(135deg, var(--gdi-blue-ash-50) 0%, var(--gdi-pearl) 50%, var(--gdi-blue-ash-100) 100%)",
        "gem-text": "linear-gradient(135deg, var(--gdi-sapphire-bright), var(--gdi-sapphire-deep))",
      },
    },
  },
  plugins: [],
};

export default config;
