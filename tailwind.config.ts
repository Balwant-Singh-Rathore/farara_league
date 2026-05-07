import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        primary:     { DEFAULT: '#1B2B6B', foreground: '#FFFFFF' },
        secondary:   { DEFAULT: '#EEF2FF', foreground: '#1B2B6B' },
        muted:       { DEFAULT: '#F3F6FF', foreground: '#6874A0' },
        accent:      { DEFAULT: '#F59E0B', foreground: '#78350F' },
        card:        { DEFAULT: '#FFFFFF', foreground: '#0D1635' },
        destructive: { DEFAULT: '#DC2626', foreground: '#FFFFFF' },
        navy:  { 50: '#EEF2FF', 100: '#D6DFFC', 200: '#B0C0F8', 300: '#7D97F4', 400: '#4D6EEF', 500: '#1B2B6B', 600: '#152257', 700: '#0F1940', 800: '#0A1028', 900: '#050810' },
        gold:  { 50: '#FFFBEB', 100: '#FEF3C7', 200: '#FDE68A', 300: '#FCD34D', 400: '#FBBF24', 500: '#F59E0B', 600: '#D97706' },
        border: 'var(--border)',
        input:  'var(--input)',
        ring:   'var(--ring)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card:       '0 1px 3px rgba(13,22,53,0.06), 0 4px 16px rgba(13,22,53,0.06)',
        'card-md':  '0 4px 24px rgba(13,22,53,0.10), 0 1px 3px rgba(13,22,53,0.06)',
        'card-lg':  '0 8px 40px rgba(13,22,53,0.14)',
        navy:       '0 8px 32px rgba(27,43,107,0.30)',
        gold:       '0 8px 32px rgba(245,158,11,0.30)',
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        float:        'float 5s ease-in-out infinite',
        'fade-up':    'fadeUp 0.6s ease-out forwards',
      },
      backgroundImage: {
        'hero-navy': 'linear-gradient(135deg, #020B2D 0%, #0A1B52 50%, #0E2270 100%)',
        'navy-card': 'linear-gradient(135deg, #1B2B6B 0%, #2D4AB0 100%)',
        'gold-card': 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)',
      },
    },
  },
  plugins: [],
}

export default config
