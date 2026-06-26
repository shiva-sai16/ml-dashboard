// ============================================================
// pages/UploadPage.jsx — CSV Upload with Drag & Drop
//
// Uses react-dropzone for drag-and-drop file handling.
// After upload, shows a preview and column analysis,
// then links to the Train page.
// ============================================================

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { Upload, FileText, CheckCircle, ArrowRight, Table } from 'lucide-react'
import toast from 'react-hot-toast'

export default function UploadPage() {
  const [uploading, setUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState(null) // analysis result after upload
  const navigate = useNavigate()

  // -------------------------------------------------------
  // onDrop: called when user drops or selects a file
  // useCallback memoizes the function (performance optimization)
  // -------------------------------------------------------
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0]
    if (!file) return

    // Only allow CSV files
    if (!file.name.endsWith('.csv')) {
      toast.error('Please upload a CSV file')
      return
    }

    setUploading(true)
    try {
      // FormData is required for file uploads (multipart/form-data)
      const formData = new FormData()
      formData.append('file', file) // "file" matches the field name Multer expects

      // For file uploads, we override Content-Type so axios sets it correctly
      const res = await api.post('/datasets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      setUploadResult(res.data.dataset)
      toast.success('Dataset uploaded and analyzed! ✅')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }, [])

  // useDropzone hook sets up drag-and-drop area
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/csv': ['.csv'] },  // only accept CSV mime type
    maxFiles: 1,
    disabled: uploading
  })

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Upload Dataset</h1>
        <p className="text-gray-400 mt-1">Upload a CSV file. We'll analyze it and let you pick what to predict.</p>
      </div>

      {/* Drop Zone — only show if no file uploaded yet */}
      {!uploadResult && (
        <div
          {...getRootProps()} // spread dropzone props onto this div
          className={`border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-colors ${
            isDragActive
              ? 'border-blue-500 bg-blue-500/10'
              : 'border-gray-700 hover:border-gray-600 bg-gray-900/50'
          } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {/* Input hidden by dropzone, triggered on click */}
          <input {...getInputProps()} />

          {uploading ? (
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500" />
              <p className="text-gray-300 text-lg">Uploading & analyzing...</p>
              <p className="text-gray-500 text-sm">The Python ML service is reading your CSV</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="p-5 bg-blue-600/20 rounded-2xl">
                <Upload size={40} className="text-blue-400" />
              </div>
              <div>
                <p className="text-white text-xl font-medium">
                  {isDragActive ? 'Drop your CSV here!' : 'Drag & drop your CSV file'}
                </p>
                <p className="text-gray-400 mt-2">or click to browse — max 10MB</p>
              </div>
              <div className="flex gap-6 text-sm text-gray-500">
                <span>✓ Linear Regression</span>
                <span>✓ Logistic Regression</span>
                <span>✓ Random Forest</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Upload Result — shown after successful upload */}
      {uploadResult && (
        <div className="space-y-6">
          {/* Success banner */}
          <div className="flex items-center gap-3 bg-green-900/30 border border-green-800 rounded-xl p-4">
            <CheckCircle className="text-green-400 flex-shrink-0" size={24} />
            <div>
              <p className="text-green-300 font-medium">Dataset analyzed successfully!</p>
              <p className="text-green-500 text-sm">{uploadResult.originalName}</p>
            </div>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Rows', value: uploadResult.rows?.toLocaleString() },
              { label: 'Columns', value: uploadResult.columns },
              { label: 'Status', value: '✅ Ready' }
            ].map(({ label, value }) => (
              <div key={label} className="bg-gray-900 border border-gray-800 rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="text-gray-400 text-sm mt-1">{label}</p>
              </div>
            ))}
          </div>

          {/* Column analysis table */}
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 p-4 border-b border-gray-800">
              <Table size={18} className="text-gray-400" />
              <h3 className="text-white font-medium">Column Analysis</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-800/50">
                    {['Column Name', 'Type', 'Unique Values', 'Missing'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-gray-400 font-medium">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {uploadResult.columnInfo?.map((col, i) => (
                    <tr key={i} className="border-t border-gray-800 hover:bg-gray-800/30">
                      <td className="px-4 py-3 text-white font-mono">{col.name}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          col.is_numeric
                            ? 'bg-blue-900/50 text-blue-400'
                            : 'bg-purple-900/50 text-purple-400'
                        }`}>
                          {col.is_numeric ? 'Numeric' : 'Categorical'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-300">{col.unique_values}</td>
                      <td className="px-4 py-3">
                        <span className={col.missing > 0 ? 'text-yellow-400' : 'text-green-400'}>
                          {col.missing}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => setUploadResult(null)}
              className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors"
            >
              Upload Another
            </button>
            <button
              onClick={() => navigate(`/train/${uploadResult.id}`)}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-xl transition-colors"
            >
              Train a Model <ArrowRight size={18} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
