# XOLI Project Guidelines

This document provides guidelines and information for developers working on the XOLI project.

## Project Overview

XOLI is a Next.js application with TypeScript and Tailwind CSS. It appears to be a CRM system with WhatsApp integration capabilities, providing dashboard functionality for users and administrators.

## Build/Configuration Instructions

### Prerequisites

- Node.js (v16 or later recommended)
- pnpm (the project uses pnpm as package manager)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   pnpm install
   ```

### Development

To start the development server:

```bash
pnpm dev
```

The application will be available at http://localhost:3000.

### Building for Production

To build the application for production:

```bash
pnpm build
```

To start the production server:

```bash
pnpm start
```

## Project Structure

- `/app`: Next.js app directory (using the App Router)
- `/components`: Reusable React components
- `/hooks`: Custom React hooks
- `/lib`: Utility functions and shared code
- `/public`: Static assets
- `/styles`: Global styles and Tailwind configuration
- `/tests`: Test files

## Testing Information

### Testing Setup

The project uses Playwright for end-to-end testing. The configuration is in `playwright.config.ts` at the root of the project.

### Running Tests

To run the tests:

1. Install Playwright browsers (first time only):
   ```bash
   npx playwright install
   ```

2. Start the tests:
   ```bash
   npx playwright test
   ```

To run tests in UI mode:

```bash
npx playwright test --ui
```

To run a specific test file:

```bash
npx playwright test tests/example.spec.ts
```

### Writing Tests

Tests are located in the `/tests` directory and use the `.spec.ts` extension.

Example test structure:

```typescript
import { test, expect } from '@playwright/test';

test('test name', async ({ page }) => {
  // Test steps
  await page.goto('http://localhost:3000');
  
  // Assertions
  await expect(page.locator('h1')).toContainText('Welcome');
});
```

### Test Best Practices

1. Keep tests independent - each test should be able to run on its own
2. Use descriptive test names that explain what is being tested
3. Group related tests in the same file
4. Use page objects for complex pages to improve maintainability
5. Add comments to explain complex test logic

## Code Style and Development Guidelines

### TypeScript

- Use TypeScript for all new code
- Define proper interfaces for props and state
- Avoid using `any` type when possible

### Component Structure

- Use functional components with hooks
- Keep components small and focused on a single responsibility
- Extract reusable logic into custom hooks

### CSS/Styling

- Use Tailwind CSS for styling
- Follow the utility-first approach
- For complex components, consider extracting common patterns into custom Tailwind components

### State Management

- Use React's built-in state management (useState, useContext) for simple state
- For more complex state, consider using a state management library

### Performance Considerations

- Use Next.js Image component for optimized images
- Implement proper code-splitting using dynamic imports
- Minimize unnecessary re-renders by using React.memo, useMemo, and useCallback where appropriate

## Debugging

- Use the React Developer Tools browser extension for component debugging
- For server-side debugging, check the terminal output where the Next.js server is running
- Playwright tests can be debugged using the `--debug` flag:
  ```bash
  npx playwright test --debug
  ```

## Deployment

The deployment process will depend on your hosting provider. For Vercel (recommended for Next.js):

1. Connect your repository to Vercel
2. Configure build settings if needed
3. Deploy

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Playwright Documentation](https://playwright.dev/docs/intro)