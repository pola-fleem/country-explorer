
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Hanken Grotesk", "system-ui", "sans-serif"],
        display: ["Bricolage Grotesque", "Hanken Grotesk", "system-ui", "sans-serif"],
      },
      colors: {
        paper: "var(--paper)", ink: "var(--ink)", ink2: "var(--ink-2)", ink3: "var(--ink-3)",
        line: "var(--line)", accent: "var(--accent)", amber: "var(--amber)",
      },
    },
  },
  plugins: [],
};
