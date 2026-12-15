/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: { colors: { discord: { rail: '#1e1f22', side: '#2b2d31', chat: '#313338', accent: '#5865f2' } } } },
  plugins: []
}