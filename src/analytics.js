import { inject } from '@vercel/analytics';

// Initialize Vercel Web Analytics
// This tracks page views and custom events automatically
inject({
  mode: import.meta.env.MODE === 'development' ? 'development' : 'production',
  debug: import.meta.env.MODE === 'development',
});
