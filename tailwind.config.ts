import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["-apple-system", "system-ui", "BlinkMacSystemFont", "PingFang SC", "Microsoft YaHei", "sans-serif"],
      },
      animation: {
        "slide-in": "slideIn 0.25s ease-out",
        "pulse-once": "pulse 0.6s ease-in-out 1",
      },
      keyframes: {
        slideIn: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
