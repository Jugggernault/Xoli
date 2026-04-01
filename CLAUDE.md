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

## Common Development Tasks

### Adding a New Dashboard Page

1. Create folder under `app/(app)/dashboard/[feature]/`
2. Add `page.tsx` with your component
3. Use `authClient` for auth checks if needed
4. Follow existing page patterns (see `app/(app)/dashboard/contacts/page.tsx`)
5. Use components from `components/ui/` and `components/app/`

### Working with Forms

- Base component: `components/ui/input.tsx`, `components/ui/textarea.tsx`
- Use `<label>` with `components/ui/label.tsx`
- Consider `components/ui/field.tsx` for form groups
- Use `components/ui/button.tsx` for submissions

### Adding Auth-Protected Features

1. Use `authClient.useSession()` to get current user
2. Check `session.user` and `session.organization` (if org feature is needed)
3. Mutations/queries through Convex handle server-side auth automatically

### Styling New Components

- Use Tailwind CSS classes (v4 syntax)
- Leverage CSS variables from root theme
- Check existing components in `components/ui/` for patterns
- Maintain responsive design (mobile-first approach)

## File Naming Conventions

- **Components:** PascalCase (e.g., `SidebarNav.tsx`)
- **Utilities:** camelCase (e.g., `formatData.ts`)
- **Hooks:** camelCase with `use` prefix (e.g., `useAuth.ts`)
- **Routes:** kebab-case folders (e.g., `dashboard-analytics/`)

## Linting & Code Quality

```bash
npm run lint      # Runs ESLint with flat config
```

Config: `eslint.config.mjs` (Flat Config format)

## Building & Deployment

```bash
npm run build     # Creates optimized production build
npm run start     # Runs production server
```

The build process:
1. Compiles TypeScript
2. Generates Convex types
3. Bundles Next.js
4. Creates `.next/` directory

**Build errors often relate to:**
- Missing env vars (GOOGLE_CLIENT_ID, SITE_URL, etc.)
- Convex connection issues
- TypeScript errors from auth setup

## Important Architectural Decisions

1. **Convex for Backend:** All data/auth flows through Convex, no separate API routes needed
2. **Better Auth Integration:** Multi-tenant ready with organization support
3. **Next.js App Router:** Not pages router; uses layout groups for route organization
4. **Tailwind v4:** Uses new PostCSS-based approach (not older CDN version)
5. **TypeScript Strict Mode:** Enabled for type safety

## Performance Considerations

- Use `next/image` for images (no hardcoded `<img>` tags)
- Leverage Convex query caching and reactivity
- Minimize client-side state; prefer server-side data flow
- Carousel/animations use GSAP and Embla (optimized)

## French Language Context

The app is in French (metadata, labels, etc.). When adding UI text:
- Check existing components for French translations
- Maintain consistent terminology across the app
- Consider RTL support if needed (currently not implemented)

## When Making Changes

1. **Component/UI changes:** Verify both light/dark mode work (if theme exists)
2. **Auth changes:** Test login/logout flows
3. **New pages:** Ensure proper routing (app vs marketing routes)
4. **Styling:** Respect Tailwind v4 and existing theme
5. **Database changes:** Update Convex schema in `convex/` (requires sync)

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
