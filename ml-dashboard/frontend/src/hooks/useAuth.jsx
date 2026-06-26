// ============================================================
// hooks/useAuth.jsx — Auth Context + Hook
//
// React Context lets us share state (like the logged-in user)
// across the whole app without passing props down every level.
//
// Usage in any component:
//   const { user, login, logout } = useAuth()
// ============================================================

import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

// Step 1: Create a Context object
// Think of it as a global store for auth data
const AuthContext = createContext(null)

// Step 2: Provider component — wraps the whole app
// Any child component can access auth state via useAuth()
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true) // true while checking localStorage

  // On app load, check if a user is already logged in (token in localStorage)
  useEffect(() => {
    const token = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (token && savedUser) {
      // Restore user state from localStorage
      setUser(JSON.parse(savedUser))
    }
    setLoading(false) // done checking
  }, [])

  // Login: call backend, save token + user to localStorage
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { token, user } = res.data

    // localStorage persists data even after browser is closed
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setUser(user)
    return res.data
  }

  // Register: create account, same flow as login
  const register = async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password })
    const { token, user } = res.data

    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    setUser(user)
    return res.data
  }

  // Logout: clear all stored data
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  // The value object is what all children can access
  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

// Step 3: Custom hook — cleaner way to access the context
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
