export interface Address {
  street: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

export interface Devotee {
  _id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  spiritualName: string;
  phone: string;
  alternatePhone: string;
  email: string;
  dateOfBirth: string | null;
  gender: 'Male' | 'Female' | 'Other' | '';

  permanentAddress: Address;
  currentAddress: Address;
  sameAsPermanent: boolean;

  occupation: string;
  occupationType: string;
  currentOrganization: string;
  designation: string;

  connectedSince: string | null;
  connectionSource: string;
  collegeName: string;
  isAlumni: boolean;
  batchYear: string;
  batchClass: string;

  chantingRounds: number;
  initiationStatus: string;
  counselor: string;
  connectedDevotee: string;

  isMarried: boolean;
  anniversary: string | null;
  spouseName: string;
  spouseDOB: string | null;

  skills: string[];
  pastContributions: string[];

  isECSDonor: boolean;
  ecsAmount: number;
  donationFrequency: string;

  education: string;
  willingToVolunteer: 'Yes' | 'No' | 'Maybe' | '';
  supportExpected: string;

  remark: string;
  tags: string[];
  profileImage: string;
  isActive: boolean;

  createdBy: { _id: string; name: string } | null;
  updatedBy: { _id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export type DevoteeFormData = Omit<Devotee, '_id' | 'fullName' | 'createdBy' | 'updatedBy' | 'createdAt' | 'updatedAt'>;
