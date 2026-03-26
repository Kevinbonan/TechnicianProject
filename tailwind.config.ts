import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#f7f3ec",
        foreground: "#1f2937",
        primary: {
          DEFAULT: "#b75d2c",
          foreground: "#fffaf6",
        },
        secondary: {
          DEFAULT: "#0f766e",
          foreground: "#ecfeff",
        },
        muted: {
          DEFAULT: "#e7ddd2",
          foreground: "#5b5147",
        },
        border: "#d8cab8",
        accent: "#27445c",
        danger: "#b42318",
        success: "#166534",
        warning: "#b54708",
        card: "#fffaf5",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 20px 45px rgba(39, 68, 92, 0.12)",
      },
      backgroundImage: {
        hero: "radial-gradient(circle at top left, rgba(183,93,44,.28), transparent 35%), radial-gradient(circle at bottom right, rgba(15,118,110,.22), transparent 30%)",
      },
    },
  },
  plugins: [],
};

export default config;
