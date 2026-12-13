export const en = {
  brand: {
    tagline: 'Plan projects, ship tasks and meet as one team.',
  },
  fields: {
    name: 'Full name',
    email: 'Email',
    password: 'Password',
    newPassword: 'New password',
    passwordConfirmation: 'Confirm password',
    otp: 'Verification code',
    remember: 'Remember me',
  },
  placeholders: {
    name: 'Enter your full name',
    email: 'name@company.com',
    password: 'Enter your password',
    otp: '6-digit code',
  },
  hints: {
    passwordMin: 'At least 8 characters.',
  },
  validation: {
    nameRequired: 'Enter your name.',
    nameMax: 'Name must be 255 characters or fewer.',
    emailRequired: 'Enter your email.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    passwordMin: 'Password must be at least 8 characters.',
    passwordMismatch: 'Passwords do not match.',
    otpInvalid: 'Enter the code from your email.',
  },
  login: {
    pageTitle: 'Sign in · CollabSpace',
    title: 'Welcome back',
    subtitle: 'Sign in to continue to your workspace.',
    submit: 'Sign in',
    forgotPassword: 'Forgot password?',
    noAccount: 'New to CollabSpace?',
    createAccount: 'Create an account',
    resetSuccess: 'Your password was reset. Sign in with your new password.',
  },
  register: {
    pageTitle: 'Create account · CollabSpace',
    title: 'Create your account',
    subtitle: 'Start collaborating with your team in minutes.',
    submit: 'Create account',
    haveAccount: 'Already have an account?',
    signIn: 'Sign in',
  },
  forgot: {
    pageTitle: 'Reset password · CollabSpace',
    backToLogin: 'Back to sign in',
    email: {
      title: 'Forgot your password?',
      subtitle: 'Enter your email and we will send you a verification code.',
      submit: 'Send code',
    },
    otp: {
      title: 'Check your email',
      subtitle_one:
        'If an account exists for {{email}}, we sent a code. It expires in {{count}} minute.',
      subtitle_other:
        'If an account exists for {{email}}, we sent a code. It expires in {{count}} minutes.',
      submit: 'Verify code',
      resend: 'Send a new code',
      resent: 'A new code is on its way.',
      changeEmail: 'Use a different email',
    },
    password: {
      title: 'Set a new password',
      subtitle: 'Choose a strong password you have not used before.',
      submit: 'Reset password',
    },
  },
  session: {
    logout: 'Sign out',
  },
  demo: {
    title: 'Try the demo',
    intro:
      'This is a demo of CollabSpace. The production site is connected to the real CollabSpace API; this demo runs on sample data stored in your browser so you can explore every screen. Nothing is sent to a server.',
    adminNote:
      'Want to try the admin side? Creating a project needs a genuine administrator account on the live API, so use the Administrator or Project Manager access below to try it here.',
    roles: { admin: 'Administrator', manager: 'Project Manager', member: 'Team Member' },
    accounts: {
      admin: 'Full access: creates projects and tasks.',
      manager: 'Creates projects and tasks.',
      member: 'Can move tasks; creating a project is refused, like on the real server.',
    },
    fill: 'Use',
    fillAs: 'Fill in the {{role}} account',
    password: 'Password for every demo account:',
    signUp: 'You can also sign up with your own details: new accounts are Team Members.',
    realApi:
      'On the production site, sign-in, the dashboard, projects and tasks run against the live server, which lets only administrators and project managers create projects.',
    productionLink: 'Open the production site',
    reset: 'Reset demo data',
  },
} as const;
