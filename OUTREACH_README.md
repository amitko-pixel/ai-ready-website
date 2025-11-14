# Outreach Automation Webapp

A comprehensive outreach automation platform built with Next.js, Prisma, and TypeScript.

## ✅ Phase 1 Complete: Foundation + Lead Management

### What's Been Built

#### 1. Database Architecture (Prisma + PostgreSQL)
- **Complete schema** with 10+ tables:
  - `User` - User accounts with role-based access
  - `UserSettings` - Gmail OAuth, LinkedIn session, daily limits, throttling settings
  - `Lead` - Unified lead records with person + company data
  - `CSVUpload` - Upload tracking with schema mapping
  - `Template` - Email and LinkedIn message templates
  - `Sequence` - Multi-step outreach flows
  - `SequenceStep` - Individual steps in sequences
  - `Campaign` - Campaign tracking and analytics
  - `Activity` - Full activity history for all actions
  - `Job` - Background job tracking

#### 2. Authentication System
- **NextAuth.js** integration with credentials provider
- Secure password hashing with bcrypt
- Protected routes with middleware
- Session management
- Login/Register pages with form validation

#### 3. CSV Upload System
**Features:**
- ✅ Drag-and-drop file upload interface
- ✅ Real-time CSV parsing with Papa Parse
- ✅ Preview first 5 rows before processing
- ✅ Auto-field detection with 30+ aliases
- ✅ Manual field mapping UI
- ✅ Support for person-level and company-level CSVs
- ✅ Upload history tracking

**Supported Fields:**
- **Person-Level**: first_name, last_name, email, phone, linkedin_url, title, company_name, website, industry, employee_count, revenue_band, country, notes
- **Company-Level**: company_name, website, industry, size, annual_revenue, tech_stack, marketing_platforms, social_media

#### 4. Lead Normalization Engine
**Features:**
- ✅ Automatic name splitting (Full Name → First + Last)
- ✅ URL normalization (removes protocol, www, trailing slashes)
- ✅ LinkedIn URL standardization
- ✅ Employee count parsing (handles ranges like "10-50", "1000+")
- ✅ Email normalization (lowercase, trimmed)
- ✅ JSON field parsing (tech_stack, marketing_platforms, etc.)

#### 5. Company-Level Data Merging
**Algorithm:**
- ✅ Auto-match by `website` or `company_name`
- ✅ Merge company data into existing person-level leads
- ✅ Preserve person-level data, only enrich missing fields
- ✅ Create placeholder leads for companies without contacts
- ✅ Track merge statistics

#### 6. User Interface
**Pages Built:**
- ✅ `/outreach/login` - Login page
- ✅ `/outreach/register` - Registration page
- ✅ `/outreach/dashboard` - Main dashboard with stats
- ✅ `/outreach/upload` - CSV upload interface
- ✅ Protected route layout with navigation
- ✅ Responsive design with Tailwind CSS

**Components:**
- `OutreachNav` - Main navigation with active state
- `DashboardStats` - Stats cards (leads, sequences, campaigns, activities)
- `RecentActivity` - Activity feed with timestamps
- `CSVUploader` - Multi-step upload flow
- `CSVPreview` - Table preview of CSV data
- `FieldMapper` - Drag-and-drop field mapping
- `UploadHistory` - Recent uploads list

### Technology Stack

**Frontend:**
- Next.js 14.2.25 (App Router)
- React 18.2.0
- TypeScript 5.9.2
- Tailwind CSS 3.4.17
- React Dropzone 14.3.8
- Papa Parse 5.5.3
- Tabler Icons React
- date-fns 4.1.0

**Backend:**
- Prisma 6.19.0 (ORM)
- PostgreSQL (Database)
- NextAuth.js 4.24.13 (Authentication)
- bcrypt 6.0.0 (Password hashing)
- Zod 4.1.12 (Validation)

**Job Queue (Ready for Phase 2):**
- BullMQ 5.63.1
- ioredis 5.8.2
- Redis (for job queue)

**Email (Ready for Phase 2):**
- Nodemailer 7.0.10
- Gmail OAuth integration (configured in UserSettings)

### Environment Variables

Create a `.env` file:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/outreach_db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Redis (for job queue)
REDIS_URL="redis://localhost:6379"

# Gmail OAuth (optional - for Phase 2)
GMAIL_CLIENT_ID=""
GMAIL_CLIENT_SECRET=""

# LinkedIn (optional - for Phase 2)
LINKEDIN_EMAIL=""
LINKEDIN_PASSWORD=""
```

### Setup Instructions

1. **Install Dependencies:**
   ```bash
   pnpm install
   ```

2. **Set up PostgreSQL Database:**
   ```bash
   # Create database
   createdb outreach_db
   ```

3. **Run Prisma Migrations:**
   ```bash
   npx prisma migrate dev --name init
   npx prisma generate
   ```

4. **Start Development Server:**
   ```bash
   pnpm dev
   ```

5. **Access the App:**
   - Main site: http://localhost:3000
   - Outreach Hub: http://localhost:3000/outreach

### API Routes

#### Authentication
- `POST /api/auth/register` - Create new user account
- `POST /api/auth/[...nextauth]` - NextAuth handlers (login, logout, session)

#### Leads
- `POST /api/outreach/leads/upload` - Upload CSV and create/merge leads

### Database Migrations

To create a new migration:
```bash
npx prisma migrate dev --name your_migration_name
```

To reset database:
```bash
npx prisma migrate reset
```

To view database:
```bash
npx prisma studio
```

### Project Structure

```
/home/user/ai-ready-website/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── [...nextauth]/route.ts
│   │   │   └── register/route.ts
│   │   └── outreach/
│   │       └── leads/
│   │           └── upload/route.ts
│   └── outreach/
│       ├── (auth)/
│       │   ├── login/page.tsx
│       │   └── register/page.tsx
│       ├── (app)/
│       │   ├── dashboard/page.tsx
│       │   ├── upload/page.tsx
│       │   └── layout.tsx
│       ├── layout.tsx
│       └── page.tsx
├── components/
│   └── outreach/
│       ├── OutreachNav.tsx
│       ├── dashboard/
│       │   ├── DashboardStats.tsx
│       │   └── RecentActivity.tsx
│       └── upload/
│           ├── CSVUploader.tsx
│           ├── CSVPreview.tsx
│           ├── FieldMapper.tsx
│           └── UploadHistory.tsx
├── lib/
│   ├── auth.ts
│   ├── prisma.ts
│   ├── session.ts
│   └── outreach/
│       └── normalize.ts
├── prisma/
│   └── schema.prisma
├── types/
│   └── outreach.ts
└── .env

```

### Next Steps: Phase 2

**Leads Dashboard (Next Priority):**
- [ ] Build leads table with sorting and pagination
- [ ] Add advanced filtering (status, industry, revenue, etc.)
- [ ] Implement bulk actions (assign sequence, update, delete)
- [ ] Create lead detail pages
- [ ] Add lead editing capabilities

**Template Manager:**
- [ ] Create template CRUD interface
- [ ] Build rich text editor with variable insertion
- [ ] Add template preview with variable substitution
- [ ] Implement version control

**Sequence Builder:**
- [ ] Drag-and-drop sequence canvas
- [ ] Multi-step flow editor
- [ ] Conditional branching UI
- [ ] Sequence testing

**Outreach Engines:**
- [ ] Gmail OAuth flow
- [ ] Email sending with Nodemailer
- [ ] LinkedIn automation with Puppeteer
- [ ] Activity tracking

### Testing

**Manual Testing Checklist:**
1. ✅ User registration works
2. ✅ User login works
3. ✅ Dashboard loads with stats
4. ✅ CSV upload accepts files
5. ✅ Field mapping auto-detects correctly
6. ✅ Person-level CSV creates leads
7. ✅ Company-level CSV merges data
8. ✅ Upload history shows recent uploads

### Known Limitations

1. **Prisma Engine**: May require manual binary download in some environments
2. **LinkedIn Automation**: Requires session cookies (fragile, against ToS)
3. **Email Deliverability**: Requires proper SPF/DKIM/DMARC setup
4. **Job Queue**: Requires Redis server running

### Security Considerations

- ✅ Passwords hashed with bcrypt (12 rounds)
- ✅ NextAuth session management
- ✅ Protected API routes with authentication
- ✅ SQL injection prevention with Prisma
- ✅ Input validation with Zod
- ⚠️ OAuth tokens stored in database (encrypt in production)
- ⚠️ CSRF protection needed for state-changing operations

### Performance Optimizations

- Server components for data fetching
- Optimized Prisma queries with indexes
- CSV streaming for large files (future)
- Background job processing with BullMQ (future)

### License

Proprietary - All rights reserved

### Support

For questions or issues, please contact the development team.

---

**Status**: Phase 1 Complete ✅
**Last Updated**: 2025-11-14
**Version**: 0.1.0
