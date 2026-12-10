import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-outfit)", "sans-serif"],
      },
      colors: {
        primary: {
          50: "#f0f4f8",
          100: "#d9e2ec",
          500: "#243b53",
          600: "#0f1f3d",
          700: "#0a1529",
        },
        accent: {
          50: "#fdf4f2",
          100: "#fae5df",
          500: "#f06a50",
          600: "#e8472a",
          700: "#d13518",
        },
        dark: "#050a14",
      },
    },
  },
  plugins: [],
};

export default config;
