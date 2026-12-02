import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "canvas-dark": "#0F172A",
        "canvas-light": "#F8FAFC",
        "surface-elevated": "#1E293B",
        "surface-subtle": "#334155",
        "border-subtle": "#334155",
        "border-focused": "#6366F1",
        "primary-indigo": "#6366F1",
        "status-success": "#10B981",
        "status-warning": "#F59E0B",
        "status-danger": "#F43F5E",
        "status-info": "#3882F6",
        "status-neutral": "#94A3B8",
      },
      borderRadius: {
        "sge-card": "12px",
      },
    },
  },
  plugins: [],
};

export default config;
