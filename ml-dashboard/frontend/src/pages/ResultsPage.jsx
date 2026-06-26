// ============================================================
// pages/ResultsPage.jsx — All Training Results
// Shows a list of all past model training runs with key metrics
// ============================================================

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { BarChart3, FlaskConical, Clock, ChevronRight } from 'lucide-react'

const MODEL_LABELS = {
  linear_regression: 'Linear Regression',
  logistic_regression: 'Logistic Regression',
  random_forest: 'Random Forest'
}

const MODEL_COLORS = {
  linear_regression: 'bg-blue-900/50 text-blue-400 border-blue-800',
  logistic_regression: 'bg-purple-900/50 text-purple-400 border-purple-800',
  random_forest: 'bg-green-900/50 text-green-400 border-green-800'
}

export default function ResultsPage() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/models')
      .then(res => setResults(res.data.results))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [])

  // Get the best metric value from a result
  const getMetricDisplay = (metrics) => {
    if (!metrics) return null
    if (metrics.accuracy_pct !== undefined)
      return { label: 'Accuracy', value: `${metrics.accuracy_pct}%`, color: 'text-green-400' }
    if (metrics.r2_score !== undefined)
      return { label: 'R² Score', value: metrics.r2_score, color: 'text-blue-400' }
    return null
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-500" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-white">Training Results</h1>
          <p className="text-gray-400 mt-1">{results.length} model{results.length !== 1 ? 's' : ''} trained</p>
        </div>
        <Link
          to="/upload"
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + New Training
        </Link>
      </div>

      {results.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <BarChart3 size={56} className="mx-auto mb-4 opacity-30" />
          <p className="text-lg">No results yet.</p>
          <p className="text-sm mt-1">Upload a dataset and train your first model.</p>
          <Link to="/upload" className="inline-block mt-5 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm transition-colors">
            Upload Dataset
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {results.map((result) => {
            const metric = getMetricDisplay(result.metrics)
            return (
              <Link
                key={result._id}
                to={`/results/${result._id}`}
                className="block bg-gray-900 border border-gray-800 hover:border-gray-700 rounded-xl p-5 transition-all group"
              >
                <div className="flex items-center gap-4">
                  {/* Model icon */}
                  <div className="p-3 bg-gray-800 rounded-xl">
                    <FlaskConical size={22} className="text-gray-400" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${MODEL_COLORS[result.modelType]}`}>
                        {MODEL_LABELS[result.modelType]}
                      </span>
                      <span className="text-gray-400 text-sm">
                        Target: <span className="text-white">{result.targetColumn}</span>
                      </span>
                    </div>
                    <p className="text-gray-500 text-sm truncate">
                      {result.dataset?.originalName} · {result.dataset?.rows?.toLocaleString()} rows
                    </p>
                  </div>

                  {/* Metric + time */}
                  <div className="text-right flex-shrink-0">
                    {metric && (
                      <p className={`font-bold text-xl ${metric.color}`}>{metric.value}</p>
                    )}
                    <p className={`text-xs ${metric ? '' : 'mt-1'} text-gray-500`}>
                      {metric?.label}
                    </p>
                    <p className="text-gray-600 text-xs flex items-center gap-1 justify-end mt-1">
                      <Clock size={11} />
                      {new Date(result.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <ChevronRight size={18} className="text-gray-700 group-hover:text-gray-400 transition-colors" />
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
