import { test, expect } from '@playwright/test';

// Basic test to verify the homepage loads correctly
test('homepage has correct title and components', async ({ page }) => {
  // Navigate to the homepage
  await page.goto('http://localhost:3000');
  
  // Verify the page title
  await expect(page).toHaveTitle(/XOLI/);
  
  // Check if key components are visible
  await expect(page.locator('nav')).toBeVisible();
  
  // Test can be expanded to check for specific elements like:
  // - Hero section
  // - Testimonials section
  // - Footer
});

// Test navigation to dashboard (requires authentication)
test('navigation to dashboard redirects to login for unauthenticated users', async ({ page }) => {
  // Navigate to the dashboard page
  await page.goto('http://localhost:3000/dashboard');
  
  // Unauthenticated users should be redirected to login
  // This assumes the app redirects to /login or contains a login form when accessing protected routes
  await expect(page.url()).toContain('/login');
});