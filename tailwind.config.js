/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ['class'],
    content: [
        './index.html',
        './src/**/*.{js,jsx}',
    ],
    theme: {
        extend: {
            colors: {
                // Sage Slate Color Palette
                sage: {
                    50: '#f5f7f4',
                    100: '#e8ebe6',
                    200: '#d1d9cd',
                    300: '#b3c0ab',
                    400: '#8B9D83', // Primary Sage Green
                    500: '#6d8064',
                    600: '#566651',
                    700: '#455242',
                    800: '#394337',
                    900: '#30382f',
                },
                slate: {
                    blue: '#5D9C9F', // Secondary Slate Blue
                },
                sand: {
                    DEFAULT: '#D4A574', // Accent Warm Sand
                    light: '#e5c4a1',
                    dark: '#b88a5a',
                },
                neutral: {
                    custom: '#A3A8A3', // Cool Gray
                },
                background: {
                    light: '#F5F5F0',
                    dark: '#2A2D2A',
                },
                foreground: {
                    light: '#3A3A3A',
                    dark: '#E5E5E0',
                },
                // Category colors
                category: {
                    income: '#8B9D83',
                    food: '#A8B89D',
                    transport: '#5D9C9F',
                    shopping: '#D4A574',
                    utilities: '#8FA8A3',
                    entertainment: '#B8A89A',
                    healthcare: '#9FA8B8',
                    education: '#A89FB8',
                    travel: '#5D7C9F',
                    loans: '#9F5D5D',
                    gifts: '#9D8B83',
                    subscriptions: '#83899D',
                    maintenance: '#9D9583',
                    others: '#A3A8A3',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
                mono: ['JetBrains Mono', 'Consolas', 'monospace'],
            },
            borderRadius: {
                lg: '0.75rem',
                md: '0.5rem',
                sm: '0.25rem',
            },
            animation: {
                'fade-in': 'fadeIn 200ms ease-out',
                'slide-in': 'slideIn 300ms ease-out',
                'bounce-in': 'bounceIn 400ms ease-out',
                'shake': 'shake 400ms ease-out',
                'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideIn: {
                    '0%': { transform: 'translateX(-10px)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                bounceIn: {
                    '0%': { transform: 'scale(0.95)', opacity: '0' },
                    '50%': { transform: 'scale(1.02)' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                shake: {
                    '0%, 100%': { transform: 'translateX(0)' },
                    '25%': { transform: 'translateX(-5px)' },
                    '75%': { transform: 'translateX(5px)' },
                },
                pulseSoft: {
                    '0%, 100%': { opacity: '1' },
                    '50%': { opacity: '0.6' },
                },
            },
        },
    },
    plugins: [require('tailwindcss-animate')],
}
