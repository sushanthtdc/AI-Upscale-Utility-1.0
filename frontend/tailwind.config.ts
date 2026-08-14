import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "#0a0a0a",
        surface: "#121212",
        panel: "#161616",
        elevated: "#1d1d1d",
        line: "#2a2a2a",
        "line-soft": "#232323",
        ink: {
          DEFAULT: "#f0efec",
          soft: "#a8a8a3",
          faint: "#6f6f6a",
        },
        signal: {
          DEFAULT: "#ff5a1f",
          dim: "#c9430f",
          bright: "#ff7a3d",
          wash: "#2a160c",
        },
        grey: {
          950: "#0a0a0a",
          900: "#121212",
          850: "#161616",
          800: "#1d1d1d",
          700: "#2a2a2a",
          600: "#3a3a3a",
          500: "#555550",
          400: "#78786f",
          300: "#a8a8a3",
          200: "#d4d4cf",
          100: "#f0efec",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "SFMono-Regular", "Menlo", "monospace"],
      },
      fontSize: {
        micro: ["10px", { lineHeight: "14px", letterSpacing: "0.06em" }],
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        DEFAULT: "3px",
        md: "4px",
      },
      boxShadow: {
        panel: "inset 0 0 0 1px #2a2a2a",
      },
      transitionTimingFunction: {
        studio: "cubic-bezier(0.2, 0.7, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
