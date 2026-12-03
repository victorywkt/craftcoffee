/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./*.html", "./**/*.html", "./js/**/*.js"],
  theme: {
    extend: {
      colors: {
        primary: "#3D2314",
        secondary: "#FDFBF7",
        darktext: "#2C1810",
        accent: "#C96823",
        accentHover: "#A85217",
        warmBorder: "#E6DDD0",
        cardBg: "#FFFFFF",
        espresso: "#3D2314",
        cream: "#FDFBF7",
        roast: "#C96823",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
        heading: ["Raleway", "sans-serif"],
        display: ["Raleway", "sans-serif"],
      },
      borderRadius: {
        xl: "0.75rem",
      },
    },
  },
  plugins: [],
};