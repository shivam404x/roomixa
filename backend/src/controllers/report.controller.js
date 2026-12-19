import { Report } from '../models/Report.js';
import { User } from '../models/User.js';
import { Property } from '../models/Property.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { evaluateSuspiciousAccount } from '../utils/listingLifecycle.js';

export const createReport = asyncHandler(async (req, res) => {
  const { targetType, targetId, reason, details = '' } = req.body;

  if (!['user', 'property', 'support'].includes(targetType)) {
    throw new AppError('Report targetType must be "user", "property", or "support".', 400);
  }
  if ((targetType !== 'support' && !targetId) || !reason || !reason.trim()) {
    throw new AppError('Target ID and reason are required.', 400);
  }

  const payload = {
    reporter: req.user._id,
    targetType,
    reason: reason.trim().slice(0, 120),
    details: details.trim().slice(0, 1000),
  };

  if (targetType === 'user') {
    if (targetId === req.user._id.toString()) {
      throw new AppError('You cannot report yourself.', 400);
    }
    const targetUser = await User.findById(targetId);
    if (!targetUser) {
      throw new AppError('Reported user not found.', 404);
    }
    payload.targetUser = targetUser._id;
  } else if (targetType === 'property') {
    const targetProperty = await Property.findById(targetId);
    if (!targetProperty) {
      throw new AppError('Reported listing not found.', 404);
    }
    payload.targetProperty = targetProperty._id;
  }

  const report = await Report.create(payload);

  if (targetType === 'user' && payload.targetUser) {
    const openReportCount = await Report.countDocuments({
      targetUser: payload.targetUser,
      status: { $in: ['open', 'reviewing'] },
    });
    if (openReportCount >= 2) {
      await evaluateSuspiciousAccount(payload.targetUser, 'multiple_safety_reports');
    }
  }

  res.status(201).json({
    success: true,
    message: 'Report submitted safely. Our moderation team will review it.',
    report,
  });
});
