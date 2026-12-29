import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    street: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    pincode: { type: String, trim: true, default: '' },
    country: { type: String, trim: true, default: 'India' },
  },
  { _id: false }
);

const devoteeSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
    },
    lastName: {
      type: String,
      trim: true,
      default: '',
    },
    spiritualName: { type: String, trim: true, default: '' },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
    },
    alternatePhone: { type: String, trim: true, default: '' },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      set: (v) => (!v || v.trim() === '' ? null : v),
    },
    dateOfBirth: { type: Date },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
    },

    // Address
    permanentAddress: { type: addressSchema, default: () => ({}) },
    currentAddress: { type: addressSchema, default: () => ({}) },
    sameAsPermanent: { type: Boolean, default: false },

    // Professional
    occupation: { type: String, trim: true, default: '' },
    occupationType: {
      type: String,
      enum: ['Student', 'Working Professional', 'Self-Employed', 'Retired', 'Homemaker', 'Other', ''],
      default: '',
    },
    currentOrganization: { type: String, trim: true, default: '' },
    designation: { type: String, trim: true, default: '' },

    // ISKCON Connection
    connectedSince: { type: Date },
    connectionSource: {
      type: String,
      enum: ['IITD', 'Other College', 'Area Devotee', 'Online', 'Referral', 'Other', ''],
      default: '',
    },
    collegeName: { type: String, trim: true, default: '' },
    isAlumni: { type: Boolean, default: false },
    batchYear: { type: String, trim: true, default: '' },
    batchClass: { type: String, trim: true, default: '' },

    // Spiritual
    chantingRounds: { type: Number, min: 0, max: 192, default: 0 },
    initiationStatus: {
      type: String,
      enum: ['Not Initiated', 'Aspiring', 'First Initiation', 'Second Initiation', ''],
      default: 'Not Initiated',
    },
    counselor: { type: String, trim: true, default: '' },
    connectedDevotee: { type: String, trim: true, default: '' },

    // Personal
    isMarried: { type: Boolean, default: false },
    anniversary: { type: Date },
    spouseName: { type: String, trim: true, default: '' },
    spouseDOB: { type: Date },

    // Skills & Contributions
    skills: [{ type: String, trim: true }],
    pastContributions: [{ type: String, trim: true }],

    // Donation
    isECSDonor: { type: Boolean, default: false },
    ecsAmount: { type: Number, default: 0, min: 0 },
    donationFrequency: {
      type: String,
      enum: ['Monthly', 'Quarterly', 'Yearly', 'One-time', ''],
      default: '',
    },

    // Education
    education: { type: String, trim: true, default: '' },

    // Volunteer & Support
    willingToVolunteer: {
      type: String,
      enum: ['Yes', 'No', 'Maybe', ''],
      default: '',
    },
    supportExpected: { type: String, trim: true, default: '' },

    // Additional
    remark: { type: String, trim: true, default: '' },
    tags: [{ type: String, trim: true }],
    profileImage: { type: String, default: '' },
    isActive: { type: Boolean, default: true },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance (phone and email already indexed via unique: true)
devoteeSchema.index({ 'currentAddress.city': 1 });
devoteeSchema.index({ chantingRounds: 1 });
devoteeSchema.index({ isECSDonor: 1 });
devoteeSchema.index({ occupationType: 1 });
devoteeSchema.index({ connectionSource: 1 });
devoteeSchema.index({ isActive: 1 });
devoteeSchema.index({ firstName: 'text', lastName: 'text', spiritualName: 'text', phone: 'text', email: 'text', counselor: 'text', connectedDevotee: 'text', education: 'text', occupation: 'text' });

devoteeSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

devoteeSchema.set('toJSON', { virtuals: true });
devoteeSchema.set('toObject', { virtuals: true });

const Devotee = mongoose.model('Devotee', devoteeSchema);
export default Devotee;
