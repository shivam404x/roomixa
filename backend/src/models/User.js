import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
      select: false,
    },
    phone: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      select: false,
    },
    otpCodeHash: {
      type: String,
      select: false,
    },
    otpExpires: {
      type: Date,
      select: false,
    },
    passwordHash: {
      type: String,
      select: false,
    },
    googleId: {
      type: String,
      sparse: true,
      select: false,
    },
    facebookId: {
      type: String,
      sparse: true,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isPhoneVerified: {
      type: Boolean,
      default: false,
    },
    emailVerifyToken: {
      type: String,
      select: false,
    },
    emailVerifyExpires: {
      type: Date,
      select: false,
    },
    resetPasswordToken: {
      type: String,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      select: false,
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified'],
      default: 'unverified',
    },
    isStudentVerified: {
      type: Boolean,
      default: false,
    },
    studentIdNumber: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
      select: false,
    },
    studentIdDocumentUrl: {
      type: String,
      default: '',
      select: false,
    },
    verificationNote: {
      type: String,
      default: '',
      select: false,
    },
    isSuspicious: {
      type: Boolean,
      default: false,
      select: false,
    },
    suspiciousFlags: {
      type: [String],
      default: [],
      select: false,
    },
    accountStatus: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
    },
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },

    // Public Profile Information (no sensitive personal info exposed)
    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    avatar: {
      type: String,
      default: '',
    },
    age: {
      type: Number,
      min: 18,
      max: 75,
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Non-Binary', 'Prefer not to say'],
      default: 'Prefer not to say',
    },
    professionStatus: {
      type: String,
      enum: ['Student', 'Working Professional', 'Freelancer', 'Other', 'Freelancer / Remote', 'Exam Aspirant'],
      default: 'Student',
    },
    organization: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    college: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    course: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    yearOfStudy: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    collegeLocation: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    company: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    jobDesignation: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    freelanceField: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    workLocation: {
      type: String,
      trim: true,
      maxlength: 120,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },

    // Location & Budget
    country: {
      type: String,
      trim: true,
      default: 'India',
    },
    state: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: 'Bengaluru',
    },
    sector: {
      type: String,
      trim: true,
      default: '',
    },
    locality: {
      type: String,
      trim: true,
      default: '',
    },
    societyName: {
      type: String,
      trim: true,
      default: '',
    },
    societyKey: {
      type: String,
      trim: true,
      default: '',
    },
    sectorKey: {
      type: String,
      trim: true,
      default: '',
    },
    block: {
      type: String,
      trim: true,
      default: '',
    },
    blockKey: {
      type: String,
      trim: true,
      default: '',
    },
    floor: {
      type: String,
      trim: true,
      default: '',
    },
    latitude: {
      type: Number,
      default: null,
      select: false,
    },
    longitude: {
      type: Number,
      default: null,
      select: false,
    },
    locationAccuracy: {
      type: Number,
      default: null,
      select: false,
    },
    lastLocationUpdatedAt: {
      type: Date,
      default: null,
      select: false,
    },
    coordinates: {
      lat: { type: Number, default: null, select: false },
      lng: { type: Number, default: null, select: false },
    },
    geoPoint: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        default: undefined,
        select: false,
      },
    },
    preferredLocalities: {
      type: [String],
      default: [],
    },
    budgetMin: {
      type: Number,
      min: 1000,
      max: 200000,
      default: 8000,
    },
    budgetMax: {
      type: Number,
      min: 1000,
      max: 200000,
      default: 18000,
    },
    moveInTimeline: {
      type: String,
      enum: ['Immediately', 'Within 2 weeks', 'Next month', 'Flexible'],
      default: 'Flexible',
    },
    moveInDate: {
      type: Date,
      default: null,
    },
    moveOutDate: {
      type: Date,
      default: null,
    },
    userIntent: {
      type: String,
      enum: ['need_roommate', 'need_room', 'leaving_room'],
      default: 'need_roommate',
    },
    lookingFor: {
      type: String,
      enum: ['Need a flat & flatmate', 'Need a flatmate for my flat', 'Exploring shared rooms', 'Looking for a Roommate', 'Looking for Room Transfer'],
      default: 'Looking for a Roommate',
    },
    roomSharingPreference: {
      type: String,
      enum: ['Any', 'Single Room', 'Double Sharing', 'Triple Sharing'],
      default: 'Any',
    },

    // Lifestyle Habits
    foodPreference: {
      type: String,
      enum: ['Vegetarian', 'Non-Vegetarian', 'Eggetarian', 'Vegan', 'Jain'],
      default: 'Vegetarian',
    },
    smoking: {
      type: String,
      enum: ['Never', 'Occasionally', 'Regularly'],
      default: 'Never',
    },
    drinking: {
      type: String,
      enum: ['Never', 'Occasionally', 'Socially', 'Regularly'],
      default: 'Never',
    },
    sleepSchedule: {
      type: String,
      enum: ['Early Bird', 'Night Owl', 'Flexible'],
      default: 'Flexible',
    },
    cleanliness: {
      type: String,
      enum: ['Neat Freak', 'Moderately Tidy', 'Relaxed'],
      default: 'Moderately Tidy',
    },
    hobbies: {
      type: [String],
      default: [],
    },

    // Preferred Roommate Characteristics
    preferredGender: {
      type: String,
      enum: ['Any', 'Male', 'Female', 'Non-Binary'],
      default: 'Any',
    },
    preferredProfession: {
      type: String,
      enum: ['Any', 'Student', 'Working Professional'],
      default: 'Any',
    },
    preferredFood: {
      type: String,
      enum: ['Any', 'Vegetarian Only', 'No Preference'],
      default: 'Any',
    },
    preferredTraits: {
      type: [String],
      default: [],
    },

    // Saved & Safety Lists (private)
    savedProfiles: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        select: false,
      },
    ],
    savedProperties: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Property',
        select: false,
      },
    ],
    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        select: false,
      },
    ],
    notificationPreferences: {
      savedSearchAlerts: { type: Boolean, default: true },
      listingExpiryAlerts: { type: Boolean, default: true },
      connectionAlerts: { type: Boolean, default: true },
      chatAlerts: { type: Boolean, default: true },
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

userSchema.index({ city: 1, accountStatus: 1, onboardingCompleted: 1 });
userSchema.index({ city: 1, sectorKey: 1, societyKey: 1, blockKey: 1 });
userSchema.index({ geoPoint: '2dsphere' }, { sparse: true });
userSchema.index({ budgetMin: 1, budgetMax: 1 });
userSchema.index({ fullName: 'text', organization: 'text', city: 'text', sector: 'text', societyName: 'text', preferredLocalities: 'text' });

export const User = mongoose.model('User', userSchema);
