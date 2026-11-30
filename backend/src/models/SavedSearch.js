import mongoose from 'mongoose';

const savedSearchSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    targetType: {
      type: String,
      enum: ['room_transfer', 'roommate'],
      default: 'room_transfer',
    },
    city: { type: String, trim: true, default: '' },
    sector: { type: String, trim: true, default: '' },
    societyName: { type: String, trim: true, default: '' },
    societyKey: { type: String, trim: true, default: '' },
    block: { type: String, trim: true, default: '' },
    blockKey: { type: String, trim: true, default: '' },
    budgetMin: { type: Number, default: null },
    budgetMax: { type: Number, default: null },
    profession: { type: String, trim: true, default: '' },
    roomSharingPreference: { type: String, trim: true, default: '' },
    preferredGender: { type: String, trim: true, default: '' },
    alertEnabled: { type: Boolean, default: true },
    lastTriggeredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

savedSearchSchema.index({ user: 1, createdAt: -1 });
savedSearchSchema.index({ targetType: 1, alertEnabled: 1, city: 1 });

export const SavedSearch = mongoose.model('SavedSearch', savedSearchSchema);
