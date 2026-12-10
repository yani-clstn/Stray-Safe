import colors from "tailwindcss/colors";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter", 
          "Plus Jakarta Sans", 
          "system-ui", 
          "-apple-system", 
          "BlinkMacSystemFont", 
          "Segoe UI", 
          "Roboto", 
          "sans-serif"
        ],
        mono: [
          "JetBrains Mono", 
          "Fira Code", 
          "Menlo", 
          "Monaco", 
          "Consolas", 
          "monospace"
        ],
      },
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        amber: colors.amber,
        stone: colors.stone,
        // StraySafe brand palette
        ss: {
          grape:      "var(--ss-grape)",
          sage:       "var(--ss-sage)",
          ivory:      "var(--ss-ivory)",
          wisteria:   "var(--ss-wisteria)",
          olive:      "var(--ss-olive)",
          ink:        "var(--ss-ink)",
          "muted-ink":"var(--ss-muted-ink)",
        },
        chart: {
          label: "var(--chart-label)",
          "tooltip-background": "var(--chart-tooltip-background)",
          "tooltip-foreground": "var(--chart-tooltip-foreground)",
          "tooltip-muted": "var(--chart-tooltip-muted)",
        },
      },
    },
  },
  plugins: [],
}