/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neptre: {
          ivory: "#FAF8F4",
          warm: "#F2ECE1",
          sand: "#E2D7C5",
          green: "#2C5E2E",
          greenDark: "#224924",
          brown: "#7A4E2A",
          espresso: "#2A1D13",
          muted: "#5A4A3E",
          gold: "#B68942",
          straw: "#F3D58D",
        },
      },
      boxShadow: {
        "2xs": "0 1px 2px 0 rgba(42, 29, 19, 0.04)",
        xs: "0 1px 3px 0 rgba(42, 29, 19, 0.06), 0 1px 2px -1px rgba(42, 29, 19, 0.04)",
        craft: "0 14px 32px -12px rgba(44, 94, 46, 0.14), 0 4px 12px -4px rgba(42, 29, 19, 0.06)",
      },
      backdropBlur: {
        xs: "4px",
      },
    },
  },
  plugins: [],
}
