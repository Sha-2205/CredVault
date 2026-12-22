import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Forward /api calls to the backend, so the frontend and backend run together
const proxy = { '/api': 'http://localhost:5000' }
export default { plugins: [react(), tailwindcss()], server: { proxy }, preview: { proxy } }
