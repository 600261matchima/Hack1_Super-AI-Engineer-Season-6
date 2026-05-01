/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#0D1117",
          secondary: "#161B22",
          card: "#1C2333",
          elevated: "#21262D",
        },
        accent: {
          orange: "#FF6B35",
          "orange-light": "#FF8C5A",
          green: "#2ECC71",
          "green-dark": "#27AE60",
          blue: "#58A6FF",
        },
        text: {
          primary: "#E6EDF3",
          secondary: "#8B949E",
          muted: "#484F58",
        },
      },
      fontFamily: {
        sans: ["Sarabun", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 20px rgba(255, 107, 53, 0.25)",
        "glow-green": "0 0 20px rgba(46, 204, 113, 0.2)",
        card: "0 4px 24px rgba(0, 0, 0, 0.4)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease-in-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
