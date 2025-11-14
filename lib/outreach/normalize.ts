import type { CSVRow, CSVFieldMapping } from '@/types/outreach'

interface NormalizedLead {
  firstName?: string
  lastName?: string
  fullName?: string
  email?: string
  phone?: string
  linkedinUrl?: string
  title?: string
  companyName?: string
  website?: string
  industry?: string
  employeeCount?: number
  revenueBand?: string
  country?: string
  techStack?: any
  marketingPlatforms?: any
  socialMedia?: any
  enrichmentData?: any
  personalizationNotes?: string
  customVariables?: any
}

/**
 * Normalize a CSV row to a lead object using field mapping
 */
export function normalizeLeadData(
  row: CSVRow,
  mapping: CSVFieldMapping
): NormalizedLead {
  const lead: NormalizedLead = {}

  // Apply field mapping
  Object.entries(mapping).forEach(([csvField, leadField]) => {
    const value = row[csvField]
    if (value !== undefined && value !== null && value !== '') {
      ;(lead as any)[leadField] = value
    }
  })

  // Split full name if provided but first/last names aren't
  if (lead.fullName && !lead.firstName && !lead.lastName) {
    const nameParts = splitFullName(lead.fullName)
    lead.firstName = nameParts.firstName
    lead.lastName = nameParts.lastName
  }

  // Combine first/last name if full name isn't provided
  if (!lead.fullName && (lead.firstName || lead.lastName)) {
    lead.fullName = [lead.firstName, lead.lastName].filter(Boolean).join(' ')
  }

  // Normalize website URL
  if (lead.website) {
    lead.website = normalizeUrl(lead.website)
  }

  // Normalize LinkedIn URL
  if (lead.linkedinUrl) {
    lead.linkedinUrl = normalizeLinkedInUrl(lead.linkedinUrl)
  }

  // Parse employee count as number
  if (lead.employeeCount && typeof lead.employeeCount === 'string') {
    lead.employeeCount = parseEmployeeCount(lead.employeeCount)
  }

  // Normalize email
  if (lead.email) {
    lead.email = lead.email.toString().toLowerCase().trim()
  }

  // Parse JSON fields if they're strings
  const jsonFields = ['techStack', 'marketingPlatforms', 'socialMedia', 'enrichmentData', 'customVariables']
  jsonFields.forEach((field) => {
    if ((lead as any)[field] && typeof (lead as any)[field] === 'string') {
      try {
        ;(lead as any)[field] = JSON.parse((lead as any)[field])
      } catch {
        // If not valid JSON, convert to array
        ;(lead as any)[field] = [(lead as any)[field]]
      }
    }
  })

  return lead
}

/**
 * Split a full name into first and last name
 */
function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const trimmed = fullName.trim()
  const parts = trimmed.split(/\s+/)

  if (parts.length === 0) {
    return { firstName: '', lastName: '' }
  }

  if (parts.length === 1) {
    return { firstName: parts[0], lastName: '' }
  }

  // First part is first name, rest is last name
  const firstName = parts[0]
  const lastName = parts.slice(1).join(' ')

  return { firstName, lastName }
}

/**
 * Normalize a URL to a standard format
 */
function normalizeUrl(url: string): string {
  let normalized = url.toString().trim().toLowerCase()

  // Remove protocol
  normalized = normalized.replace(/^https?:\/\//, '')

  // Remove www.
  normalized = normalized.replace(/^www\./, '')

  // Remove trailing slash
  normalized = normalized.replace(/\/$/, '')

  // Remove path (keep only domain)
  normalized = normalized.split('/')[0]

  return normalized
}

/**
 * Normalize a LinkedIn URL
 */
function normalizeLinkedInUrl(url: string): string {
  let normalized = url.toString().trim()

  // If it's just a username, make it a full URL
  if (!normalized.includes('linkedin.com')) {
    normalized = `https://www.linkedin.com/in/${normalized.replace(/^@/, '')}`
  }

  // Ensure it has https://
  if (!normalized.startsWith('http')) {
    normalized = `https://${normalized}`
  }

  // Remove trailing slash
  normalized = normalized.replace(/\/$/, '')

  return normalized
}

/**
 * Parse employee count from various formats
 */
function parseEmployeeCount(value: string | number): number {
  if (typeof value === 'number') {
    return value
  }

  const str = value.toString().trim()

  // Handle ranges like "10-50", "1-10", etc.
  const rangeMatch = str.match(/(\d+)\s*-\s*(\d+)/)
  if (rangeMatch) {
    const min = parseInt(rangeMatch[1], 10)
    const max = parseInt(rangeMatch[2], 10)
    return Math.floor((min + max) / 2) // Return average
  }

  // Handle "1000+" format
  const plusMatch = str.match(/(\d+)\+/)
  if (plusMatch) {
    return parseInt(plusMatch[1], 10)
  }

  // Try direct parsing
  const parsed = parseInt(str.replace(/[^0-9]/g, ''), 10)
  return isNaN(parsed) ? 0 : parsed
}

/**
 * Merge company-level data with existing lead
 */
export function mergeCompanyData(
  existingLead: NormalizedLead,
  companyData: NormalizedLead
): NormalizedLead {
  const merged = { ...existingLead }

  // Only merge company-level fields if they're not already set
  const companyFields = [
    'industry',
    'employeeCount',
    'revenueBand',
    'website',
    'country',
    'techStack',
    'marketingPlatforms',
    'socialMedia',
  ]

  companyFields.forEach((field) => {
    if (!merged[field as keyof NormalizedLead] && companyData[field as keyof NormalizedLead]) {
      ;(merged as any)[field] = (companyData as any)[field]
    }
  })

  // Merge enrichment data
  if (companyData.enrichmentData) {
    merged.enrichmentData = {
      ...merged.enrichmentData,
      ...companyData.enrichmentData,
    }
  }

  return merged
}

/**
 * Find matching leads by company name or website
 */
export function findMatchKey(lead: NormalizedLead): string | null {
  if (lead.website) {
    return `website:${normalizeUrl(lead.website)}`
  }

  if (lead.companyName) {
    return `company:${lead.companyName.toLowerCase().trim()}`
  }

  return null
}
