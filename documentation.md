# XOLI - CRM WhatsApp IA Documentation

## Table of Contents

1. [Introduction](#introduction)
2. [Project Overview](#project-overview)
3. [Technical Stack](#technical-stack)
4. [Project Structure](#project-structure)
5. [Pages and Navigation](#pages-and-navigation)
6. [Components](#components)
7. [Styling](#styling)
8. [Animations](#animations)
9. [Installation and Setup](#installation-and-setup)
10. [Development Guidelines](#development-guidelines)

## Introduction

XOLI is a conversational CRM integrated with WhatsApp, combining a Python API (PyWa) and an AI chatbot (Gemini) to automate client interactions 24/7. The solution is designed for local SMEs in Benin, particularly in transportation, delivery, and restaurant sectors.

### Key Features

- **WhatsApp-Integrated CRM**: Centralized client interaction management through WhatsApp
- **24/7 AI Chatbot**: Automated responses to common questions and booking management
- **Advanced WhatsApp Features**: Integration with WhatsApp's geolocation, product catalogs, and payment features

## Project Overview

This project aims to provide a solution for Beninese SMEs that addresses:

- **Inefficient Client Communication**: Companies heavily use WhatsApp Business but lack effective customer interaction management tools
- **Limited Human Resources**: Manual message handling is time-consuming and error-prone
- **Lack of Adapted CRM**: No locally adapted WhatsApp-integrated CRM solution exists for Beninese SMEs

The business model follows a freemium approach with:
- Free plan with basic features
- Paid subscriptions starting at 50,000 FCFA/month
- Complementary services like chatbot customization and team training

## Technical Stack

- **Frontend Framework**: Next.js
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: GSAP and TailwindCSS Animations
- **UI Components**: Custom components with Radix UI primitives
- **Testing**: Playwright

## Project Structure

```
/app              # Next.js application routes
/components       # Reusable UI components
  /ui             # Base UI components built with Radix UI
/hooks            # Custom React hooks
/lib              # Utility functions
/public           # Static assets
/styles           # Global styles
/tests            # Automated tests
```

## Pages and Navigation

### Public Pages

#### Home (`/app/page.tsx`)
The main landing page showcasing the XOLI solution. Includes hero section, feature highlights, pricing, and call-to-action elements.

#### About (`/app/about/page.tsx`)
Information about the company, mission, and team behind XOLI.

#### Login (`/app/login/page.tsx`)
Authentication page for existing users.

#### Signup (`/app/signup/page.tsx`)
Registration page for new users.

#### Support (`/app/support/page.tsx`)
Public support page with contact information and FAQs.

### Dashboard (Authenticated User Area)

All dashboard pages require authentication and are accessible under the `/dashboard` route.

#### Main Dashboard (`/app/dashboard/page.tsx`)
Overview of the user's account with key metrics and shortcuts to main features.

#### Analytics (`/app/dashboard/analytics/page.tsx`)
Data visualizations and insights about customer interactions and business performance.

#### Billing (`/app/dashboard/billing/page.tsx`)
Subscription management, payment history, and plan upgrades.

#### Broadcast (`/app/dashboard/broadcast/page.tsx`)
Tool for sending mass messages to customer segments.

#### Chatbot Flows (`/app/dashboard/chatbot-flows/page.tsx`)
Interface for creating, editing, and managing AI chatbot conversation flows.

#### Company (`/app/dashboard/company/page.tsx`)
Company profile and settings.

#### Contacts (`/app/dashboard/contacts/page.tsx`)
Customer contact database management.

#### Locations (`/app/dashboard/locations/page.tsx`)
Management of business locations for companies with multiple branches.

#### Message Templates (`/app/dashboard/message-templates/page.tsx`)
Creation and management of reusable message templates.

#### User Actions (`/app/dashboard/user-actions/page.tsx`)
Monitoring and analytics of user interactions and behaviors.

### Admin Area

Restricted pages for system administrators, accessible under the `/admin` route.

#### Admin Dashboard (`/app/admin/page.tsx`)
Overview of the platform with administrative controls.

#### Companies Management (`/app/admin/companies/page.tsx`)
Interface for managing all company accounts on the platform.

#### Users Management (`/app/admin/users/page.tsx`)
Interface for managing all user accounts.

#### Billing Management (`/app/admin/billing/page.tsx`)
Administrative tools for managing billing and subscriptions.

#### Integrations (`/app/admin/integrations/page.tsx`)
Configuration of third-party service integrations.

#### Settings (`/app/admin/settings/page.tsx`)
System-wide configuration options.

#### Support Management (`/app/admin/support/page.tsx`)
Tools for handling customer support requests.

## Components

### Layout Components

#### Header (`/components/header.tsx`)
Navigation header with responsive menu, authentication links, and branding.

#### Footer (`/components/footer.tsx`)
Site footer with links, contact information, and legal information.

#### Dashboard Layout (`/components/dashboard-layout.tsx`)
Layout wrapper for dashboard pages, includes sidebar navigation and header.

#### Admin Layout (`/components/admin-layout.tsx`)
Layout wrapper for admin pages with specialized navigation.

### Landing Page Components

#### Hero Section (`/components/hero-section.tsx`)
Main introductory section of the landing page with animated elements and a primary call-to-action. Features:
- Animated text using GSAP
- Floating decorative elements
- Stats section that's partially visible at the bottom, requiring scroll to view full content
- Number count animations from 0 to final value on scroll

#### Features Section (`/components/features-section.tsx`)
Highlights the key features of the XOLI platform.

#### Pricing Section (`/components/pricing-section.tsx`)
Displays the different subscription plans and their features.

#### Testimonials Section (`/components/testimonials-section.tsx`)
Customer testimonials and success stories.

#### Contact Section (`/components/contact-section.tsx`)
Contact form and information.

#### CTA Section 1 (`/components/cta-section-1.tsx`)
First call-to-action section with conversion-focused messaging.

#### CTA Section 2 (`/components/cta-section-2.tsx`)
Secondary call-to-action section featuring a card design that showcases the XOLI CRM WhatsApp solution with:
- Animated elements
- Dynamic QR code visualization
- Information about the 24/7 chatbot functionality
- Pricing starting at 50,000 FCFA/month

### UI Components

The `/components/ui/` directory contains a comprehensive set of base UI components built using Radix UI primitives:

- **Form Elements**: Button, Checkbox, Input, Select, etc.
- **Layout Elements**: Card, Dialog, Sheet, Tabs, etc.
- **Data Display**: Table, Accordion, Avatar, etc.
- **Feedback**: Toast, Alert, Progress, etc.
- **Navigation**: Sidebar, Navigation Menu, etc.

## Styling

### Tailwind Configuration

The project uses Tailwind CSS with a customized configuration (`tailwind.config.ts`):

- **Custom Colors**:
  - Primary: `#2a5c8c` (blue)
  - Secondary: `#5a716a` (green-gray)

- **Custom Animations**:
  - Float animations (float1 through float8)
  - Slide animations
  - Accordion animations

### Global Styles

Global styles are defined in `/styles/globals.css` and include CSS variables for the theme.

### Animation Styles

Custom animations are defined in `/styles/animations.css`.

## Animations

### GSAP Animations

The project uses GSAP for advanced animations, particularly in the Hero Section:

- Text entrance animations
- Counting animations for statistics
- Scroll-triggered animations

### Tailwind Animations

Tailwind CSS is extended with custom keyframes for various animation effects:

- Floating elements with different movement patterns
- Element entrance animations
- Interactive hover and focus states

## Installation and Setup

### Prerequisites

- Node.js (v16.x or later)
- pnpm package manager

### Installation Steps

1. Clone the repository
2. Install dependencies:
   ```
   pnpm install
   ```
3. Run the development server:
   ```
   pnpm dev
   ```
4. Build for production:
   ```
   pnpm build
   ```

## Development Guidelines

### Code Organization

- **Component Structure**: Each component should be in its own file
- **Naming Conventions**: Use descriptive, PascalCase names for components
- **TypeScript**: Use proper typing for all components and functions

### Styling Best Practices

- Use Tailwind classes for styling
- Avoid inline styles
- Use the theme colors defined in the Tailwind config
- Create reusable component patterns

### Animation Guidelines

- Use GSAP for complex animations
- Use Tailwind animations for simpler effects
- Ensure animations are performant on mobile devices
- Provide reduced-motion alternatives

### Accessibility

- Follow WCAG 2.1 AA standards
- Ensure proper keyboard navigation
- Use appropriate ARIA attributes
- Test with screen readers

## Business Model

XOLI follows a freemium business model:

### Free Plan
- Basic WhatsApp integration
- Limited message templates
- Basic chatbot functionality

### Paid Plans (from 50,000 FCFA/month)
- Full WhatsApp integration
- Advanced AI chatbot
- Customer analytics
- Multiple users
- Message broadcasting
- Custom integrations

### Additional Services
- Chatbot customization
- Team training
- Data analysis
- Implementation support

## Target Market

- **Primary**: SMEs in Benin (particularly Cotonou)
- **Industries**: Transportation (Yango, Gozem), Delivery services, Restaurants
- **Secondary**: Expanding to other West African markets

---

© 2025 XOLI CRM WhatsApp IA. All rights reserved.
