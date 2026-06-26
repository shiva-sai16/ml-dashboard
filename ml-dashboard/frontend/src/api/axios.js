// ============================================================
// api/axios.js — Axios Instance
//
// Instead of using plain axios everywhere, we create a
// configured instance with:
//   - Base URL set to /api (proxied to backend via Vite)
//   - Interceptor to auto-attach JWT token to every request
// ============================================================

import axios from 'axios'

// Create a custom axios instance
// In production (Vercel), VITE_API_URL is set to the Render backend URL
// In development, Vite's proxy handles /api → localhost:5000
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/api`
    : '/api',
  timeout: 120000,        // 2 min timeout (training can be slow)
  headers: {
    'Content-Type': 'application/json',
  }
})

// -------------------------------------------------------
// Request Interceptor
// Runs before EVERY request is sent.
// Automatically adds the JWT token from localStorage.
// -------------------------------------------------------
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage (stored during login)
    const token = localStorage.getItem('token')
    if (token) {
      // Add Bearer token to Authorization header
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// -------------------------------------------------------
// Response Interceptor
// Runs after every response comes back.
// Handles 401 errors globally (expired/invalid token).
// -------------------------------------------------------
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired — clear storage and redirect to login
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
