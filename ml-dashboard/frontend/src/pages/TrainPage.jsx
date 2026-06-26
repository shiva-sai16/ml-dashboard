// ============================================================
// pages/TrainPage.jsx — Model Configuration & Training
//
// User picks: target column + model type → clicks Train
// Shows a loading state while Python trains the model
// On success → redirects to result detail page
// ============================================================

import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { FlaskConical, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'

// Model options with descriptions
const MODEL_OPTIONS = [
  {
    value: 'linear_regression',
    label: 'Linear Regression',
    desc: 'Predicts continuous numbers (e.g., price, temperature). Best when target is numeric with many values.',
    color: 'blue'
  },
  {
    value: 'logistic_regression',
    label: 'Logistic Regression',
    desc: 'Predicts categories (e.g., yes/no, spam/not spam). Best for binary or small multi-class problems.',
    color: 'purple'
  },
  {
    value: 'random_forest',
    label: 'Random Forest',
    desc: 'An ensemble of decision trees. Works for both regression and classification. Usually the most accurate.',
    color: 'green'
  }
]

export default function TrainPage() {
  // useParams extracts :datasetId from the URL
  const { datasetId } = useParams()
  const navigate = useNavigate()

  const [dataset, setDataset] = useState(null)
  const [targetColumn, setTargetColumn] = useState('')
  const [modelType, setModelType] = useState('random_forest')
  const [training, setTraining] = useState(false)
  const [loadingDataset, setLoadingDataset] = useState(true)

  // Fetch the dataset to show its columns
  useEffect(() => {
    const fetchDataset = async () => {
      try {
        const res = await api.get(`/datasets/${datasetId}`)
        setDataset(res.data.dataset)
        // Pre-select the last column as target (common convention)
        const cols = res.data.dataset.columnInfo
        if (cols?.length > 0) setTargetColumn(cols[cols.length - 1].name)
      } catch (err) {
        toast.error('Dataset not found')
        navigate('/upload')
      } finally {
        setLoadingDataset(false)
      }
    }
    fetchDataset()
  }, [datasetId])

  const handleTrain = async () => {
    if (!targetColumn) {
      toast.error('Please select a target column')
      return
    }
    setTraining(true)
    try {
      const res = await api.post('/models/train', {
        datasetId,
        targetColumn,
        modelType
      })
      toast.success('Model trained successfully! 🎉')
      // Navigate to the result detail page
      navigate(`/results/${res.data.result.id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Training failed')
    } finally {
      setTraining(false)
    }
  }

  if (loadingDataset) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-500" />
      </div>
    )
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Configure Training</h1>
        <p className="text-gray-400 mt-1">
          Dataset: <span className="text-blue-400">{dataset?.originalName}</span>
          {' · '}{dataset?.rows?.toLocaleString()} rows · {dataset?.columns} columns
        </p>
      </div>

      {/* Step 1: Pick target column */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-6">
        <h2 className="text-white font-semibold text-lg mb-2">
          Step 1: Choose Target Column
        </h2>
        <p className="text-gray-400 text-sm mb-4">
          This is the column you want to <strong className="text-white">predict</strong>.
          All other columns will be used as input features.
        </p>
        <div className="relative">
          <select
            value={targetColumn}
            onChange={(e) => setTargetColumn(e.target.value)}
            className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white appearance-none focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="">-- Select a column --</option>
            {dataset?.columnInfo?.map((col) => (
              <option key={col.name} value={col.name}>
                {col.name} ({col.is_numeric ? 'Numeric' : 'Categorical'} · {col.unique_values} unique)
              </option>
            ))}
          </select>
          {/* Custom dropdown arrow */}
          <ChevronDown size={18} className="absolute right-3 top-3.5 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Step 2: Pick model type */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 mb-8">
        <h2 className="text-white font-semibold text-lg mb-2">
          Step 2: Choose Model Type
        </h2>
        <p className="text-gray-400 text-sm mb-4">
          Not sure? Pick <strong className="text-white">Random Forest</strong> — it works well on most datasets.
        </p>
        <div className="space-y-3">
          {MODEL_OPTIONS.map((model) => (
            <label
              key={model.value}
              className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                modelType === model.value
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-gray-700 hover:border-gray-600 bg-gray-800/50'
              }`}
            >
              {/* Radio input — hidden but functional */}
              <input
                type="radio"
                name="modelType"
                value={model.value}
                checked={modelType === model.value}
                onChange={() => setModelType(model.value)}
                className="mt-1 accent-blue-500"
              />
              <div>
                <p className="text-white font-medium">{model.label}</p>
                <p className="text-gray-400 text-sm mt-1">{model.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Train button */}
      <button
        onClick={handleTrain}
        disabled={training || !targetColumn}
        className="w-full flex items-center justify-center gap-3 py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-lg rounded-2xl transition-colors"
      >
        {training ? (
          <>
            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-white" />
            Training... this may take up to a minute
          </>
        ) : (
          <>
            <FlaskConical size={22} />
            Train Model
          </>
        )}
      </button>

      {training && (
        <p className="text-center text-gray-500 text-sm mt-3">
          The Python service is preprocessing data, training, and computing metrics...
        </p>
      )}
    </div>
  )
}
