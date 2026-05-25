# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Xoli** is a WhatsApp automation and support platform for French-speaking customers. It's built as a modern full-stack application with a Next.js frontend, Convex backend, and integrated authentication system.

**Key Info:**
- Language: French (UI and metadata)
- Main target: WhatsApp business support automation
- User base: French-speaking companies

## Tech Stack

| Layer | Technologies |
|-------|---------------|
| **Frontend** | React 19, Next.js 16.1, TypeScript 5 |
| **Styling** | Tailwind CSS v4, shadcn/ui components |
| **Backend** | Convex (serverless backend) |
| **Auth** | Better Auth with Google OAuth, email/password |
| **Database** | Convex data model |
| **UI/UX** | GSAP animations, Embla carousel, Sonner toast, Radix UI |

## Development Commands

```bash
npm run dev       # Start dev server (http://localhost:3000)
npm run build     # Production build
npm run start     # Start production server
npm run lint      # Run ESLint (using eslint flat config)
```

**Note:** Building requires `SITE_URL`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` environment variables.

## High-Level Architecture

### Route Structure

The application uses Next.js 16 app router with layout groups:

```
app/
├── (marketing)/          # Public-facing pages (no auth required)
│   ├── layout.tsx
│   ├── page.tsx         # Landing page
│   ├── login/
│   ├── signup/
│   ├── about/
│   ├── pricing/
│   └── [other public pages]
│
├── (app)/                # Authenticated dashboard (protected routes)
│   ├── layout.tsx
│   ├── dashboard/
│   │   ├── page.tsx     # Main dashboard
│   │   ├── analytics/
│   │   ├── contacts/
│   │   ├── messages/
│   │   ├── tickets/
│   │   ├── team/
│   │   ├── templates/
│   │   ├── broadcast/
│   │   ├── payments/
│   │   ├── flows/
│   │   ├── kb/          # Knowledge base
│   │   │   ├── guides/
│   │   │   └── resources/
│   │   ├── whatsapp/
│   │   ├── company/
│   │   └── [other dashboard sections]
│   │
│   └── ConvexClientProvider.tsx
│
├── api/
│   └── auth/[...all]/    # Better Auth endpoints
│
├── layout.tsx            # Root layout with global providers
└── globals.css
```

### Component Organization

```
components/
├── ui/                   # Reusable UI components (shadcn style)
│   ├── button.tsx
│   ├── card.tsx
│   ├── input.tsx
│   ├── sidebar.tsx
│   └── [other base components]
│
├── app/                  # App-specific components
│   ├── Sidebar.tsx
│   ├── AppSidebar.tsx
│   └── TopNav.tsx
│
└── marketing/            # Marketing page components
    ├── Hero.tsx
    ├── Features.tsx
    ├── Pricing.tsx
    ├── Testimonials.tsx
    └── [other marketing components]
```

### Backend (Convex)

```
convex/
├── convex.config.ts      # Convex app definition with Better Auth
├── auth.ts               # Better Auth setup with server context
├── auth.config.ts        # Auth configuration
├── http.ts               # HTTP routes
└── _generated/           # Auto-generated types
```

All queries, mutations, and actions are generated through Convex's code generation and available via `@convex-dev/api`.

## Authentication System

The app uses **Better Auth** integrated with Convex. Key files:

- `convex/auth.ts` - Server-side auth setup with Convex database adapter
- `lib/auth-client.ts` - Client-side auth client (used in components)
- `lib/auth-server.ts` - Server-side auth utilities (if needed for RSCs)

**Auth Methods:**
- Email/password (no verification required)
- Google OAuth `GOOGLE_CLIENT_ID` + `GOOGLE_CLIENT_SECRET`
- Organization support (multi-tenant)

**Environment Variables Required:**
```
SITE_URL=http://localhost:3000        # For local dev
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
CONVEX_DEPLOYMENT=...                 # Convex project
NEXT_PUBLIC_CONVEX_URL=...            # Public Convex endpoint
```

## Styling & Theme

- **CSS Framework:** Tailwind CSS v4 with PostCSS
- **Component Library:** shadcn/ui components (customized)
- **Fonts:**
  - `Outfit` (sans-serif) from Google Fonts - primary font
  - `Gluten` (display) from Google Fonts - variable: `--font-gluten`
- **Config:** Check `postcss.config.mjs` for Tailwind setup

Fonts are loaded in `app/layout.tsx` with CSS variables for easy access.

## UI/Design System

The existing CLAUDE.md contains comprehensive design instructions. When designing UI:

1. Use `.superdesign/design_iterations/` folder for design files
2. Follow the layout → theme → animation → implementation workflow
3. Use Flowbite, Tailwind CSS v4, and modern design patterns
4. Responsive design is mandatory
5. Avoid blue/indigo unless explicitly requested

The project uses shadcn/ui-style components with Tailwind customization.

## Key Design Patterns

### Component Type Guidelines

- **UI Components** (`components/ui/`) - Unstyled, reusable, with variant support
- **App Components** (`components/app/`) - Dashboard and app-specific UI
- **Marketing Components** (`components/marketing/`) - Public-facing sections

### Data Flow

- **Client → Convex:** Use `useQuery` and `useMutation` from Convex
- **Auth:** Use `authClient` from `lib/auth-client.ts` in components
- **Error Handling:** Use Sonner toast (`@/components/ui/sonner`) for user feedback

### Route Protection

All `(app)` routes require authentication. The layout or middleware handles this through the auth client.

## Important Architectural Decisions

1. **Convex for Backend:** All data/auth flows through Convex, no separate API routes needed
2. **Better Auth Integration:** Multi-tenant ready with organization support
3. **Next.js App Router:** Not pages router; uses layout groups for route organization
4. **Tailwind v4:** Uses new PostCSS-based approach (not older CDN version)

## French Language Context

UI and metadata are in French. Check existing components for established terminology before adding new strings.

## Useful File References

- **Root layout:** `app/layout.tsx` (fonts, providers, metadata)
- **App layout:** `app/(app)/layout.tsx` (auth wrapper)
- **Auth setup:** `convex/auth.ts` + `lib/auth-*.ts`
- **Global CSS:** `app/globals.css`
- **Type definitions:** `tsconfig.json` (paths: `@/*` = root)

## External Resources

- [Next.js 16 Docs](https://nextjs.org/docs)
- [Convex Docs](https://docs.convex.dev)
- [Better Auth Docs](https://www.better-auth.com)
- [Tailwind CSS v4 Docs](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)

---

**Note:** The existing CLAUDE.md contains important UI/design system instructions. This document complements it with architecture and development workflows.

<!-- convex-ai-start -->
This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read `convex/_generated/ai/guidelines.md` first** for important guidelines on how to correctly use Convex APIs and patterns. The file contains rules that override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running `npx convex ai-files install`.
<!-- convex-ai-end -->
