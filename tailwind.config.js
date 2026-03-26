export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a", // slate-900
        coral: "#f43f5e", // rose-500
        pine: "#0f766e", // teal-700
        sand: {
          50: "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0"
        },
        brand: {
          primary: "#3b82f6", // blue-500
          secondary: "#8b5cf6" // violet-500
        }
      },
      fontFamily: {
        display: ["Poppins", "sans-serif"],
        body: ["Inter", "sans-serif"]
      },
      animation: {
        "fade-in": "fadeIn 0.5s ease-out",
        "slide-up": "slideUp 0.5s ease-out",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        }
      }
    }
  },
  plugins: []
};
