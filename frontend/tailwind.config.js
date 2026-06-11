/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#F0F4F8",
        primary: {
          50:  "#f0fdf4", 100: "#dcfce7", 200: "#bbf7d0",
          300: "#86efac", 400: "#4ade80", 500: "#22c55e",
          600: "#2D7A4F", 700: "#15803d", 800: "#166534", 900: "#14532d",
        },
        teal: {
          50: "#f0fdfa", 100: "#ccfbf1", 200: "#99f6e4",
          300: "#5eead4", 400: "#2dd4bf", 500: "#3A9E8F",
          600: "#0d9488", 700: "#0f766e",
        },
        indigo: {
          50: "#eef2ff", 100: "#e0e7ff", 200: "#c7d2fe",
          500: "#6366F1", 600: "#4f46e5", 700: "#4338ca",
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        xl: "1rem", "2xl": "1.25rem", "3xl": "1.5rem",
      },
      boxShadow: {
        card:       "0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)",
        "card-hover":"0 4px 16px rgba(0,0,0,0.10)",
        panel:      "0 8px 32px rgba(0,0,0,0.08)",
      },
      animation: {
        "fade-in":    "fadeIn 0.4s ease-out",
        "slide-up":   "slideUp 0.4s ease-out",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn:    { "0%": { opacity: "0" },                                              "100%": { opacity: "1" }                              },
        slideUp:   { "0%": { opacity: "0", transform: "translateY(12px)" },               "100%": { opacity: "1", transform: "translateY(0)" }   },
        pulseSoft: { "0%, 100%": { opacity: "1" },                                        "50%":  { opacity: "0.7" }                            },
      },
    },
  },
  plugins: [],
};
