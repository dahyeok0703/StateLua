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
        page: "#0a0e0a",
        bg: {
          DEFAULT: "#0c110c",
          soft: "#141a14",
          card: "#171d17",
          border: "#222a22",
          hover: "#1a201a",
          muted: "#181f18",
        },
        // Soft pastel green system (no neon)
        lime: {
          DEFAULT: "#86efac",
          soft: "#bbf7d0",
          deep: "#4ade80",
          neon: "#86efac",
          ink: "#052e1a",
        },
        accent: {
          DEFAULT: "#86efac",
          soft: "#bbf7d0",
          dim: "#4ade80",
          neon: "#86efac",
        },
        ink: {
          DEFAULT: "#f5f8f4",
          soft: "#b6bfb2",
          dim: "#7a8377",
        },
        danger: "#f87171",
        ok: "#86efac",
        warn: "#fbbf24",
        info: "#7dd3fc",
      },
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          "Pretendard",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      borderRadius: {
        pill: "9999px",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 200ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
