import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    listingCategory: {
      type: String,
      enum: ['room_transfer'],
      default: 'room_transfer',
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    propertyType: {
      type: String,
      enum: ['1BHK', '2BHK', '3BHK', '4BHK+', 'Studio', 'Shared Flat', 'PG / Co-living'],
      required: true,
    },
    sharingType: {
      type: String,
      enum: ['Single Occupancy', 'Double Sharing', 'Triple Sharing', 'Entire Flat'],
      default: 'Single Occupancy',
    },
    furnishing: {
      type: String,
      enum: ['Fully Furnished', 'Semi-Furnished', 'Unfurnished'],
      default: 'Semi-Furnished',
    },
    monthlyRent: {
      type: Number,
      required: true,
      min: 1000,
      max: 250000,
    },
    securityDeposit: {
      type: Number,
      required: true,
      min: 0,
      max: 1000000,
    },
    maintenanceCharges: {
      type: Number,
      default: 0,
      min: 0,
    },
    transferCommission: {
      type: Number,
      default: 0,
      min: 0,
      max: 1500,
    },
    totalRooms: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    availableRooms: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    occupancyType: {
      type: String,
      enum: ['Private Room', 'Shared Room', 'Entire Flat'],
      default: 'Private Room',
    },
    preferredGender: {
      type: String,
      enum: ['Any', 'Male', 'Female'],
      default: 'Any',
    },
    availableFrom: {
      type: Date,
      default: Date.now,
    },
    availableImmediately: {
      type: Boolean,
      default: false,
    },
    moveOutDate: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    },
    expiryReminderSentAt: {
      type: Date,
      default: null,
    },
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
      required: true,
      trim: true,
    },
    sector: {
      type: String,
      trim: true,
      default: '',
    },
    locality: {
      type: String,
      required: true,
      trim: true,
    },
    society: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Society',
      default: null,
    },
    societyName: {
      type: String,
      trim: true,
      maxlength: 140,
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
    blockNumber: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    blockKey: {
      type: String,
      trim: true,
      default: '',
    },
    floorNumber: {
      type: String,
      trim: true,
      maxlength: 40,
      default: '',
    },
    college: {
      type: String,
      trim: true,
      maxlength: 140,
      default: '',
    },
    studentName: {
      type: String,
      trim: true,
      maxlength: 80,
      default: '',
    },
    transferReason: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    isVerifiedProperty: {
      type: Boolean,
      default: false,
    },
    allowWhatsapp: {
      type: Boolean,
      default: true,
    },
    whatsappNumber: {
      type: String,
      trim: true,
      maxlength: 20,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      maxlength: 250,
      default: '',
    },
    landmark: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    coordinates: {
      lat: { type: Number, default: null },
      lng: { type: Number, default: null },
    },
    geoPoint: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        default: undefined,
      },
    },
    nearbyFacilities: {
      type: [String],
      default: [],
    },
    amenities: {
      type: [String],
      default: [],
    },
    houseRules: {
      type: [String],
      default: [],
    },
    images: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: '' },
      },
    ],
    transferStage: {
      type: String,
      enum: [
        'listing_created',
        'enquiry_received',
        'visit_scheduled',
        'owner_approval_pending',
        'owner_approval_confirmed',
        'handover_completed',
        'listing_transferred',
      ],
      default: 'listing_created',
    },
    transferCandidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    visitScheduledAt: {
      type: Date,
      default: null,
    },
    visitNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    ownerApprovalStatus: {
      type: String,
      enum: ['not_requested', 'pending', 'approved', 'rejected'],
      default: 'not_requested',
    },
    ownerApprovalConfirmedAt: {
      type: Date,
      default: null,
    },
    ownerApprovalNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    handoverCompletedAt: {
      type: Date,
      default: null,
    },
    transferredAt: {
      type: Date,
      default: null,
    },
    transferTimeline: [
      {
        stage: { type: String, required: true },
        note: { type: String, default: '' },
        actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
        createdAt: { type: Date, default: Date.now },
      },
    ],
    isPotentialDuplicate: {
      type: Boolean,
      default: false,
    },
    duplicateOf: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Property',
      default: null,
    },
    moderationNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    status: {
      type: String,
      enum: [
        'draft',
        'pending_verification',
        'available',
        'reserved',
        'occupied',
        'expired',
        'transferred',
        'rejected',
        'flagged',
        'removed',
      ],
      default: 'available',
    },
    viewsCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

propertySchema.index({ city: 1, listingCategory: 1, status: 1, monthlyRent: 1 });
propertySchema.index({ college: 1, societyName: 1, blockNumber: 1 });
propertySchema.index({ geoPoint: '2dsphere' }, { sparse: true });
propertySchema.index({ owner: 1, status: 1 });
propertySchema.index({ title: 'text', locality: 'text', city: 'text', description: 'text' });

export const Property = mongoose.model('Property', propertySchema);
