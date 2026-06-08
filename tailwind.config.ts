import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        zlaya: {
          bg:       'rgb(var(--zlaya-bg) / <alpha-value>)',
          panel:    'rgb(var(--zlaya-panel) / <alpha-value>)',
          panel2:   'rgb(var(--zlaya-panel2) / <alpha-value>)',
          border:   'rgb(var(--zlaya-border) / <alpha-value>)',
          text:     'rgb(var(--zlaya-text) / <alpha-value>)',
          mute:     'rgb(var(--zlaya-mute) / <alpha-value>)',
          accent:   'rgb(var(--zlaya-accent) / <alpha-value>)',
          accent2:  'rgb(var(--zlaya-accent2) / <alpha-value>)',
          warn:     'rgb(var(--zlaya-warn) / <alpha-value>)',
          danger:   'rgb(var(--zlaya-danger) / <alpha-value>)',
          ok:       'rgb(var(--zlaya-ok) / <alpha-value>)',
        },
      },
      boxShadow: {
        soft: 'var(--zlaya-shadow-soft)',
        ring: 'var(--zlaya-shadow-ring)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      screens: {
        xs: '400px',
      },
    },
  },
  plugins: [],
};

export default config;
