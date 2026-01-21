/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './app/**/*.{js,ts,jsx,tsx,mdx}',
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['var(--font-inter)', 'sans-serif'],
                display: ['var(--font-outfit)', 'sans-serif'],
            },
            colors: {
                background: 'var(--bg-main)',
                surface: 'var(--bg-secondary)',
                primary: {
                    DEFAULT: 'var(--primary)',
                    glow: 'var(--primary-glow)',
                },
                secondary: {
                    DEFAULT: 'var(--accent)', // Mapping secondary to our accent for simplicity or define specific secondary var if needed
                },
                accent: {
                    DEFAULT: 'var(--accent)',
                },
                // Standard palette fallbacks if needed, but we rely on vars
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(255, 255, 255, 0.01) 100%)',
                'active-glass': 'linear-gradient(135deg, var(--primary), var(--accent))',
            },
            backdropBlur: {
                xs: '2px',
            },
            animation: {
                'float': 'float 8s ease-in-out infinite',
                'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'spin-slow': 'spin 12s linear infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                }
            }
        },
    },
    plugins: [],
}
