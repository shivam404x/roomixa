import mongoose from 'mongoose';

const verificationRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    requestType: {
      type: String,
      enum: ['student_id', 'work_email', 'phone', 'identity'],
      default: 'identity',
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    studentIdNumber: {
      type: String,
      trim: true,
      maxlength: 60,
      default: '',
    },
    documentUrl: {
      type: String,
      trim: true,
      default: '',
    },
    verificationNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    adminNote: {
      type: String,
      trim: true,
      maxlength: 300,
      default: '',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

verificationRequestSchema.index({ status: 1, createdAt: -1 });
verificationRequestSchema.index({ user: 1, createdAt: -1 });

export const VerificationRequest = mongoose.model(
  'VerificationRequest',
  verificationRequestSchema
);
