import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        secondary3: {
          DEFAULT: "hsl(var(--secondary3))",
          foreground: "hsl(var(--secondary3-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        "text-bold": "hsl(var(--text-bold))",
        "text-bold-stroke": "hsl(var(--text-bold-stroke))",
      },
      borderRadius: {
        lg: "0",
        md: "0",
        sm: "0",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "Arial Black", "sans-serif"],
        body: ["var(--font-body)", "Arial", "sans-serif"],
        code: ["var(--font-code)", "Courier New", "monospace"],
      },
      borderWidth: {
        DEFAULT: "2px",
      },
    },
  },
  plugins: [],
};
export default config;
