/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./js/**/*.js"
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Outfit', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                mars: {
                    rust: '#c75b39',
                    orange: '#e07c4c',
                    red: '#a33d29',
                    dark: '#1a1110',
                    darker: '#0d0908',
                }
            }
        }
    },
    plugins: [],
}
