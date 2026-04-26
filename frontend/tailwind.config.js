/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
      colors: {
        bg: { DEFAULT: "#0b1020", 2: "#11172e", 3: "#161d3a" },
        panel: { DEFAULT: "#141a36", 2: "#1b2348" },
        line: "#232c54",
        ink: { DEFAULT: "#e7ecff", dim: "#9aa3c7", muted: "#6b739a" },
        brand: { DEFAULT: "#6366f1", 2: "#8b5cf6" },
        accent: "#22d3ee",
        positive: "#10b981",
        warn: "#f59e0b",
        negative: "#ef4444",
        pink: "#ec4899",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.35)",
        glow: "0 14px 30px rgba(99,102,241,.5)",
      },
      backgroundImage: {
        grad: "linear-gradient(135deg,#6366f1 0%,#8b5cf6 50%,#ec4899 100%)",
        grad2: "linear-gradient(135deg,#22d3ee 0%,#6366f1 100%)",
      },
      borderRadius: { xl2: "14px" },
    },
  },
  plugins: [],
};
