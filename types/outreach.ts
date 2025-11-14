// Type definitions for Outreach Automation System

export type LeadStatus = 'new' | 'contacted' | 'replied' | 'converted' | 'bounced' | 'unsubscribed'
export type SequenceStatus = 'pending' | 'active' | 'paused' | 'completed' | 'failed'
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed'
export type ActivityType =
  | 'email_sent'
  | 'email_opened'
  | 'email_clicked'
  | 'email_replied'
  | 'email_bounced'
  | 'linkedin_visit'
  | 'linkedin_connect_sent'
  | 'linkedin_connected'
  | 'linkedin_message_sent'
  | 'linkedin_replied'
  | 'status_changed'
  | 'note_added'
  | 'field_updated'

export type SequenceStepType =
  | 'email'
  | 'linkedin_visit'
  | 'linkedin_connect'
  | 'linkedin_message'
  | 'wait'

export type TemplateType = 'email' | 'linkedin'

// CSV Upload Types
export interface CSVRow {
  [key: string]: string | number | null | undefined
}

export interface CSVFieldMapping {
  [csvColumn: string]: string // Maps CSV column to Lead field
}

export interface DetectedField {
  csvColumn: string
  suggestedField: string
  confidence: number
}

export interface CSVUploadResult {
  success: boolean
  uploadId: string
  recordCount: number
  successCount: number
  errorCount: number
  mergedCount: number
  errors?: Array<{ row: number; error: string }>
}

// Lead Types
export interface LeadFilters {
  search?: string
  status?: LeadStatus[]
  industry?: string[]
  country?: string[]
  revenueBand?: string[]
  sequenceId?: string
  campaignId?: string
  tags?: string[]
  hasEmail?: boolean
  hasLinkedin?: boolean
  unsubscribed?: boolean
}

export interface BulkAction {
  leadIds: string[]
  action: 'assign_sequence' | 'update_status' | 'add_tag' | 'remove_tag' | 'delete' | 'pause_sequence' | 'resume_sequence'
  data?: any
}

// Template Types
export interface TemplateVariable {
  name: string
  defaultValue?: string
  required: boolean
}

export interface ParsedTemplate {
  body: string
  variables: TemplateVariable[]
}

// Sequence Types
export interface SequenceStepCondition {
  type: 'if_opened' | 'if_replied' | 'if_clicked' | 'if_connected' | 'if_bounced' | 'always'
  waitFor?: 'reply' | 'open' | 'click' | 'connection'
  timeout?: number // hours
  actionOnTimeout?: 'continue' | 'end' | 'skip'
}

export interface SequenceSettings {
  randomizeDelay: boolean
  respectTimeWindows: boolean
  stopOnReply: boolean
  stopOnBounce: boolean
  maxAttempts?: number
}

// Analytics Types
export interface CampaignMetrics {
  totalLeads: number
  emailsSent: number
  emailsOpened: number
  emailsClicked: number
  emailsReplied: number
  emailsBounced: number
  linkedinActionsSent: number
  linkedinConnections: number
  linkedinReplies: number
  conversions: number
  openRate: number
  clickRate: number
  replyRate: number
  bounceRate: number
  conversionRate: number
}

export interface DailyMetrics {
  date: string
  emailsSent: number
  emailsOpened: number
  emailsReplied: number
  linkedinActionsSent: number
  linkedinConnections: number
}

// Outreach Engine Types
export interface EmailPayload {
  to: string
  subject: string
  body: string
  leadId: string
  trackingId?: string
}

export interface LinkedInPayload {
  type: 'visit' | 'connect' | 'message'
  profileUrl: string
  message?: string
  leadId: string
}

export interface ThrottleSettings {
  minDelay: number
  maxDelay: number
  dailyLimit: number
  timeWindow?: {
    start: string // "09:00"
    end: string // "17:00"
    timezone: string
  }
}
