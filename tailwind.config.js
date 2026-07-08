/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14110F",
        "ink-light": "#1D1915",
        paper: "#EDE6D6",
        "paper-dim": "#C9C0AA",
        bamboo: "#6B8F71",
        hanko: "#C1432D",
        gold: "#D4A343",
        steel: "#9AA5AD",
      },
      fontFamily: {
        brush: ["'Yuji Syuku'", "serif"],
        display: ["'Space Grotesk'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        seal: "0 0 0 2px rgba(193,67,45,0.35), 0 4px 14px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};
