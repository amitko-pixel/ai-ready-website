'use client'

import { useState } from 'react'
import CSVUploader from '@/components/outreach/upload/CSVUploader'
import UploadHistory from '@/components/outreach/upload/UploadHistory'

export default function UploadPage() {
  const [refreshKey, setRefreshKey] = useState(0)

  const handleUploadComplete = () => {
    setRefreshKey((prev) => prev + 1)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-heat-100">Upload Leads</h1>
        <p className="text-heat-60 mt-2">
          Import leads from CSV files. Supports both person-level and company-level data.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <CSVUploader onUploadComplete={handleUploadComplete} />
        </div>

        <div>
          <div className="bg-heat-5 border border-heat-20 rounded-lg p-6 sticky top-6">
            <h2 className="text-lg font-bold text-heat-100 mb-4">CSV Format Guide</h2>
            <div className="space-y-4 text-sm text-heat-60">
              <div>
                <h3 className="font-semibold text-heat-80 mb-2">Person-Level Fields</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>contact_name / first_name / last_name</li>
                  <li>email</li>
                  <li>phone</li>
                  <li>linkedin_url</li>
                  <li>title</li>
                  <li>company_name</li>
                  <li>company_website</li>
                </ul>
              </div>

              <div>
                <h3 className="font-semibold text-heat-80 mb-2">Company-Level Fields</h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>company_name / website</li>
                  <li>industry</li>
                  <li>employee_count / size</li>
                  <li>revenue_estimate / annual_revenue</li>
                  <li>tech_stack / key_technologies</li>
                  <li>email_marketing_platform</li>
                </ul>
              </div>

              <div className="pt-4 border-t border-heat-20">
                <p className="text-xs">
                  <strong>Note:</strong> The system will auto-detect fields and suggest mappings.
                  You can manually adjust mappings before finalizing the upload.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <UploadHistory key={refreshKey} />
    </div>
  )
}
