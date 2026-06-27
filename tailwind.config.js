/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef2f9",
          100: "#d6e0f0",
          200: "#aec2e1",
          300: "#7f9dcc",
          400: "#4f72ab",
          500: "#2f4f86",
          600: "#1f3a68",
          700: "#172c50",
          800: "#101f3a",
          900: "#0a1528",
          950: "#060d1a",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};