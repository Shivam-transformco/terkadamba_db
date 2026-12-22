export const GENDER_OPTIONS = ['Male', 'Female', 'Other'];

export const OCCUPATION_TYPES = [
  'Student',
  'Working Professional',
  'Self-Employed',
  'Retired',
  'Homemaker',
  'Other',
];

export const CONNECTION_SOURCES = [
  'IITD',
  'Other College',
  'Area Devotee',
  'Online',
  'Referral',
  'Other',
];

export const INITIATION_STATUSES = [
  'Not Initiated',
  'Aspiring',
  'First Initiation',
  'Second Initiation',
];

export const DONATION_FREQUENCIES = ['Monthly', 'Quarterly', 'Yearly', 'One-time'];

export const USER_ROLES = ['admin', 'viewer'];

export const ALLOWED_PIPELINE_STAGES = [
  '$match',
  '$group',
  '$sort',
  '$project',
  '$limit',
  '$skip',
  '$count',
  '$unwind',
  '$addFields',
  '$bucket',
  '$facet',
  '$lookup',
  '$replaceRoot',
  '$set',
  '$sortByCount',
];
