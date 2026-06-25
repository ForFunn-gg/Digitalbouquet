import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F0F2E9", // sage-tinted paper background, not generic cream
        ink: "#16261D", // near-black forest, primary text + nav
        moss: {
          50: "#EEF3ED",
          100: "#D7E3D6",
          300: "#9DBA9B",
          500: "#3B5C45",
          700: "#284033",
          900: "#16261D",
        },
        rose: {
          100: "#F3E1DC",
          300: "#E2B3B7",
          500: "#C9808A",
          700: "#9C5963",
        },
        gold: {
          300: "#D9B978",
          500: "#B68A46",
          700: "#8C6A35",
        },
        register: {
          paper: "#ECECE3",
          ink: "#14201A",
        },
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      boxShadow: {
        bloom: "0 12px 32px -12px rgba(22, 38, 29, 0.25)",
      },
    },
  },
  plugins: [],
};
export default config;
