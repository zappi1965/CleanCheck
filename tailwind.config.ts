import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef9ff",
          100: "#d8f1ff",
          500: "#0ea5e9",
          600: "#0284c7",
          700: "#0369a1"
        },
        mint: {
          50: "#ecfdf5",
          100: "#d1fae5",
          500: "#14b8a6",
          600: "#0d9488"
        }
      },
      boxShadow: {
        soft: "0 18px 60px rgba(15, 23, 42, 0.08)",
        card: "0 10px 30px rgba(15, 23, 42, 0.07)"
      },
      borderRadius: {
        '3xl': '1.75rem'
      }
    }
  },
  plugins: []
};
export default config;
