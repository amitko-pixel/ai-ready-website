'use client'

import { useEffect, useState } from 'react'
import type { CSVFieldMapping } from '@/types/outreach'

interface FieldMapperProps {
  headers: string[]
  fileType: 'person-level' | 'company-level'
  initialMapping: CSVFieldMapping
  onChange: (mapping: CSVFieldMapping) => void
}

// Field definitions for person-level leads
const PERSON_FIELDS = [
  { value: 'firstName', label: 'First Name', aliases: ['first_name', 'firstname', 'first', 'fname', 'given_name'] },
  { value: 'lastName', label: 'Last Name', aliases: ['last_name', 'lastname', 'last', 'lname', 'surname', 'family_name'] },
  { value: 'fullName', label: 'Full Name', aliases: ['full_name', 'fullname', 'name', 'contact_name', 'contact'] },
  { value: 'email', label: 'Email', aliases: ['email', 'email_address', 'e-mail', 'mail', 'contact_email'] },
  { value: 'phone', label: 'Phone', aliases: ['phone', 'phone_number', 'mobile', 'telephone', 'tel', 'contact_phone'] },
  { value: 'linkedinUrl', label: 'LinkedIn URL', aliases: ['linkedin', 'linkedin_url', 'linkedin_profile', 'li_url'] },
  { value: 'title', label: 'Title/Position', aliases: ['title', 'position', 'job_title', 'role', 'designation'] },
  { value: 'companyName', label: 'Company Name', aliases: ['company', 'company_name', 'organization', 'employer'] },
  { value: 'website', label: 'Company Website', aliases: ['website', 'company_website', 'url', 'domain', 'company_url'] },
  { value: 'industry', label: 'Industry', aliases: ['industry', 'sector', 'vertical', 'business_type'] },
  { value: 'employeeCount', label: 'Employee Count', aliases: ['employees', 'employee_count', 'company_size', 'team_size', 'headcount'] },
  { value: 'revenueBand', label: 'Revenue', aliases: ['revenue', 'revenue_band', 'revenue_estimate', 'annual_revenue', 'arr'] },
  { value: 'country', label: 'Country', aliases: ['country', 'location', 'region', 'nation'] },
  { value: 'personalizationNotes', label: 'Notes', aliases: ['notes', 'comments', 'personalization', 'custom_notes'] },
]

// Field definitions for company-level data
const COMPANY_FIELDS = [
  { value: 'companyName', label: 'Company Name', aliases: ['company', 'company_name', 'organization', 'business_name'] },
  { value: 'website', label: 'Website', aliases: ['website', 'domain', 'url', 'company_website'] },
  { value: 'industry', label: 'Industry', aliases: ['industry', 'sector', 'vertical', 'business_type'] },
  { value: 'employeeCount', label: 'Employee Count', aliases: ['employees', 'employee_count', 'size', 'company_size', 'headcount'] },
  { value: 'revenueBand', label: 'Revenue', aliases: ['revenue', 'revenue_band', 'annual_revenue', 'revenue_estimate', 'arr'] },
  { value: 'country', label: 'Country', aliases: ['country', 'location', 'region', 'headquarters'] },
  { value: 'techStack', label: 'Tech Stack (JSON)', aliases: ['tech_stack', 'technologies', 'key_technologies', 'tech'] },
  { value: 'marketingPlatforms', label: 'Marketing Platforms (JSON)', aliases: ['marketing_platforms', 'email_marketing_platform', 'crm'] },
  { value: 'socialMedia', label: 'Social Media (JSON)', aliases: ['social_media', 'instagram', 'tiktok', 'social'] },
]

// Auto-detect field mapping based on CSV headers
function autoDetectMapping(headers: string[], fields: typeof PERSON_FIELDS): CSVFieldMapping {
  const mapping: CSVFieldMapping = {}

  headers.forEach((header) => {
    const normalizedHeader = header.toLowerCase().trim().replace(/[^a-z0-9]/g, '_')

    for (const field of fields) {
      const normalizedAliases = field.aliases.map((alias) =>
        alias.toLowerCase().trim().replace(/[^a-z0-9]/g, '_')
      )

      if (normalizedAliases.includes(normalizedHeader)) {
        mapping[header] = field.value
        break
      }
    }
  })

  return mapping
}

export default function FieldMapper({
  headers,
  fileType,
  initialMapping,
  onChange,
}: FieldMapperProps) {
  const fields = fileType === 'person-level' ? PERSON_FIELDS : COMPANY_FIELDS
  const [mapping, setMapping] = useState<CSVFieldMapping>(initialMapping)

  // Auto-detect mapping when headers or file type changes
  useEffect(() => {
    if (Object.keys(initialMapping).length === 0) {
      const detected = autoDetectMapping(headers, fields)
      setMapping(detected)
      onChange(detected)
    }
  }, [headers, fileType])

  const handleMappingChange = (csvColumn: string, leadField: string) => {
    const newMapping = { ...mapping }
    if (leadField === 'none') {
      delete newMapping[csvColumn]
    } else {
      newMapping[csvColumn] = leadField
    }
    setMapping(newMapping)
    onChange(newMapping)
  }

  const mappedFields = new Set(Object.values(mapping))
  const unmappedRequired = fields
    .filter((f) => ['email', 'companyName', 'website'].includes(f.value))
    .filter((f) => !mappedFields.has(f.value))

  return (
    <div className="space-y-4">
      {unmappedRequired.length > 0 && (
        <div className="p-3 bg-yellow-500/10 border border-yellow-500/50 rounded-md">
          <p className="text-yellow-500 text-sm">
            <strong>Warning:</strong> Some recommended fields are not mapped:{' '}
            {unmappedRequired.map((f) => f.label).join(', ')}
          </p>
        </div>
      )}

      <div className="space-y-2">
        {headers.map((header) => (
          <div
            key={header}
            className="flex items-center justify-between p-3 bg-heat-10 rounded-md"
          >
            <div className="flex-1 min-w-0 mr-4">
              <p className="font-medium text-heat-100 truncate">{header}</p>
            </div>
            <div className="w-64">
              <select
                value={mapping[header] || 'none'}
                onChange={(e) => handleMappingChange(header, e.target.value)}
                className="w-full px-3 py-2 bg-heat-5 border border-heat-20 rounded-md text-heat-100 text-sm focus:outline-none focus:ring-2 focus:ring-heat-60"
              >
                <option value="none">Don't import</option>
                <optgroup label="Standard Fields">
                  {fields.map((field) => (
                    <option key={field.value} value={field.value}>
                      {field.label}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>
        ))}
      </div>

      <div className="p-3 bg-heat-10 rounded-md">
        <p className="text-sm text-heat-60">
          <strong>Mapped:</strong> {Object.keys(mapping).length} of {headers.length} columns
        </p>
      </div>
    </div>
  )
}
