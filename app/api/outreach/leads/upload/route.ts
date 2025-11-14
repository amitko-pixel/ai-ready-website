import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAuth } from '@/lib/session'
import { normalizeLeadData, mergeCompanyData, findMatchKey } from '@/lib/outreach/normalize'
import type { CSVRow, CSVFieldMapping } from '@/types/outreach'

interface UploadRequest {
  data: CSVRow[]
  headers: string[]
  fileType: 'person-level' | 'company-level'
  fieldMapping: CSVFieldMapping
  filename: string
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()
    const body: UploadRequest = await request.json()

    const { data, headers, fileType, fieldMapping, filename } = body

    if (!data || !Array.isArray(data) || data.length === 0) {
      return NextResponse.json({ error: 'No data provided' }, { status: 400 })
    }

    // Create CSV upload record
    const csvUpload = await prisma.cSVUpload.create({
      data: {
        userId: (user as any).id,
        filename,
        fileType,
        recordCount: data.length,
        schemaMapping: fieldMapping,
        originalHeaders: headers,
      },
    })

    let successCount = 0
    let errorCount = 0
    let mergedCount = 0
    const errors: Array<{ row: number; error: string }> = []

    // Process leads based on file type
    if (fileType === 'person-level') {
      // Create or update person-level leads
      for (let i = 0; i < data.length; i++) {
        try {
          const row = data[i]
          const normalizedData = normalizeLeadData(row, fieldMapping)

          // Skip if no email and no LinkedIn URL
          if (!normalizedData.email && !normalizedData.linkedinUrl) {
            errors.push({
              row: i + 1,
              error: 'Lead must have either email or LinkedIn URL',
            })
            errorCount++
            continue
          }

          await prisma.lead.create({
            data: {
              firstName: normalizedData.firstName,
              lastName: normalizedData.lastName,
              fullName: normalizedData.fullName,
              email: normalizedData.email,
              phone: normalizedData.phone,
              linkedinUrl: normalizedData.linkedinUrl,
              title: normalizedData.title,
              companyName: normalizedData.companyName,
              website: normalizedData.website,
              industry: normalizedData.industry,
              employeeCount: normalizedData.employeeCount,
              revenueBand: normalizedData.revenueBand,
              country: normalizedData.country,
              techStack: normalizedData.techStack || null,
              marketingPlatforms: normalizedData.marketingPlatforms || null,
              socialMedia: normalizedData.socialMedia || null,
              enrichmentData: normalizedData.enrichmentData || null,
              personalizationNotes: normalizedData.personalizationNotes,
              customVariables: normalizedData.customVariables || null,
              sourceFile: filename,
              csvUploadId: csvUpload.id,
            },
          })

          successCount++
        } catch (error: any) {
          errors.push({ row: i + 1, error: error.message })
          errorCount++
        }
      }
    } else {
      // Company-level data: merge with existing leads
      for (let i = 0; i < data.length; i++) {
        try {
          const row = data[i]
          const companyData = normalizeLeadData(row, fieldMapping)

          // Find match key for merging
          const matchKey = findMatchKey(companyData)
          if (!matchKey) {
            errors.push({
              row: i + 1,
              error: 'Company data must have either company_name or website',
            })
            errorCount++
            continue
          }

          // Find existing leads to merge with
          const [keyType, keyValue] = matchKey.split(':')
          let whereClause: any = {}

          if (keyType === 'website') {
            whereClause = { website: keyValue }
          } else if (keyType === 'company') {
            whereClause = { companyName: { contains: keyValue, mode: 'insensitive' } }
          }

          const existingLeads = await prisma.lead.findMany({
            where: whereClause,
          })

          if (existingLeads.length > 0) {
            // Merge company data with existing leads
            for (const existingLead of existingLeads) {
              const mergedData = mergeCompanyData(existingLead as any, companyData)

              await prisma.lead.update({
                where: { id: existingLead.id },
                data: {
                  industry: mergedData.industry,
                  employeeCount: mergedData.employeeCount,
                  revenueBand: mergedData.revenueBand,
                  website: mergedData.website,
                  country: mergedData.country,
                  techStack: mergedData.techStack || null,
                  marketingPlatforms: mergedData.marketingPlatforms || null,
                  socialMedia: mergedData.socialMedia || null,
                  enrichmentData: mergedData.enrichmentData || null,
                },
              })

              mergedCount++
            }
          } else {
            // No existing leads, create a company-level lead placeholder
            await prisma.lead.create({
              data: {
                companyName: companyData.companyName,
                website: companyData.website,
                industry: companyData.industry,
                employeeCount: companyData.employeeCount,
                revenueBand: companyData.revenueBand,
                country: companyData.country,
                techStack: companyData.techStack || null,
                marketingPlatforms: companyData.marketingPlatforms || null,
                socialMedia: companyData.socialMedia || null,
                enrichmentData: companyData.enrichmentData || null,
                sourceFile: filename,
                csvUploadId: csvUpload.id,
              },
            })
            successCount++
          }
        } catch (error: any) {
          errors.push({ row: i + 1, error: error.message })
          errorCount++
        }
      }
    }

    // Update upload statistics
    await prisma.cSVUpload.update({
      where: { id: csvUpload.id },
      data: {
        successCount,
        errorCount,
        mergedCount,
      },
    })

    return NextResponse.json({
      success: true,
      uploadId: csvUpload.id,
      recordCount: data.length,
      successCount,
      errorCount,
      mergedCount,
      errors: errors.slice(0, 10), // Return first 10 errors only
    })
  } catch (error: any) {
    console.error('CSV upload error:', error)
    return NextResponse.json(
      { error: error.message || 'Upload failed' },
      { status: 500 }
    )
  }
}
