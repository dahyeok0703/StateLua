import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0a0d12",
          soft: "#11151c",
          card: "#151a23",
          border: "#1f2633",
          hover: "#1c2330",
        },
        accent: {
          DEFAULT: "#f0b429",
          soft: "#fbbf24",
          dim: "#a87b1e",
        },
        ink: {
          DEFAULT: "#e8ecf2",
          soft: "#a8b0bd",
          dim: "#6b7280",
        },
        danger: "#ef4444",
        ok: "#22c55e",
        warn: "#f59e0b",
        info: "#38bdf8",
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "Pretendard", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(240,180,41,0.4), 0 0 24px rgba(240,180,41,0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
