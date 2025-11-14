'use client'

import type { CSVRow } from '@/types/outreach'

interface CSVPreviewProps {
  data: CSVRow[]
  headers: string[]
}

export default function CSVPreview({ data, headers }: CSVPreviewProps) {
  const previewData = data.slice(0, 5) // Show first 5 rows

  return (
    <div>
      <h4 className="text-sm font-semibold text-heat-100 mb-3">Preview</h4>
      <div className="overflow-x-auto border border-heat-20 rounded-lg">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-heat-10 border-b border-heat-20">
              {headers.map((header, index) => (
                <th
                  key={index}
                  className="px-4 py-2 text-left text-heat-100 font-semibold whitespace-nowrap"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {previewData.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="border-b border-heat-20 hover:bg-heat-5 transition-colors"
              >
                {headers.map((header, colIndex) => (
                  <td
                    key={colIndex}
                    className="px-4 py-2 text-heat-60 whitespace-nowrap max-w-xs truncate"
                    title={String(row[header] || '')}
                  >
                    {String(row[header] || '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data.length > 5 && (
        <p className="text-xs text-heat-60 mt-2">
          Showing 5 of {data.length} rows
        </p>
      )}
    </div>
  )
}
