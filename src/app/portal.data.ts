export type UserRole = 'OFFICERS' | 'OWNERS' | 'GUARDS';

export type LoginStep = 'username' | 'password';

export type AccountProfile = {
  username: string;
  password: string;
  passwordHint: string;
  displayName: string;
  role: UserRole;
};

export type RoleModule = {
  role: UserRole;
  title: string;
  description: string;
  features: string[];
  accent: string;
};

export const roleModules: RoleModule[] = [
  {
    role: 'OFFICERS',
    title: 'Officers Control Center',
    description: 'Full administration for dashboards, users, payments, concerns, and announcements.',
    features: [
      'Update dashboard metrics and HOA summaries',
      'Manage resident and staff accounts',
      'Review payments and upload history',
      'Publish community announcements'
    ],
    accent: 'forest'
  },
  {
    role: 'OWNERS',
    title: 'Owners Self-Service',
    description: 'Resident-facing access for payments, concerns, and HOA updates.',
    features: [
      'Submit proof of payment',
      'Raise concerns and track status',
      'Read HOA announcements on the dashboard',
      'See important community reminders'
    ],
    accent: 'sun'
  },
  {
    role: 'GUARDS',
    title: 'Guards Operations Desk',
    description: 'Operational view for assessing concerns and sending community alerts.',
    features: [
      'Assess and update owner concerns',
      'Send garbage truck arrival notifications',
      'Watch active requests that need action',
      'Coordinate HOA field updates'
    ],
    accent: 'leaf'
  }
];

export const sampleAccounts: AccountProfile[] = [
  {
    username: 'officer.admin',
    password: 'Officer@123',
    passwordHint: 'Demo password: Officer@123',
    displayName: 'Officer Admin',
    role: 'OFFICERS'
  },
  {
    username: 'owner.santos',
    password: 'Owner@123',
    passwordHint: 'Demo password: Owner@123',
    displayName: 'Maria Santos',
    role: 'OWNERS'
  },
  {
    username: 'guard.reyes',
    password: 'Guard@123',
    passwordHint: 'Demo password: Guard@123',
    displayName: 'Guard Reyes',
    role: 'GUARDS'
  }
];
