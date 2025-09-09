import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
    // Tremor content
    "./node_modules/@tremor/**/*.{js,ts,jsx,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#2a5c8c",
          dark: "#1e4066",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "#5a716a",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Tremor colors
        tremor: {
          brand: {
            faint: "#eff6ff", // blue-50
            muted: "#bfdbfe", // blue-200
            subtle: "#60a5fa", // blue-400
            DEFAULT: "#3b82f6", // blue-500
            emphasis: "#1d4ed8", // blue-700
            inverted: "#ffffff", // white
          },
          background: {
            muted: "#f9fafb", // gray-50
            subtle: "#f3f4f6", // gray-100
            DEFAULT: "#ffffff", // white
            emphasis: "#374151", // gray-700
          },
          border: {
            DEFAULT: "#e5e7eb", // gray-200
          },
          ring: {
            DEFAULT: "#e5e7eb", // gray-200
          },
          content: {
            subtle: "#9ca3af", // gray-400
            DEFAULT: "#6b7280", // gray-500
            emphasis: "#374151", // gray-700
            strong: "#111827", // gray-900
            inverted: "#ffffff", // white
          },
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        // Float animations
        float1: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "25%": { transform: "translate(12px, -8px)" },
          "50%": { transform: "translate(-5px, 12px)" },
          "75%": { transform: "translate(8px, 4px)" },
        },
        float2: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "25%": { transform: "translate(-10px, 10px)" },
          "50%": { transform: "translate(8px, -12px)" },
          "75%": { transform: "translate(-6px, 4px)" },
        },
        float3: {
          "0%, 100%": { transform: "translate(0, 0) rotate(0deg)" },
          "25%": { transform: "translate(8px, 6px) rotate(2deg)" },
          "50%": { transform: "translate(-10px, -4px) rotate(-2deg)" },
          "75%": { transform: "translate(6px, -10px) rotate(1deg)" },
        },
        float4: {
          "0%, 100%": { transform: "translate(0, 0) rotate(0deg)" },
          "25%": { transform: "translate(-6px, -8px) rotate(-2deg)" },
          "50%": { transform: "translate(10px, 6px) rotate(3deg)" },
          "75%": { transform: "translate(-4px, 10px) rotate(-1deg)" },
        },
        float5: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "25%": { transform: "translate(8px, 10px) scale(1.02)" },
          "50%": { transform: "translate(-12px, -4px) scale(0.98)" },
          "75%": { transform: "translate(6px, -8px) scale(1.01)" },
        },
        float6: {
          "0%, 100%": { transform: "translate(0, 0) scale(1)" },
          "25%": { transform: "translate(-10px, 4px) scale(0.99)" },
          "50%": { transform: "translate(8px, -12px) scale(1.03)" },
          "75%": { transform: "translate(-6px, 8px) scale(0.98)" },
        },
        float7: {
          "0%, 100%": { transform: "translate(0, 0) rotate(0deg) scale(1)" },
          "25%": { transform: "translate(12px, -6px) rotate(2deg) scale(1.01)" },
          "50%": { transform: "translate(-8px, 12px) rotate(-1deg) scale(0.99)" },
          "75%": { transform: "translate(4px, -8px) rotate(1deg) scale(1.02)" },
        },
        float8: {
          "0%, 100%": { transform: "translate(0, 0) rotate(0deg) scale(1)" },
          "25%": { transform: "translate(-5px, 8px) rotate(-2deg) scale(0.98)" },
          "50%": { transform: "translate(10px, -5px) rotate(1deg) scale(1.03)" },
          "75%": { transform: "translate(-8px, -4px) rotate(-1deg) scale(0.99)" },
        },
        slideUp: {
          from: {
            opacity: "0",
            transform: "translateY(20px)",
          },
          to: {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        // Float animations - increased durations for slower movement
        "float1": "float1 8s ease-in-out infinite",
        "float2": "float2 11s ease-in-out infinite",
        "float3": "float3 9s ease-in-out infinite",
        "float4": "float4 10s ease-in-out infinite",
        "float5": "float5 12s ease-in-out infinite",
        "float6": "float6 9.5s ease-in-out infinite",
        "float7": "float7 11.5s ease-in-out infinite",
        "float8": "float8 10.5s ease-in-out infinite",
        "slide-up": "slideUp 0.5s ease-out",
        "slide-in": "slideIn 0.3s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config