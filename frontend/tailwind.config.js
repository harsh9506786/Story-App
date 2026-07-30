/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        sepia: {
          50: "#fdf6e3",
          100: "#fef9f0",
          200: "#f5e6c8",
          300: "#e8d5b7",
          400: "#d4b896",
        },
        amber: {
          warm: "#c17f3a",
          light: "#f0c882",
        },
        brown: {
          500: "#a07855",
          700: "#7a5c44",
          900: "#3d2b1f",
        },
        dark: {
          bg: "#1a1a2e",
          card: "#2d2438",
          text: "#e8ddd0",
          border: "#3d3548",
        },
      },
      fontFamily: {
        "serif-display": ["PlayfairDisplay"],
        serif: ["PTSerif"],
        hindi: ["NotoHindi"],
        "hindi-bold": ["NotoHindiBold"],
      },
      boxShadow: {
        warm: "0 4px 12px rgba(61, 43, 31, 0.08)",
        "warm-lg": "0 8px 24px rgba(61, 43, 31, 0.12)",
        "warm-xl": "0 12px 32px rgba(61, 43, 31, 0.16)",
        amber: "0 4px 16px rgba(193, 127, 58, 0.3)",
      },
    },
  },
  plugins: [],
};
