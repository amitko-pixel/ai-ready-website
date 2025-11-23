# CLAUDE.md - AI Assistant Guide

**Project:** AI Ready Website
**Framework:** Next.js 14 (App Router)
**Last Updated:** 2025-11-23

## Table of Contents
1. [Project Overview](#project-overview)
2. [Quick Start](#quick-start)
3. [Codebase Structure](#codebase-structure)
4. [Development Workflows](#development-workflows)
5. [Component Architecture](#component-architecture)
6. [API Routes & Backend](#api-routes--backend)
7. [State Management](#state-management)
8. [Styling System](#styling-system)
9. [Key Conventions](#key-conventions)
10. [Common Tasks](#common-tasks)
11. [Important Files Reference](#important-files-reference)

---

## Project Overview

**Purpose:** A Next.js application that analyzes websites for AI readiness and optimization. It uses Firecrawl for web scraping and AI models (Groq/OpenAI) to provide comprehensive website analysis with scoring and actionable recommendations.

**Tech Stack:**
- **Framework:** Next.js 14.2.25 (App Router)
- **Language:** TypeScript 5.3.3
- **Styling:** Tailwind CSS 3.4.17 + Custom Design System
- **Animation:** Framer Motion 11.1.7
- **State:** Jotai 2.13.1 (minimal usage) + React useState
- **UI Components:** Radix UI primitives + ShadCN
- **Icons:** Lucide React
- **API Integrations:** Firecrawl, OpenAI, Groq

**Key Features:**
- Website analysis with 8+ readiness checks
- AI-powered deep insights (8 advanced metrics)
- Three visualization modes: Grid, Radar Chart, Bar Chart
- Real-time analysis with animated loading states
- Responsive design with custom Fire theme

---

## Quick Start

### Environment Setup

Required environment variables in `.env.local`:

```bash
# Required
FIRECRAWL_API_KEY=your_firecrawl_api_key

# Optional (for AI analysis feature)
OPENAI_API_KEY=your_openai_api_key
GROQ_API_KEY=your_groq_api_key
```

### Development Commands

```bash
npm install           # Install dependencies
npm run dev          # Start development server (localhost:3000)
npm run build        # Production build
npm start            # Start production server
npm run lint         # Run ESLint
```

### Testing

**Note:** No testing infrastructure currently exists. Consider adding:
- Vitest or Jest for unit tests
- React Testing Library for component tests
- Playwright for E2E tests

---

## Codebase Structure

```
/home/user/ai-ready-website/
├── app/                          # Next.js 14 App Router
│   ├── api/                      # API route handlers (backend)
│   │   ├── ai-analysis/          # AI-powered deep analysis
│   │   ├── ai-readiness/         # Core website analysis
│   │   ├── check-config/         # Environment validation
│   │   └── check-llms/           # llms.txt detection
│   ├── layout.tsx                # Root layout (fonts, metadata)
│   └── page.tsx                  # Home page (main UI)
│
├── components/                    # All React components
│   ├── app/(home)/sections/      # Page-specific components
│   │   ├── ai-readiness/         # Analysis UI (ControlPanel, Charts)
│   │   ├── hero/                 # Hero section
│   │   ├── hero-input/           # URL input
│   │   └── hero-scraping/        # Scraping animation
│   ├── shared/                   # Reusable components (2+ uses)
│   │   ├── buttons/              # Button variants
│   │   ├── effects/flame/        # Fire/flame effects (PixiJS)
│   │   ├── header/               # Navigation
│   │   ├── layout/               # Layout primitives
│   │   └── ui/                   # Shared UI components
│   └── ui/                       # Base UI primitives
│       ├── shadcn/               # ShadCN components
│       ├── motion/               # Framer Motion wrappers
│       └── magic/                # Magic UI effects
│
├── atoms/                        # Jotai state atoms
│   └── sheets.ts                 # Mobile sheet state
│
├── hooks/                        # Custom React hooks
│   ├── useDebouncedCallback.ts
│   ├── useDebouncedEffect.ts
│   └── useSwitchingCode.ts
│
├── utils/                        # Utility functions
│   ├── cn.ts                     # className merger (clsx + tailwind-merge)
│   ├── sleep.ts                  # Async sleep helper
│   ├── init-canvas.ts            # Canvas initialization
│   └── set-timeout-on-visible.ts # Visibility-based setTimeout
│
├── styles/                       # Styling system
│   ├── main.css                  # Main stylesheet (Tailwind + custom)
│   ├── design-system/            # Design system definitions
│   ├── components/               # Component-specific styles
│   └── additional-styles/        # Utility patterns
│
├── public/                       # Static assets
│   ├── favicon.png
│   └── compressor.json
│
└── Configuration files
    ├── tailwind.config.ts        # Tailwind + custom utilities
    ├── tsconfig.json             # TypeScript config (@ alias)
    ├── next.config.js            # Next.js config (images)
    ├── postcss.config.js         # PostCSS plugins
    ├── colors.json               # Design system colors
    └── package.json              # Dependencies & scripts
```

---

## Development Workflows

### Making Code Changes

**Golden Rules:**
1. **Always read files before editing** - Never propose changes to code you haven't seen
2. **Prefer editing over creating** - Avoid creating new files unless absolutely necessary
3. **Follow existing patterns** - Match the coding style and structure you observe
4. **Use absolute imports** - Import with `@/` prefix (e.g., `@/components/ui/button`)
5. **TypeScript first** - All files should be `.ts` or `.tsx`

### Component Development

**Three-tier component architecture:**

1. **`/components/ui`** - Base primitives (no app logic)
   - ShadCN components
   - Base motion wrappers
   - Minimal styling

2. **`/components/shared`** - Reusable components (used 2+ places)
   - Follow Fire design system
   - Organized by type: buttons/, effects/, layout/
   - Examples: SlateButton, FlameBackground

3. **`/components/app`** - Page-specific components (single use)
   - Named for context
   - Can be complex and stateful
   - Examples: ControlPanel, ScoreChart

**Decision tree:**
- Creating a new button variant? → `components/shared/buttons/`
- Creating analysis-specific UI? → `components/app/(home)/sections/ai-readiness/`
- Creating a base primitive? → `components/ui/`

### API Development

All API routes live in `/app/api/[route-name]/route.ts`

**Pattern:**
```typescript
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { data } = await request.json();

    // Process request
    const result = await processData(data);

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      { error: 'Descriptive error message' },
      { status: 500 }
    );
  }
}
```

**Key APIs:**
- `/api/ai-readiness` - Core analysis (603 lines, highly complex)
- `/api/ai-analysis` - AI-powered insights using Groq
- `/api/check-config` - Environment validation

---

## Component Architecture

### Component File Structure

```typescript
"use client"; // If using hooks, state, or browser APIs

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/utils/cn";

// TypeScript interfaces
interface ComponentProps {
  title: string;
  data?: AnalysisData;
  onUpdate?: (value: string) => void;
}

// Main component
export default function Component({ title, data, onUpdate }: ComponentProps) {
  // 1. State declarations
  const [isOpen, setIsOpen] = useState(false);

  // 2. Effects
  useEffect(() => {
    // Effect logic
  }, [dependencies]);

  // 3. Event handlers
  const handleClick = () => {
    setIsOpen(!isOpen);
    onUpdate?.("updated");
  };

  // 4. Render
  return (
    <div className={cn("base-classes", isOpen && "active-classes")}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Component content */}
      </motion.div>
    </div>
  );
}
```

### Key Component Patterns

**ControlPanel** (`components/app/(home)/sections/ai-readiness/ControlPanel.tsx`):
- 842 lines - Main analysis orchestration
- Manages three view modes: Grid, Radar, Bar
- Animated transitions with Framer Motion
- Expandable metric cards
- Real-time AI analysis integration

**Component Features:**
- Lucide React icons throughout
- Framer Motion for all animations
- Status states: pending, checking, pass, fail, warning
- Progressive disclosure UI pattern

### Animation Standards

Use Framer Motion for all animations:

```typescript
import { motion, AnimatePresence } from "framer-motion";

// Entrance animations
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
>

// Exit animations (use AnimatePresence)
<AnimatePresence mode="wait">
  {show && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
  )}
</AnimatePresence>
```

---

## API Routes & Backend

### Analysis Request Flow

```
User enters URL
    ↓
/api/ai-readiness (POST)
    ↓
1. Validate URL and API key
2. Firecrawl scrapes HTML
3. Run 8 analysis checks:
   - Heading structure (H1-H6 hierarchy)
   - Content readability (Flesch-Kincaid)
   - Metadata quality (OG tags)
   - Semantic HTML
   - Accessibility (alt text, ARIA)
   - robots.txt validation
   - sitemap.xml detection
   - llms.txt detection
4. Calculate weighted score
5. Apply domain reputation bonus
    ↓
Return: { overallScore, checks: [...] }

Optional: User clicks "Analyze with AI"
    ↓
/api/ai-analysis (POST)
    ↓
1. Send HTML + scores to Groq API (Kimi model)
2. Generate 8 deep insights
3. Create specific action items
    ↓
Return: { insights: [...], recommendations: [...] }
```

### Analysis Scoring Weights

```typescript
// From /app/api/ai-readiness/route.ts
const checkWeights = {
  'readability': 1.5,         // Highest priority
  'heading-structure': 1.4,
  'meta-tags': 1.2,
  'semantic-html': 1.0,
  'accessibility': 0.9,
  'robots-txt': 0.9,
  'sitemap': 0.8,
  'llms-txt': 0.3             // Lowest (rare)
};
```

### Adding New Analysis Checks

To add a new check to `/api/ai-readiness/route.ts`:

1. Create check function:
```typescript
function checkNewFeature(html: string) {
  // Analysis logic
  return {
    status: 'pass' | 'fail' | 'warning',
    score: 0-100,
    message: 'Description',
    details: 'Additional info'
  };
}
```

2. Add to checks array:
```typescript
const checks = [
  // ... existing checks
  { id: 'new-feature', name: 'New Feature', ...checkNewFeature(html) }
];
```

3. Add weight to `checkWeights` object

4. Update TypeScript interfaces if needed

---

## State Management

### Jotai (Minimal Usage)

**Current usage:** Single atom in `/atoms/sheets.ts`

```typescript
import { atom } from 'jotai';

export const mobileSheetAtom = atom<boolean>(false);
```

**When to use Jotai:**
- Global UI state (modals, sheets, themes)
- State shared across distant components
- State that persists across route changes

**When to use useState:**
- Component-local state (most cases)
- Form inputs
- UI toggles within a component tree

### State Patterns

**Page-level state** (`app/page.tsx`):
```typescript
const [url, setUrl] = useState('');
const [analysisData, setAnalysisData] = useState(null);
const [isAnalyzing, setIsAnalyzing] = useState(false);
```

**Component state** (ControlPanel):
```typescript
const [view, setView] = useState<'grid' | 'radar' | 'bars'>('grid');
const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
```

---

## Styling System

### Tailwind CSS + Fire Design System

**Philosophy:** Utility-first with custom design tokens

### Color System

Colors defined in `colors.json` and applied via CSS variables:

**Heat Colors** (Fire theme):
```css
heat-4, heat-8, heat-12, ... heat-200
/* Orange/fire gradient from subtle to intense */
```

**Black Alpha** (Transparency):
```css
black-alpha-1 through black-alpha-88
/* Incremental transparency levels */
```

**Accent Colors**:
```css
accent-black, accent-amethyst, accent-bluetron
border-faint, border-muted, border-loud
```

### Typography Scale

```typescript
// Font sizes (from tailwind.config.ts)
'title-h1': ['clamp(2rem, 5vw, 3.5rem)', { lineHeight: '1.1' }]
'title-h2': ['clamp(1.75rem, 4vw, 2.5rem)', { lineHeight: '1.2' }]
'title-h3': ['clamp(1.5rem, 3vw, 2rem)', { lineHeight: '1.3' }]
'body-large': ['1.125rem', { lineHeight: '1.6' }]
'body-medium': ['1rem', { lineHeight: '1.6' }]
'label-small': ['0.875rem', { lineHeight: '1.4' }]
```

### Custom Utilities

```typescript
// Width utilities (tailwind.config.ts)
'cw-full': '100cqw'        // Container query width
'cmw-full': '100cqw'       // Container query min-width

// Centering utilities
'center-x': 'left: 50%; transform: translateX(-50%)'
'center-y': 'top: 50%; transform: translateY(-50%)'
'center-xy': 'top: 50%; left: 50%; transform: translate(-50%, -50%)'

// Flex centering
'flex-center': 'display: flex; align-items: center; justify-content: center'
```

### Styling Patterns

**Using cn utility** (from `@/utils/cn`):
```typescript
import { cn } from "@/utils/cn";

<div className={cn(
  "base-class-1 base-class-2",
  condition && "conditional-class",
  variant === 'primary' && "primary-variant",
  className // Allow prop override
)} />
```

**Responsive design:**
```typescript
className="text-sm md:text-base lg:text-lg"
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
```

**Design system colors:**
```typescript
className="bg-heat-12 text-heat-200"
className="border-border-faint hover:border-border-loud"
className="bg-black-alpha-12 backdrop-blur-sm"
```

---

## Key Conventions

### Import Organization

```typescript
// 1. External dependencies
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// 2. Internal utilities (@ alias)
import { cn } from "@/utils/cn";
import { sleep } from "@/utils/sleep";

// 3. Components
import Button from "@/components/ui/shadcn/button";
import { Header } from "@/components/shared/header/Header";

// 4. Types
import type { AnalysisData } from "@/types";

// 5. Atoms (if used)
import { sheetAtom } from "@/atoms/sheets";
```

### TypeScript Patterns

**Interface naming:**
```typescript
// Component props
interface ControlPanelProps { }
interface ScoreChartProps { }

// Data types
interface AnalysisResult { }
interface CheckData { }

// Avoid 'I' prefix (IProps) - not used in this codebase
```

**Type exports:**
```typescript
// Export types for use elsewhere
export interface PublicType { }

// Keep internal types private
interface InternalType { }
```

### File Naming

**Components:** PascalCase
```
ControlPanel.tsx
ScoreChart.tsx
InlineResults.tsx
```

**Utilities:** camelCase
```
cn.ts
sleep.ts
init-canvas.ts
```

**API routes:** kebab-case folder + route.ts
```
ai-readiness/route.ts
check-config/route.ts
```

### Client vs Server Components

**Use "use client" when:**
- Using React hooks (useState, useEffect, etc.)
- Using browser APIs (window, document)
- Adding event handlers (onClick, onChange)
- Using Framer Motion animations
- Accessing Jotai atoms

**Keep server component when:**
- Static content only
- No interactivity needed
- Async data fetching at build/request time
- Layouts and root templates

---

## Common Tasks

### Task 1: Add a New Analysis Check

**Location:** `/app/api/ai-readiness/route.ts`

**Steps:**
1. Read the existing file to understand patterns
2. Create check function following existing format:
   ```typescript
   function checkFeature(html: string) {
     // Analysis logic
     return { status: 'pass', score: 85, message: '...', details: '...' };
   }
   ```
3. Add to checks array in POST handler
4. Add weight to `checkWeights` object
5. Test with sample URL

### Task 2: Create a New Shared Component

**Location:** `/components/shared/[category]/`

**Steps:**
1. Determine category: buttons/, layout/, effects/, ui/
2. Create component file (PascalCase.tsx)
3. Follow component structure pattern (see Component Architecture)
4. Use Fire design system colors/utilities
5. Export from component file
6. Use in multiple places to justify "shared" status

### Task 3: Add a New Page

**Location:** `/app/[page-name]/page.tsx`

**Steps:**
1. Create directory: `/app/[page-name]/`
2. Create `page.tsx` (default export)
3. Optional: Create `layout.tsx` for page-specific layout
4. Add metadata export
5. Create components in `/components/app/[page-name]/`

### Task 4: Modify Styling

**For component-specific styles:**
1. Use Tailwind utilities first
2. Use design system colors (heat-*, black-alpha-*)
3. Use cn() for conditional classes

**For global styles:**
1. Edit `/styles/main.css` for global changes
2. Edit `/tailwind.config.ts` for new utilities/colors
3. Edit `/colors.json` for new design tokens

### Task 5: Add Environment Variable

**Steps:**
1. Add to `.env.local` (create if missing)
2. Access in API routes: `process.env.VARIABLE_NAME`
3. Never access in client components (security risk)
4. Document in README.md
5. Consider adding validation in `/app/api/check-config/route.ts`

### Task 6: Debug Analysis Issues

**Checklist:**
1. Check Firecrawl API key is set
2. Test URL is accessible and returns HTML
3. Check browser console for client errors
4. Check terminal for API route errors
5. Use `/api/check-config` to validate environment
6. Use `/api/check-llms?url=...` to debug specific checks

---

## Important Files Reference

### `/app/api/ai-readiness/route.ts` (603 lines)
**Purpose:** Core analysis endpoint
**Key functions:**
- `checkHeadingStructure()` - H1-H6 hierarchy validation
- `checkReadability()` - Flesch-Kincaid score calculation
- `checkMetaTags()` - OG tags, descriptions, metadata
- `checkSemanticHTML()` - Semantic element usage
- `checkAccessibility()` - Alt text, ARIA labels
- `checkRobotsTxt()` - robots.txt validation
- `checkSitemap()` - sitemap.xml detection
- `checkLlmsTxt()` - llms.txt file detection
**Returns:** Overall score + array of check results

### `/app/api/ai-analysis/route.ts` (249 lines)
**Purpose:** AI-powered deep analysis
**Model:** Groq API with Kimi model
**Generates:** 8 advanced insights with action items
**Fallback:** Mock data if API fails or keys missing

### `/app/page.tsx` (302 lines)
**Purpose:** Main application page
**State management:**
- URL input and validation
- Analysis trigger and loading states
- Results display orchestration
**Components used:** ControlPanel, InlineResults

### `/components/app/(home)/sections/ai-readiness/ControlPanel.tsx` (842 lines)
**Purpose:** Main analysis UI orchestration
**Features:**
- Three view modes (Grid, Radar, Bar)
- Expandable metric cards
- Real-time AI analysis integration
- Animated transitions
**Complex state:** View mode, expanded cards, AI analysis

### `/tailwind.config.ts` (200+ lines)
**Purpose:** Tailwind configuration + custom design system
**Includes:**
- Custom color system (CSS variables)
- Typography scale
- Custom utilities (cw-*, center-*, flex-center)
- Responsive breakpoints
- Spacing and border radius scales

### `/utils/cn.ts`
**Purpose:** Merge className strings safely
**Pattern:** `cn("base", condition && "conditional", className)`
**Uses:** clsx + tailwind-merge for proper Tailwind class merging

### `/styles/main.css`
**Purpose:** Global styles and Tailwind directives
**Includes:**
- Tailwind @base, @components, @utilities
- Custom animations (overlayShow, contentShow, marquee)
- CSS variable definitions from colors.json
- ShadCN component styles

### `/colors.json`
**Purpose:** Design system color definitions
**Structure:** Maps color names to CSS values
**Applied:** Via Tailwind config as CSS variables

---

## Architecture Decisions

### Why App Router over Pages Router?
- Modern Next.js best practice (14+)
- Better streaming and Suspense support
- Simplified data fetching
- Server Components by default

### Why Minimal State Management?
- App is mostly page-scoped state
- No complex data flow between distant components
- useState sufficient for 95% of use cases
- Jotai available for true global state needs

### Why Tailwind over CSS-in-JS?
- Better performance (no runtime)
- Smaller bundle size
- Design system via config
- Easier to maintain consistent spacing/colors

### Why Client Components for Main UI?
- Heavy use of animations (Framer Motion)
- Interactive analysis UI
- Real-time state updates
- Browser APIs (canvas, animations)

### Why No Testing?
- Early stage project (MVP)
- **Action item:** Add testing before production

### Why Multiple Icon Libraries?
- Lucide React (primary) - consistent, modern
- Tabler Icons - specific effects/animations
- Both tree-shakeable, minimal overhead

---

## Performance Considerations

### Current Optimizations
- Next.js automatic code splitting
- Image optimization configured
- Tailwind CSS purging in production
- Server Components where possible
- Dynamic imports for heavy components (PixiJS effects)

### Known Performance Concerns
- ControlPanel.tsx is large (842 lines) - consider splitting
- PixiJS effects can be GPU-intensive
- Multiple chart modes all rendered (hidden) - consider lazy loading

### Optimization Opportunities
1. Lazy load chart components (Radar, Bar views)
2. Virtualize large lists if analysis results grow
3. Debounce URL input to reduce validation calls
4. Consider caching Firecrawl results (same URL)
5. Add loading skeleton for better perceived performance

---

## Security Notes

### API Key Management
- All keys in `.env.local` (not committed)
- Only accessed in API routes (server-side)
- Never expose in client components
- Validate presence via `/api/check-config`

### Input Validation
- URL validation before Firecrawl call
- Sanitize HTML before analysis
- Check for malicious content in scraped data

### CORS & API Routes
- Next.js API routes are same-origin
- No CORS issues for internal APIs
- External API calls (Firecrawl, Groq) server-side only

---

## Debugging Tips

### Common Issues

**"Firecrawl API error"**
- Check FIRECRAWL_API_KEY in .env.local
- Verify API key is valid
- Check rate limits

**"Analysis returns all failures"**
- URL might be blocked or inaccessible
- Check if website requires authentication
- Verify Firecrawl returned valid HTML

**"AI Analysis not working"**
- Check GROQ_API_KEY or OPENAI_API_KEY
- Falls back to mock data if missing
- Check API rate limits

**Styling not applying**
- Run `npm run dev` to rebuild Tailwind
- Check className typos
- Verify color exists in colors.json

**TypeScript errors**
- Check imports use `@/` alias
- Verify interfaces match component props
- Run `npm run build` for full type check

### Development Tools

**Browser DevTools:**
- Network tab: Check API calls to `/api/ai-readiness`
- Console: Look for client-side errors
- React DevTools: Inspect component state

**Terminal:**
- Watch for API route errors
- Next.js build errors show here
- console.log from API routes appear here

---

## Contributing Guidelines

### Before Making Changes
1. Read relevant files completely
2. Understand existing patterns
3. Match coding style
4. Use TypeScript strictly
5. Test locally (`npm run dev`)

### When Adding Features
1. Check if component is app-specific or shared
2. Place in correct directory tier (ui/shared/app)
3. Follow Fire design system colors
4. Add animations with Framer Motion
5. Export TypeScript interfaces
6. Update this CLAUDE.md if architecture changes

### When Fixing Bugs
1. Identify root cause (client vs server)
2. Add console.log or debugger as needed
3. Test fix thoroughly
4. Check for similar issues elsewhere
5. Consider adding validation to prevent recurrence

### Code Quality Standards
- **No unused imports** - Clean up after changes
- **No console.log in production** - Remove debug logs
- **Proper error handling** - try/catch in API routes
- **TypeScript strict** - No `any` types unless absolutely necessary
- **Accessible UI** - Use semantic HTML, ARIA labels

---

## Future Enhancements

### Suggested Improvements
1. **Testing infrastructure** - Add Vitest + React Testing Library
2. **Error boundaries** - Graceful error handling UI
3. **Performance monitoring** - Add analytics/monitoring
4. **Caching layer** - Cache Firecrawl results by URL
5. **Component splitting** - Break up large components (ControlPanel)
6. **Documentation** - Add JSDoc comments to complex functions
7. **Storybook** - Document shared components
8. **E2E tests** - Add Playwright for critical flows
9. **Loading states** - Better skeleton loaders
10. **Export functionality** - Allow downloading analysis as PDF/JSON

### Technical Debt
- ControlPanel.tsx is 842 lines (consider refactoring)
- No `.env.local.example` (create for contributors)
- Some components missing TypeScript prop interfaces
- Limited error handling in client components
- No retry logic for failed API calls

---

## Quick Reference

### Project Commands
```bash
npm run dev          # Development server
npm run build        # Production build
npm start            # Production server
npm run lint         # Run ESLint
```

### Key Directories
```
/app/api/            # Backend API routes
/components/app/     # Page-specific components
/components/shared/  # Reusable components
/components/ui/      # Base primitives
```

### Import Aliases
```typescript
@/components/...     # Components
@/utils/...          # Utilities
@/atoms/...          # Jotai atoms
@/hooks/...          # Custom hooks
@/styles/...         # Stylesheets
```

### Design System
```css
heat-{4-200}         # Fire theme colors
black-alpha-{1-88}   # Transparency levels
accent-{color}       # Accent colors
border-{faint|muted|loud}  # Border colors
```

---

## Contact & Resources

- **Repository:** github.com/amitko-pixel/ai-ready-website
- **Framework Docs:** nextjs.org/docs
- **Firecrawl Docs:** docs.firecrawl.dev
- **Tailwind Docs:** tailwindcss.com/docs
- **Framer Motion:** framer.com/motion

---

**Last Updated:** 2025-11-23
**Maintained By:** AI Assistant
**Version:** 1.0.0
