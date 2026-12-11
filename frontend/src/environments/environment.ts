// Default (development) environment. Replaced by environment.prod.ts in production builds.
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080',
  // Sign-in providers. Set each to the backend's OAuth start URL (e.g. '/oauth2/authorization/google')
  // once it exists; while empty, the button explains the provider isn't connected yet.
  oauth: { google: '', apple: '' } as { google: string; apple: string },
};
