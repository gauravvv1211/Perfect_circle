module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          blue: "#4ee1ff",
          purple: "#b33cff"
        }
      },
      boxShadow: {
        "neon-glow": "0 0 30px rgba(77, 0, 255, 0.35), 0 0 60px rgba(78, 225, 255, 0.12)"
      }
    }
  },
  plugins: []
}
