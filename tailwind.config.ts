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
        // Outer page background (behind app frame)
        page: "#05080a",
        // Inside-app surfaces
        bg: {
          DEFAULT: "#090d0a",
          soft: "#111611",
          card: "#171d17",
          border: "#273127",
          hover: "#1c241c",
          muted: "#1d241d",
        },
        // Lime accent system (replaces yellow)
        lime: {
          DEFAULT: "#A3FF12",
          soft: "#C8FF5A",
          deep: "#6FD600",
          neon: "#7CFF6B",
          ink: "#071007",
        },
        // Backwards-compatible semantic name
        accent: {
          DEFAULT: "#A3FF12",
          soft: "#C8FF5A",
          dim: "#6FD600",
          neon: "#7CFF6B",
        },
        ink: {
          DEFAULT: "#F3F7F1",
          soft: "#AAB5A7",
          dim: "#707A6D",
        },
        danger: "#ff5469",
        ok: "#7CFF6B",
        warn: "#ffb84c",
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
        app: "32px",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(163,255,18,0.28), 0 0 28px rgba(163,255,18,0.18)",
        "glow-soft": "0 0 18px rgba(163,255,18,0.16)",
        frame:
          "0 0 0 1px rgba(255,255,255,0.04), 0 30px 80px -20px rgba(0,0,0,0.6), 0 0 0 1px rgba(124,255,107,0.04)",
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
