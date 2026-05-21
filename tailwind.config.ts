import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        linen: "#F4EFE7",
        oat: "#E8DED1",
        clay: "#BFAE9E",
        tea: "#8B7766",
        ink: "#3D3732",
        mist: "#F8F5F0",
        dusk: "#292521",
        "dusk-soft": "#36302B",
        "rose-milk": "#D8B8AA",
        sage: "#A8B0A2"
      },
      boxShadow: {
        soft: "0 24px 70px rgba(80, 63, 49, 0.12)",
        insetGlow: "inset 0 1px 0 rgba(255,255,255,0.34)"
      },
      animation: {
        breathe: "breathe 12s ease-in-out infinite",
        float: "float 9s ease-in-out infinite"
      },
      keyframes: {
        breathe: {
          "0%, 100%": { opacity: "0.75", transform: "scale(1)" },
          "50%": { opacity: "1", transform: "scale(1.04)" }
        },
        float: {
          "0%, 100%": { transform: "translate3d(0, 0, 0)" },
          "50%": { transform: "translate3d(0, -10px, 0)" }
        }
      }
    }
  },
  plugins: []
};

export default config;
