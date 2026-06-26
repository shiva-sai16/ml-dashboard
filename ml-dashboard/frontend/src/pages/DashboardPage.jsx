// ============================================================
// pages/DashboardPage.jsx — Home / Overview Page
// Shows summary stats and quick actions
// ============================================================

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import api from '../api/axios'
import { Upload, BarChart3, Database, FlaskConical, ArrowRight } from 'lucide-react'

// Small stat card component
function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
      <div className={`inline-flex p-3 rounded-lg ${color} mb-4`}>
        <Icon size={22} className="text-white" />
      </div>
      <p className="text-3xl font-bold text-white">{value}</p>
      <p className="text-gray-400 text-sm mt-1">{label}</p>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState({ datasets: 0, results: 0 })
  const [recentResults, setRecentResults] = useState([])

  // Fetch stats when page loads
  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Parallel fetch with Promise.all (faster than sequential)
        const [datasetsRes, resultsRes] = await Promise.all([
          api.get('/datasets'),
          api.get('/models')
        ])
        setStats({
          datasets: datasetsRes.data.datasets.length,
          results: resultsRes.data.results.length
        })
        // Show only the 3 most recent results
        setRecentResults(resultsRes.data.results.slice(0, 3))
      } catch (err) {
        console.error('Failed to fetch stats:', err)
      }
    }
    fetchStats()
  }, []) // empty [] = run once when component mounts

  // Format model type for display
  const formatModel = (type) => ({
    linear_regression: 'Linear Regression',
    logistic_regression: 'Logistic Regression',
    random_forest: 'Random Forest'
  }[type] || type)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">
          Welcome back, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-400 mt-1">Here's what's happening with your ML projects.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard icon={Database}    label="Datasets Uploaded"  value={stats.datasets} color="bg-blue-600" />
        <StatCard icon={BarChart3}   label="Models Trained"     value={stats.results}  color="bg-purple-600" />
        <StatCard icon={FlaskConical} label="Supported Models"  value="3"              color="bg-green-600" />
        <StatCard icon={Upload}      label="Max File Size"       value="10MB"           color="bg-orange-600" />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
        <Link
          to="/upload"
          className="group bg-gray-900 border border-gray-800 hover:border-blue-600 rounded-xl p-6 flex items-center gap-4 transition-all"
        >
          <div className="p-4 bg-blue-600/20 rounded-xl group-hover:bg-blue-600/30 transition-colors">
            <Upload size={28} className="text-blue-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-semibold text-lg">Upload Dataset</h3>
            <p className="text-gray-400 text-sm">Upload a CSV file to get started</p>
          </div>
          <ArrowRight size={20} className="text-gray-600 group-hover:text-blue-400 transition-colors" />
        </Link>

        <Link
          to="/results"
          className="group bg-gray-900 border border-gray-800 hover:border-purple-600 rounded-xl p-6 flex items-center gap-4 transition-all"
        >
          <div className="p-4 bg-purple-600/20 rounded-xl group-hover:bg-purple-600/30 transition-colors">
            <BarChart3 size={28} className="text-purple-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-white font-semibold text-lg">View Results</h3>
            <p className="text-gray-400 text-sm">See all your training results</p>
          </div>
          <ArrowRight size={20} className="text-gray-600 group-hover:text-purple-400 transition-colors" />
        </Link>
      </div>

      {/* Recent Results */}
      {recentResults.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Recent Training Runs</h2>
          <div className="space-y-3">
            {recentResults.map((result) => (
              <Link
                key={result._id}
                to={`/results/${result._id}`}
                className="block bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-5 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">{formatModel(result.modelType)}</p>
                    <p className="text-gray-400 text-sm">
                      Target: <span className="text-blue-400">{result.targetColumn}</span>
                      {' · '}{result.dataset?.originalName}
                    </p>
                  </div>
                  <div className="text-right">
                    {/* Show the most relevant metric */}
                    {result.metrics?.accuracy_pct && (
                      <p className="text-green-400 font-bold text-lg">
                        {result.metrics.accuracy_pct}%
                      </p>
                    )}
                    {result.metrics?.r2_score !== undefined && (
                      <p className="text-blue-400 font-bold text-lg">
                        R² {result.metrics.r2_score}
                      </p>
                    )}
                    <p className="text-gray-500 text-xs">
                      {new Date(result.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {recentResults.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <FlaskConical size={48} className="mx-auto mb-4 opacity-40" />
          <p className="text-lg">No training runs yet.</p>
          <p className="text-sm mt-1">Upload a CSV and train your first model!</p>
          <Link to="/upload" className="inline-block mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
            Get Started
          </Link>
        </div>
      )}
    </div>
  )
}
