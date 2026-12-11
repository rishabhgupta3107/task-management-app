// Production environment. An empty apiUrl means the API is served from the same origin (e.g. behind a reverse proxy), so requests go to /api/... on the current host.
export const environment = {
  production: true,
  apiUrl: '',
  // Sign-in providers. Set each to the backend's OAuth start URL (e.g. '/oauth2/authorization/google')
  // once it exists; while empty, the button explains the provider isn't connected yet.
  oauth: { google: '', apple: '' } as { google: string; apple: string },
};
