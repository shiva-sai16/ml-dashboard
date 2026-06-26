// ============================================================
// pages/ResultDetailPage.jsx — Training Result + Charts
//
// Shows all metrics, feature importance, and visual charts
// for one training result. Uses Recharts for visualizations.
// ============================================================

import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../api/axios'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ScatterChart, Scatter, ResponsiveContainer, Cell, Legend
} from 'recharts'
import { ArrowLeft, Clock, Database } from 'lucide-react'

const MODEL_LABELS = {
  linear_regression: 'Linear Regression',
  logistic_regression: 'Logistic Regression',
  random_forest: 'Random Forest'
}

// Metric card component
function MetricCard({ label, value, sub, color = 'blue' }) {
  const colors = {
    blue: 'from-blue-900/40 to-blue-800/20 border-blue-800',
    green: 'from-green-900/40 to-green-800/20 border-green-800',
    purple: 'from-purple-900/40 to-purple-800/20 border-purple-800',
    orange: 'from-orange-900/40 to-orange-800/20 border-orange-800',
  }
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-5`}>
      <p className="text-gray-400 text-sm mb-1">{label}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
      {sub && <p className="text-gray-500 text-xs mt-1">{sub}</p>}
    </div>
  )
}

export default function ResultDetailPage() {
  const { resultId } = useParams()
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get(`/models/${resultId}`)
      .then(res => setResult(res.data.result))
      .catch(err => console.error(err))
      .finally(() => setLoading(false))
  }, [resultId])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-500" />
      </div>
    )
  }

  if (!result) {
    return (
      <div className="p-8 text-center text-gray-400">
        Result not found. <Link to="/results" className="text-blue-400">Back to results</Link>
      </div>
    )
  }

  const { metrics, chartData, featureImportance, datasetInfo } = result

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Back link */}
      <Link to="/results" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft size={16} /> Back to Results
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">{MODEL_LABELS[result.modelType]}</h1>
          <p className="text-gray-400 mt-1">
            Predicting: <span className="text-blue-400 font-medium">{result.targetColumn}</span>
          </p>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-500">
          <span className="flex items-center gap-1.5">
            <Database size={14} /> {result.dataset?.originalName}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={14} /> {result.trainingDuration}ms
          </span>
        </div>
      </div>

      {/* ===== METRICS ===== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Dataset info metrics */}
        <MetricCard
          label="Training Rows"
          value={datasetInfo?.train_rows?.toLocaleString()}
          sub="80% of dataset"
          color="blue"
        />
        <MetricCard
          label="Test Rows"
          value={datasetInfo?.test_rows?.toLocaleString()}
          sub="20% held out"
          color="purple"
        />
        <MetricCard
          label="Features Used"
          value={datasetInfo?.features_used}
          sub="Input columns"
          color="orange"
        />

        {/* Model-specific metric */}
        {metrics?.accuracy_pct !== undefined && (
          <MetricCard label="Accuracy" value={`${metrics.accuracy_pct}%`} sub="On test set" color="green" />
        )}
        {metrics?.r2_score !== undefined && (
          <MetricCard label="R² Score" value={metrics.r2_score} sub="1.0 = perfect" color="green" />
        )}
        {metrics?.rmse !== undefined && (
          <MetricCard label="RMSE" value={metrics.rmse} sub="Avg error magnitude" color="blue" />
        )}
      </div>

      {/* ===== CHARTS ===== */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        {/* Chart 1: Actual vs Predicted (scatter) or Class Distribution (bar) */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-1">
            {chartData?.type === 'scatter' ? 'Actual vs Predicted' : 'Actual vs Predicted Classes'}
          </h3>
          <p className="text-gray-500 text-xs mb-4">
            {chartData?.type === 'scatter'
              ? 'Each dot is one test sample. Closer to the diagonal = better.'
              : 'Bars compare how many samples actually belong to each class vs how many were predicted.'}
          </p>

          <ResponsiveContainer width="100%" height={280}>
            {chartData?.type === 'scatter' ? (
              // Scatter plot for regression
              <ScatterChart>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis
                  dataKey="actual"
                  name="Actual"
                  stroke="#6b7280"
                  tick={{ fill: '#9ca3af', fontSize: 11 }}
                  label={{ value: 'Actual', position: 'bottom', fill: '#6b7280', fontSize: 12 }}
                />
                <YAxis
                  dataKey="predicted"
                  name="Predicted"
                  stroke="#6b7280"
                  tick={{ fill: '#9ca3af', fontSize: 11 }}
                  label={{ value: 'Predicted', angle: -90, position: 'insideLeft', fill: '#6b7280', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }}
                  labelStyle={{ color: '#9ca3af' }}
                />
                <Scatter data={chartData.points} fill="#3b82f6" opacity={0.7} />
              </ScatterChart>
            ) : (
              // Grouped bar chart for classification
              <BarChart data={chartData?.labels?.map((label, i) => ({
                class: label,
                Actual: chartData.actual[i],
                Predicted: chartData.predicted[i]
              }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="class" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <YAxis stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
                <Legend wrapperStyle={{ color: '#9ca3af' }} />
                <Bar dataKey="Actual" fill="#3b82f6" radius={[4,4,0,0]} />
                <Bar dataKey="Predicted" fill="#8b5cf6" radius={[4,4,0,0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Chart 2: Feature Importance */}
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <h3 className="text-white font-semibold mb-1">Feature Importance</h3>
          <p className="text-gray-500 text-xs mb-4">
            Which input columns had the most influence on predictions. Higher = more important.
          </p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={featureImportance?.slice(0, 8)}
              layout="vertical" // horizontal bars
              margin={{ left: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
              <XAxis type="number" stroke="#6b7280" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <YAxis
                type="category"
                dataKey="feature"
                width={90}
                tick={{ fill: '#9ca3af', fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }}
                formatter={(val) => [val.toFixed(4), 'Importance']}
              />
              <Bar dataKey="importance" radius={[0,4,4,0]}>
                {/* Color each bar differently for visual variety */}
                {featureImportance?.slice(0, 8).map((_, i) => (
                  <Cell
                    key={i}
                    fill={['#3b82f6','#8b5cf6','#10b981','#f59e0b','#ef4444','#06b6d4','#84cc16','#f97316'][i % 8]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Train another model CTA */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h3 className="text-white font-medium">Want to try a different model?</h3>
          <p className="text-gray-400 text-sm">Go back and train with a different algorithm or target column.</p>
        </div>
        <Link
          to="/upload"
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          New Training Run
        </Link>
      </div>
    </div>
  )
}
