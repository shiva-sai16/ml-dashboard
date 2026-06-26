// ============================================================
// components/Layout.jsx — App Shell (Navbar + Sidebar + Content)
//
// <Outlet /> is a React Router v6 concept.
// It renders whichever child route is currently active.
// So the navbar/sidebar stay fixed while only the main content changes.
// ============================================================

import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import {
  LayoutDashboard, Upload, FlaskConical,
  BarChart3, LogOut, BrainCircuit
} from 'lucide-react'
import toast from 'react-hot-toast'

// Navigation links config — easy to add more later
const navLinks = [
  { to: '/',         icon: LayoutDashboard, label: 'Dashboard'  },
  { to: '/upload',   icon: Upload,          label: 'Upload CSV'  },
  { to: '/results',  icon: BarChart3,       label: 'My Results'  },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    toast.success('Logged out!')
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen bg-gray-950">
      {/* ===== SIDEBAR ===== */}
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <BrainCircuit className="text-blue-500" size={28} />
            <div>
              <h1 className="text-white font-bold text-lg leading-none">ML Dashboard</h1>
              <p className="text-gray-400 text-xs mt-1">Train & Visualize Models</p>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 p-4 space-y-1">
          {navLinks.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'} // "end" ensures "/" only matches exact path
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-600 text-white font-medium'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User Info + Logout */}
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center gap-3 mb-3">
            {/* Avatar: first letter of user's name */}
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-sm font-medium truncate">{user?.name}</p>
              <p className="text-gray-500 text-xs truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-lg text-sm transition-colors"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className="flex-1 overflow-auto">
        {/* <Outlet /> renders the active child route here */}
        <Outlet />
      </main>
    </div>
  )
}
