/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B1120",
        sidebar: "#111C30",
        panel: "#172338",
        line: "#263449",
        muted: "#94A3B8",
        accent: "#3B82F6",
        sky: "#60A5FA"
      }
    }
  },
  plugins: []
};
