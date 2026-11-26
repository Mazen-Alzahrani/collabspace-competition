export const common = {
  appName: 'CollabSpace',
  loading: 'Loading…',
  actions: {
    retry: 'Try again',
    goHome: 'Go to home',
  },
  errors: {
    title: 'Something went wrong',
    unauthenticated: 'Your session has expired. Please sign in again.',
    forbidden: 'You do not have permission to do this.',
    notFound: 'We could not find what you were looking for.',
    validation: 'Please check the highlighted fields.',
    network: 'Network problem. Check your connection and try again.',
    server: 'The server had a problem. Please try again shortly.',
    unknown: 'Something unexpected happened.',
  },
  notFound: {
    title: 'Page not found',
    description: 'The page you are looking for does not exist.',
  },
  home: {
    title: 'CollabSpace',
    subtitle: 'Project setup is ready. Features are coming next.',
  },
} as const;
