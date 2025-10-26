/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class', // use class-based dark mode
  theme: {
    extend: {
      colors: {
        // Map Tailwind classes to your CSS variables
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        panel: 'var(--panel)',
        panel2: 'var(--panel-2)',
        border: 'var(--border)',
        primary: 'var(--primary)',
        'primary-accent': 'var(--primary-accent)',
        navbar: 'var(--navbar-bg)',
        sidebar: 'var(--sidebar-bg)',
        input: 'var(--input-bg)',
      },
    },
  },
  plugins: [],
};
