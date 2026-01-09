import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
      colors: {
        base: "#0b0f1a",
        surface: "#121826",
      },
      backgroundImage: {
        "hero-gradient": "radial-gradient(1200px circle at 20% 20%, rgba(79, 70, 229, 0.35), transparent 60%), radial-gradient(900px circle at 90% 10%, rgba(14, 165, 233, 0.3), transparent 55%)",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(148, 163, 184, 0.1), 0 12px 32px rgba(15, 23, 42, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
