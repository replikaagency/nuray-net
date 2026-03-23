import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand
        brand: {
          purple: '#8B5CF6',
          blue: '#3B82F6',
          glow: '#A78BFA',
        },
        // Dark surfaces
        surface: {
          DEFAULT: '#0F0F13',
          card: '#16161D',
          hover: '#1E1E28',
          border: '#2A2A38',
          muted: '#252530',
        },
        // Status colors (Kanban)
        kanban: {
          ideas: '#F59E0B',
          pending: '#EF4444',
          progress: '#3B82F6',
          done: '#10B981',
          archived: '#8B5CF6',
        },
        // Priority
        priority: {
          low: '#6B7280',
          medium: '#F59E0B',
          high: '#EF4444',
          critical: '#DC2626',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(8px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(139, 92, 246, 0)' },
          '50%': { boxShadow: '0 0 20px 4px rgba(139, 92, 246, 0.3)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
