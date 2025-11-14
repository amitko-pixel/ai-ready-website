'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Papa from 'papaparse'
import { IconUpload, IconFile, IconX, IconCheck, IconAlertCircle } from '@tabler/icons-react'
import FieldMapper from './FieldMapper'
import CSVPreview from './CSVPreview'
import type { CSVRow, CSVFieldMapping } from '@/types/outreach'

interface CSVUploaderProps {
  onUploadComplete?: () => void
}

type UploadStep = 'upload' | 'preview' | 'mapping' | 'uploading' | 'complete' | 'error'

export default function CSVUploader({ onUploadComplete }: CSVUploaderProps) {
  const [step, setStep] = useState<UploadStep>('upload')
  const [file, setFile] = useState<File | null>(null)
  const [csvData, setCsvData] = useState<CSVRow[]>([])
  const [headers, setHeaders] = useState<string[]>([])
  const [fileType, setFileType] = useState<'person-level' | 'company-level'>('person-level')
  const [fieldMapping, setFieldMapping] = useState<CSVFieldMapping>({})
  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadResult, setUploadResult] = useState<any>(null)
  const [error, setError] = useState<string>('')

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (!file) return

    setFile(file)
    setError('')

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      preview: 100, // Preview first 100 rows
      complete: (results) => {
        if (results.data && results.data.length > 0) {
          setCsvData(results.data as CSVRow[])
          setHeaders(results.meta.fields || [])
          setStep('preview')
        } else {
          setError('CSV file is empty or invalid')
        }
      },
      error: (error) => {
        setError(`Failed to parse CSV: ${error.message}`)
      },
    })
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.csv'],
    },
    multiple: false,
  })

  const handleContinueToMapping = () => {
    setStep('mapping')
  }

  const handleUpload = async () => {
    if (!file) return

    setStep('uploading')
    setUploadProgress(0)

    // Parse full file
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const fullData = results.data as CSVRow[]

          const response = await fetch('/api/outreach/leads/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              data: fullData,
              headers: results.meta.fields || [],
              fileType,
              fieldMapping,
              filename: file.name,
            }),
          })

          const result = await response.json()

          if (!response.ok) {
            throw new Error(result.error || 'Upload failed')
          }

          setUploadResult(result)
          setStep('complete')
          onUploadComplete?.()
        } catch (err: any) {
          setError(err.message)
          setStep('error')
        }
      },
      error: (error) => {
        setError(`Failed to parse CSV: ${error.message}`)
        setStep('error')
      },
    })
  }

  const handleReset = () => {
    setStep('upload')
    setFile(null)
    setCsvData([])
    setHeaders([])
    setFieldMapping({})
    setUploadProgress(0)
    setUploadResult(null)
    setError('')
  }

  return (
    <div className="bg-heat-5 border border-heat-20 rounded-lg p-6">
      {step === 'upload' && (
        <div>
          <div
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
              transition-colors duration-200
              ${isDragActive
                ? 'border-heat-80 bg-heat-10'
                : 'border-heat-30 hover:border-heat-60'
              }
            `}
          >
            <input {...getInputProps()} />
            <IconUpload className="mx-auto text-heat-60 mb-4" size={48} />
            <h3 className="text-lg font-semibold text-heat-100 mb-2">
              {isDragActive ? 'Drop CSV file here' : 'Drag & drop CSV file here'}
            </h3>
            <p className="text-sm text-heat-60">or click to browse</p>
          </div>

          {error && (
            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/50 rounded-md flex items-start space-x-2">
              <IconAlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={18} />
              <p className="text-red-500 text-sm">{error}</p>
            </div>
          )}
        </div>
      )}

      {step === 'preview' && file && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <IconFile className="text-heat-60" size={24} />
              <div>
                <h3 className="font-semibold text-heat-100">{file.name}</h3>
                <p className="text-sm text-heat-60">
                  {csvData.length} rows • {headers.length} columns
                </p>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="text-heat-60 hover:text-heat-80"
            >
              <IconX size={20} />
            </button>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-heat-100 mb-2">
              File Type
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => setFileType('person-level')}
                className={`
                  px-4 py-2 rounded-md text-sm font-medium transition-colors
                  ${fileType === 'person-level'
                    ? 'bg-heat-80 text-black'
                    : 'bg-heat-10 text-heat-60 hover:bg-heat-15'
                  }
                `}
              >
                Person-Level
              </button>
              <button
                onClick={() => setFileType('company-level')}
                className={`
                  px-4 py-2 rounded-md text-sm font-medium transition-colors
                  ${fileType === 'company-level'
                    ? 'bg-heat-80 text-black'
                    : 'bg-heat-10 text-heat-60 hover:bg-heat-15'
                  }
                `}
              >
                Company-Level
              </button>
            </div>
          </div>

          <CSVPreview data={csvData} headers={headers} />

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-heat-10 text-heat-60 rounded-md hover:bg-heat-15 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleContinueToMapping}
              className="px-4 py-2 bg-heat-80 text-black rounded-md hover:bg-heat-90 transition-colors font-semibold"
            >
              Continue to Mapping
            </button>
          </div>
        </div>
      )}

      {step === 'mapping' && (
        <div>
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-heat-100 mb-2">Map Fields</h3>
            <p className="text-sm text-heat-60">
              Map CSV columns to lead fields. The system has auto-detected some mappings.
            </p>
          </div>

          <FieldMapper
            headers={headers}
            fileType={fileType}
            initialMapping={fieldMapping}
            onChange={setFieldMapping}
          />

          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={() => setStep('preview')}
              className="px-4 py-2 bg-heat-10 text-heat-60 rounded-md hover:bg-heat-15 transition-colors"
            >
              Back
            </button>
            <button
              onClick={handleUpload}
              className="px-4 py-2 bg-heat-80 text-black rounded-md hover:bg-heat-90 transition-colors font-semibold"
            >
              Upload Leads
            </button>
          </div>
        </div>
      )}

      {step === 'uploading' && (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-heat-20 border-t-heat-80 mb-4" />
          <h3 className="text-lg font-semibold text-heat-100 mb-2">Uploading...</h3>
          <p className="text-sm text-heat-60">Processing your CSV file</p>
        </div>
      )}

      {step === 'complete' && uploadResult && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-500/20 rounded-full mb-4">
            <IconCheck className="text-green-500" size={32} />
          </div>
          <h3 className="text-lg font-semibold text-heat-100 mb-2">Upload Complete!</h3>
          <div className="text-sm text-heat-60 space-y-1">
            <p>{uploadResult.successCount} leads imported successfully</p>
            {uploadResult.mergedCount > 0 && (
              <p>{uploadResult.mergedCount} company-level records merged</p>
            )}
            {uploadResult.errorCount > 0 && (
              <p className="text-red-500">{uploadResult.errorCount} errors</p>
            )}
          </div>
          <button
            onClick={handleReset}
            className="mt-6 px-4 py-2 bg-heat-80 text-black rounded-md hover:bg-heat-90 transition-colors font-semibold"
          >
            Upload Another File
          </button>
        </div>
      )}

      {step === 'error' && (
        <div className="text-center py-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-red-500/20 rounded-full mb-4">
            <IconAlertCircle className="text-red-500" size={32} />
          </div>
          <h3 className="text-lg font-semibold text-heat-100 mb-2">Upload Failed</h3>
          <p className="text-sm text-red-500 mb-6">{error}</p>
          <button
            onClick={handleReset}
            className="px-4 py-2 bg-heat-80 text-black rounded-md hover:bg-heat-90 transition-colors font-semibold"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  )
}
