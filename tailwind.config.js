/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: "#121315",
        concrete: "#1E2023",
        slateCard: "#242528",
        taupe: "#5C5951",
        amberGlow: "#E89D24",
        crimson: "#D62828",
        cream: "#F4F2EC",
      },
      fontFamily: {
        display: ['"Space Grotesk"', "sans-serif"],
        body: ['"Plus Jakarta Sans"', "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        amber: "0 0 40px -8px rgba(232, 157, 36, 0.35)",
        spectrum: "0 0 36px -10px rgba(147, 51, 234, 0.35)",
      },
    },
  },
  plugins: [],
};