/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                space: {
                    black: '#121212',
                    dark: '#0A0A0A',
                    card: '#1E1E1E',
                    cardLight: '#2C2C2C',
                },
                accent: {
                    lime: 'rgb(var(--accent-rgb) / <alpha-value>)', // Dynamic via CSS var
                    DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
                },
                planet: {
                    yellow: '#F5C518',
                    blue: '#33CCFF',
                    pink: '#FF66B2',
                    purple: '#9966FF',
                    orange: '#FF9933',
                },
                text: {
                    primary: '#FFFFFF',
                    secondary: '#888888',
                }
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            borderRadius: {
                '3xl': '1.5rem', // For the soft large corners
            }
        },
    },
    plugins: [],
}
