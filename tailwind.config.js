/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  mode: "jit", // Enables JIT mode for faster compilation
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    fontFamily: {
      sans: ["Open Sans", "sans-serif"],
    },
    extend: {
      colors: {
        truboard: {
          primary: {
            100: "hsl(var(--truboard-primary-100))" /* #F8F9FA */,
            200: "hsl(var(--truboard-primary-200))" /* #DCE1E8 */,
            300: "hsl(var(--truboard-primary-300))" /* #C1C8D6 */,
            400: "hsl(var(--truboard-primary-400))" /* #A5B0C3 */,
            500: "hsl(var(--truboard-primary-500))" /* #8A97B1 */,
            600: "hsl(var(--truboard-primary-600))" /* #6E7F9F */,
            700: "hsl(var(--truboard-primary-700))" /* #53668D */,
            800: "hsl(var(--truboard-primary-800))" /* #374E7A */,
            900: "hsl(var(--truboard-primary-900))" /* #1C3568 */,
            950: "hsl(var(--truboard-primary-950))" /* #001D56 */,
            DEFAULT: "hsl(var(--truboard-primary))" /* #001D56 */,
          },
          secondary: "hsl(var(--truboard-secondary))" /* #F58538 */,
          accent: "hsl(var(--truboard-accent))" /* #E8E8E8 */,
          disabled: "hsl(var(--truboard-disabled))" /* #A6A2A2 */,
          warning: "hsl(var(--truboard-warning))" /* #EDB95E */,
          dimmed: "hsl(var(--truboard-dimmed))" /* #707070 */,
          dark: "hsl(var(--truboard-dark))" /* #495057 */,
          highlight: "hsl(var(--truboard-highlight))" /* #82ACFF66 */,
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
      },
      // spacing: {
      //   xxs: "var(--spacing-xxs)",
      //   xs: "var(--spacing-xs)",
      //   sm: "var(--spacing-sm)",
      //   md: "var(--spacing-md)",
      //   lg: "var(--spacing-lg)",
      //   xl: "var(--spacing-xl)",
      //   xxl: "var(--spacing-xxl)",
      // },
      fontSize: {
        xxs: "var(--font-xxs)",
        xs: "var(--font-xs)",
        sm: "var(--font-sm)",
        md: "var(--font-md)",
        lg: "var(--font-lg)",
        xl: "var(--font-xl)",
        xxl: "var(--font-xxl)",
      },
      scale: {
        80: "0.8",
        101: "1.01",
        120: "1.2",
      },

      keyframes: {
        "fade-in": {
          "0%": { opacity: 0, transform: "translateY(6px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-in-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
