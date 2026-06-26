// ============================================================
// main.jsx — React App Entry Point
// This file mounts the React app into the HTML div#root element.
// ============================================================

import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'  // global styles + Tailwind

// ReactDOM.createRoot() creates a React root inside the #root div
// .render(<App />) renders the App component into it
ReactDOM.createRoot(document.getElementById('root')).render(
  // StrictMode: React shows extra warnings in development
  // It renders components twice to catch bugs — only in dev, not production
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
