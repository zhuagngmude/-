import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#f5f7fb",
          panel: "#ffffff",
          panel2: "#f8fafc",
          text: "#172033",
          muted: "#64748b",
          line: "#dbe3ef",
          blue: "#2563eb",
          blueSoft: "#dbeafe",
          green: "#16803c",
          greenSoft: "#dcfce7",
          red: "#dc2626",
          redSoft: "#fee2e2",
          graySoft: "#e5e7eb",
          sidebar: "#111827",
        },
      },
      boxShadow: {
        card: "0 18px 45px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
