import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy: API calls to /api are forwarded to the backend
    // So frontend calls "/api/auth/login" → goes to "http://localhost:5000/api/auth/login"
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})
