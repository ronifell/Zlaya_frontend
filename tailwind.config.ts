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
          bg:       '#0E1116',
          panel:    '#161A22',
          panel2:   '#1E2330',
          border:   '#262C3A',
          text:     '#E6E8EE',
          mute:     '#8C92A4',
          accent:   '#9B7CFF',
          accent2:  '#7CD6FF',
          warn:     '#F6C26B',
          danger:   '#F47174',
          ok:       '#7BD389',
        },
      },
      boxShadow: {
        soft: '0 1px 2px rgba(0,0,0,0.2), 0 8px 24px rgba(0,0,0,0.25)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
