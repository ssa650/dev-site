/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'space-black': '#000000',
        'space-blue': '#1E3A8A',
      },
      animation: {
        'twinkle': 'twinkle 4s ease-in-out infinite',
        'orbit-slow': 'orbit 120s linear infinite',
        'orbit-medium': 'orbit 80s linear infinite',
        'orbit-fast': 'orbit 40s linear infinite',
        'pulse-subtle': 'pulse 4s ease-in-out infinite',
        'shooting-star': 'shooting 8s linear infinite',
        'shimmer': 'shimmer 2s ease-in-out infinite',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.3 },
        },
        orbit: {
          '0%': { transform: 'rotate(0deg) translateX(var(--orbit-radius)) rotate(0deg)' },
          '100%': { transform: 'rotate(360deg) translateX(var(--orbit-radius)) rotate(-360deg)' },
        },
        shooting: {
          '0%': { 
            transform: 'translateX(-100px) translateY(-100px)', 
            opacity: 0
          },
          '10%': { 
            opacity: 0.8
          },
          '20%': { 
            transform: 'translateX(calc(100vw + 100px)) translateY(calc(100vh + 100px))',
            opacity: 0
          },
          '100%': { 
            transform: 'translateX(calc(100vw + 100px)) translateY(calc(100vh + 100px))',
            opacity: 0
          }
        },
        shimmer: {
          '0%, 100%': { 
            opacity: 1,
            boxShadow: '0 0 4px 1px rgba(255, 255, 255, 0.6)' 
          },
          '50%': { 
            opacity: 0.7,
            boxShadow: '0 0 8px 2px rgba(255, 255, 255, 0.8)' 
          },
        }
      },
    },
  },
  plugins: [],
} 