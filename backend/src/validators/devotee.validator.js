import { z } from 'zod';

const addressSchema = z.object({
  street: z.string().optional().default(''),
  city: z.string().optional().default(''),
  state: z.string().optional().default(''),
  pincode: z.string().optional().default(''),
  country: z.string().optional().default('India'),
}).optional();

export const createDevoteeSchema = z.object({
  firstName: z.string().min(1, 'First name is required').trim(),
  lastName: z.string().optional().default(''),
  spiritualName: z.string().optional().default(''),
  phone: z.string().min(10, 'Phone number must be at least 10 digits').trim(),
  alternatePhone: z.string().optional().default(''),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  dateOfBirth: z.string().optional().nullable().or(z.literal('')),
  gender: z.enum(['Male', 'Female', 'Other', '']).optional().default(''),

  permanentAddress: addressSchema,
  currentAddress: addressSchema,
  sameAsPermanent: z.boolean().optional().default(false),

  occupation: z.string().optional().default(''),
  occupationType: z.enum(['Student', 'Working Professional', 'Self-Employed', 'Retired', 'Homemaker', 'Other', '']).optional().default(''),
  currentOrganization: z.string().optional().default(''),
  designation: z.string().optional().default(''),

  connectedSince: z.string().optional().nullable().or(z.literal('')),
  connectionSource: z.enum(['IITD', 'Other College', 'Area Devotee', 'Online', 'Referral', 'Other', '']).optional().default(''),
  collegeName: z.string().optional().default(''),
  isAlumni: z.boolean().optional().default(false),
  batchYear: z.string().optional().default(''),
  batchClass: z.string().optional().default(''),

  chantingRounds: z.coerce.number().min(0).max(192).optional().default(0),
  initiationStatus: z.enum(['Not Initiated', 'Aspiring', 'First Initiation', 'Second Initiation', '']).optional().default('Not Initiated'),
  counselor: z.string().optional().default(''),
  connectedDevotee: z.string().optional().default(''),

  isMarried: z.boolean().optional().default(false),
  anniversary: z.string().optional().nullable().or(z.literal('')),
  spouseName: z.string().optional().default(''),
  spouseDOB: z.string().optional().nullable().or(z.literal('')),

  skills: z.array(z.string()).optional().default([]),
  pastContributions: z.array(z.string()).optional().default([]),

  isECSDonor: z.boolean().optional().default(false),
  ecsAmount: z.coerce.number().min(0).optional().default(0),
  donationFrequency: z.enum(['Monthly', 'Quarterly', 'Yearly', 'One-time', '']).optional().default(''),

  education: z.string().optional().default(''),
  willingToVolunteer: z.enum(['Yes', 'No', 'Maybe', '']).optional().default(''),
  supportExpected: z.string().optional().default(''),
  remark: z.string().optional().default(''),
  tags: z.array(z.string()).optional().default([]),
});

export const updateDevoteeSchema = createDevoteeSchema.partial();
