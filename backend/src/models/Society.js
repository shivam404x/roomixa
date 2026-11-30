import mongoose from 'mongoose';

const societySchema = new mongoose.Schema(
  {
    societyName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    societyKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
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
      required: true,
      trim: true,
    },
    locality: {
      type: String,
      trim: true,
      default: '',
    },
    blocks: {
      type: [String],
      default: [],
    },
    // GeoJSON Point for MongoDB $near queries ([longitude, latitude])
    location: {
      type: {
        type: String,
        enum: ['Point'],
      },
      coordinates: {
        type: [Number],
        default: undefined,
      },
    },
    latitude: {
      type: Number,
      default: null,
    },
    longitude: {
      type: Number,
      default: null,
    },
    verificationStatus: {
      type: String,
      enum: ['unverified', 'pending', 'verified'],
      default: 'pending',
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

societySchema.index({ location: '2dsphere' }, { sparse: true });
societySchema.index({ city: 1, sector: 1 });
societySchema.index({ societyName: 'text', sector: 'text', city: 'text' });

export const Society = mongoose.model('Society', societySchema);
