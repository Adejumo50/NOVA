import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        nova: {
          ink: "#080b16",
          panel: "#11182a",
          violet: "#8b5cf6",
          cyan: "#4de2d0"
        }
      }
    }
  },
  plugins: []
};

export default config;
