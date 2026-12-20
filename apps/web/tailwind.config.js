module.exports = {
  darkMode: "class",
  // MUI provides its own CSS reset (CssBaseline); Tailwind's preflight breaks MUI buttons.
  corePlugins: { preflight: false },
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1a73e8",
        secondary: "#34a853",
        warning: "#fbbc05",
        error: "#ea4335",
        info: "#17a2b8",
        light: "#f8f9fa",
        dark: "#343a40",
      },
    },
  },
};