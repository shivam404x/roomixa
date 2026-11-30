import { User } from '../models/User.js';
import { Property } from '../models/Property.js';
import { Connection } from '../models/Connection.js';
import { Report } from '../models/Report.js';
import { Society } from '../models/Society.js';
import { Notification } from '../models/Notification.js';
import { AdminLog } from '../models/AdminLog.js';
import { VerificationRequest } from '../models/VerificationRequest.js';
import { isValidCoordPair } from '../utils/distance.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sanitizeSelfUser } from '../utils/sanitize.js';
import {
  dispatchSavedSearchAlerts,
  runListingLifecycleSweep,
} from '../utils/listingLifecycle.js';

async function recordAdminLog({ adminId, action, targetType, targetId, details = '', metadata = null }) {
  try {
    await AdminLog.create({
      admin: adminId,
      action,
      targetType,
      targetId,
      details: String(details || '').slice(0, 300),
      metadata,
    });
  } catch {
    // Audit log failure should never break primary moderation response
  }
}

export const getAdminStats = asyncHandler(async (_req, res) => {
  await runListingLifecycleSweep().catch(() => {});

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalUsers,
    activeUsers,
    studentsCount,
    workingProfessionalsCount,
    verifiedUsers,
    pendingVerifications,
    suspendedUsers,
    suspiciousAccounts,
    activeListings,
    successfulTransfers,
    expiredListings,
    flaggedListings,
    openReports,
    reportedUserIds,
    totalConnections,
    cityBreakdown,
    societyDemand,
    societyListings,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ accountStatus: 'active', lastActiveAt: { $gte: thirtyDaysAgo } }),
    User.countDocuments({ professionStatus: 'Student' }),
    User.countDocuments({ professionStatus: 'Working Professional' }),
    User.countDocuments({ verificationStatus: 'verified' }),
    User.countDocuments({ verificationStatus: 'pending' }),
    User.countDocuments({ accountStatus: 'suspended' }),
    User.countDocuments({ isSuspicious: true }),
    Property.countDocuments({ status: 'available' }),
    Property.countDocuments({
      $or: [{ status: 'transferred' }, { transferStage: 'listing_transferred' }],
    }),
    Property.countDocuments({ status: 'expired' }),
    Property.countDocuments({ status: 'flagged' }),
    Report.countDocuments({ status: { $in: ['open', 'reviewing'] } }),
    Report.distinct('targetUser', { targetUser: { $ne: null } }),
    Connection.countDocuments({ status: 'accepted' }),
    User.aggregate([
      { $match: { city: { $ne: '' } } },
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    User.aggregate([
      { $match: { societyName: { $ne: '' }, accountStatus: 'active' } },
      { $group: { _id: '$societyName', city: { $first: '$city' }, demandCount: { $sum: 1 } } },
      { $sort: { demandCount: -1 } },
      { $limit: 8 },
    ]),
    Property.aggregate([
      { $match: { societyName: { $ne: '' }, status: { $ne: 'removed' } } },
      {
        $group: {
          _id: '$societyName',
          city: { $first: '$city' },
          totalListings: { $sum: 1 },
          activeListings: {
            $sum: { $cond: [{ $eq: ['$status', 'available'] }, 1, 0] },
          },
          transferredCount: {
            $sum: { $cond: [{ $eq: ['$status', 'transferred'] }, 1, 0] },
          },
        },
      },
      { $sort: { totalListings: -1 } },
      { $limit: 8 },
    ]),
  ]);

  res.json({
    success: true,
    stats: {
      totalUsers,
      activeUsers,
      studentsCount,
      workingProfessionalsCount,
      verifiedUsers,
      pendingVerifications,
      suspendedUsers,
      suspiciousAccounts,
      reportedAccounts: reportedUserIds.length,
      activeListings,
      successfulTransfers,
      expiredListings,
      flaggedListings,
      openReports,
      totalConnections,
      cityBreakdown,
      societyDemand,
      societyListings,
    },
  });
});

export const getModerationReports = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }

  const reports = await Report.find(filter)
    .populate('reporter', 'fullName avatar role')
    .populate('targetUser', 'fullName avatar city professionStatus accountStatus verificationStatus')
    .populate('targetProperty', 'title city locality monthlyRent status owner')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    reports,
  });
});

export const moderateReport = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, adminNotes = '', action = 'none' } = req.body;

  if (!['open', 'reviewing', 'resolved', 'dismissed'].includes(status)) {
    throw new AppError('Invalid report status.', 400);
  }

  const report = await Report.findById(id);
  if (!report) {
    throw new AppError('Report not found.', 404);
  }

  report.status = status;
  report.adminNotes = adminNotes.trim();
  report.reviewedBy = req.user._id;
  await report.save();

  if (action === 'suspend_user' && report.targetUser) {
    await User.findByIdAndUpdate(report.targetUser, { accountStatus: 'suspended' });
  } else if (action === 'remove_property' && report.targetProperty) {
    await Property.findByIdAndUpdate(report.targetProperty, { status: 'removed' });
  } else if (action === 'flag_property' && report.targetProperty) {
    await Property.findByIdAndUpdate(report.targetProperty, { status: 'flagged' });
  }

  await recordAdminLog({
    adminId: req.user._id,
    action: `report_${status}`,
    targetType: 'report',
    targetId: report._id,
    details: `Action: ${action}${adminNotes ? ` — ${adminNotes.trim()}` : ''}`,
    metadata: { status, action },
  });

  res.json({
    success: true,
    report,
  });
});

export const getAdminUsers = asyncHandler(async (req, res) => {
  const { verificationStatus, accountStatus, q } = req.query;
  const filter = {};
  if (verificationStatus && verificationStatus !== 'all') {
    filter.verificationStatus = verificationStatus;
  }
  if (accountStatus && accountStatus !== 'all') {
    filter.accountStatus = accountStatus;
  }
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [{ fullName: regex }, { city: regex }, { organization: regex }];
  }

  const users = await User.find(filter)
    .select('+email +phone +verificationNote +studentIdNumber +studentIdDocumentUrl +isSuspicious +suspiciousFlags')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    users: users.map(sanitizeSelfUser),
  });
});

export const moderateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { verificationStatus, accountStatus, role, isPhoneVerified, isStudentVerified, isSuspicious } = req.body;

  const user = await User.findById(id).select(
    '+email +phone +verificationNote +studentIdNumber +studentIdDocumentUrl +isSuspicious +suspiciousFlags'
  );
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  if (verificationStatus && ['unverified', 'pending', 'verified'].includes(verificationStatus)) {
    user.verificationStatus = verificationStatus;
    if (verificationStatus === 'verified' && user.professionStatus === 'Student') {
      user.isStudentVerified = true;
    }
  }
  if (typeof isPhoneVerified === 'boolean') user.isPhoneVerified = isPhoneVerified;
  if (typeof isStudentVerified === 'boolean') user.isStudentVerified = isStudentVerified;
  if (typeof isSuspicious === 'boolean') {
    user.isSuspicious = isSuspicious;
    if (!isSuspicious) user.suspiciousFlags = [];
  }
  if (accountStatus && ['active', 'suspended'].includes(accountStatus)) {
    if (user._id.toString() === req.user._id.toString() && accountStatus === 'suspended') {
      throw new AppError('Admins cannot suspend themselves.', 400);
    }
    user.accountStatus = accountStatus;
  }
  if (role && ['user', 'admin'].includes(role)) {
    user.role = role;
  }

  await user.save();

  await recordAdminLog({
    adminId: req.user._id,
    action: 'moderate_user',
    targetType: 'user',
    targetId: user._id,
    details: [
      verificationStatus ? `verification=${verificationStatus}` : '',
      accountStatus ? `account=${accountStatus}` : '',
      role ? `role=${role}` : '',
    ]
      .filter(Boolean)
      .join(', ') || 'Updated user moderation fields',
    metadata: { verificationStatus, accountStatus, role, isSuspicious },
  });

  res.json({
    success: true,
    user: sanitizeSelfUser(user),
  });
});

export const getAdminProperties = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }

  const properties = await Property.find(filter)
    .populate('owner', 'fullName city verificationStatus')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    properties,
  });
});

export const moderateProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, isVerifiedProperty, moderationNote } = req.body;

  if (
    status &&
    !['pending_verification', 'available', 'reserved', 'occupied', 'rejected', 'flagged', 'removed'].includes(status)
  ) {
    throw new AppError('Invalid property status.', 400);
  }

  const property = await Property.findById(id).populate(
    'owner',
    'fullName city verificationStatus'
  );
  if (!property) {
    throw new AppError('Property not found.', 404);
  }

  const prevStatus = property.status;
  if (status) property.status = status;
  if (typeof isVerifiedProperty === 'boolean') property.isVerifiedProperty = isVerifiedProperty;
  if (typeof moderationNote === 'string') property.moderationNote = moderationNote.trim().slice(0, 300);

  await property.save();

  const io = req.app.get('io');
  const ownerId = property.owner?._id || property.owner;

  if (ownerId && status === 'available' && prevStatus !== 'available') {
    const notif = await Notification.create({
      user: ownerId,
      type: 'listing_approved',
      title: 'Room Transfer Listing Approved',
      message: `"${property.title}" is now live on ROOMIXA.${property.isVerifiedProperty ? ' Verified badge enabled.' : ''}`,
      link: `/flats/${property._id}`,
      metadata: { propertyId: property._id, status: property.status },
    });
    if (io) io.to(`user:${ownerId.toString()}`).emit('notification:new', notif);

    dispatchSavedSearchAlerts({
      targetType: 'room_transfer',
      item: property,
      actorId: ownerId,
      io,
    }).catch(() => {});
  } else if (ownerId && status === 'rejected' && prevStatus !== 'rejected') {
    const notif = await Notification.create({
      user: ownerId,
      type: 'listing_rejected',
      title: 'Room Transfer Listing Needs Updates',
      message:
        property.moderationNote ||
        `"${property.title}" was rejected during review. Update details and resubmit from My Listings.`,
      link: '/my-listings',
      metadata: { propertyId: property._id, status: property.status },
    });
    if (io) io.to(`user:${ownerId.toString()}`).emit('notification:new', notif);
  }

  await recordAdminLog({
    adminId: req.user._id,
    action: `property_${property.status}`,
    targetType: 'property',
    targetId: property._id,
    details: moderationNote || `Updated listing "${property.title}" to ${property.status}`,
    metadata: { prevStatus, status: property.status, isVerifiedProperty: property.isVerifiedProperty },
  });

  res.json({
    success: true,
    property,
  });
});

export const getAdminSocieties = asyncHandler(async (req, res) => {
  const { verificationStatus } = req.query;
  const filter = {};
  if (verificationStatus && verificationStatus !== 'all') {
    filter.verificationStatus = verificationStatus;
  }
  const societies = await Society.find(filter)
    .populate('submittedBy', 'fullName city')
    .sort({ createdAt: -1 })
    .limit(100);
  res.json({ success: true, societies });
});

export const moderateSociety = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { verificationStatus, latitude, longitude, sector, locality } = req.body;

  const society = await Society.findById(id);
  if (!society) {
    throw new AppError('Society not found.', 404);
  }

  const hasLatInput = latitude !== undefined && latitude !== null && String(latitude).trim() !== '';
  const hasLngInput = longitude !== undefined && longitude !== null && String(longitude).trim() !== '';
  if (hasLatInput || hasLngInput) {
    if (!hasLatInput || !hasLngInput || !isValidCoordPair(latitude, longitude)) {
      throw new AppError(
        'Both valid latitude (-90 to 90) and longitude (-180 to 180) are required.',
        400
      );
    }
    society.latitude = Number(latitude);
    society.longitude = Number(longitude);
    society.location = {
      type: 'Point',
      coordinates: [Number(longitude), Number(latitude)],
    };
  }

  if (typeof sector === 'string' && sector.trim()) {
    society.sector = sector.trim();
  }
  if (typeof locality === 'string' && locality.trim()) {
    society.locality = locality.trim();
  }

  if (
    verificationStatus &&
    ['unverified', 'pending', 'verified'].includes(verificationStatus)
  ) {
    society.verificationStatus = verificationStatus;
    if (verificationStatus === 'verified') {
      society.verifiedBy = req.user._id;
      society.verifiedAt = new Date();
    }
  }

  await society.save();

  await recordAdminLog({
    adminId: req.user._id,
    action: 'moderate_society',
    targetType: 'society',
    targetId: society._id,
    details: `${society.societyName}: status=${society.verificationStatus}${
      isValidCoordPair(society.latitude, society.longitude)
        ? ` (${society.latitude.toFixed(4)}, ${society.longitude.toFixed(4)})`
        : ''
    }`,
    metadata: { verificationStatus: society.verificationStatus, latitude: society.latitude, longitude: society.longitude },
  });

  res.json({ success: true, society });
});

export const getVerificationRequests = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.status = status;
  }

  const requests = await VerificationRequest.find(filter)
    .populate('user', 'fullName avatar city professionStatus college company verificationStatus')
    .populate('reviewedBy', 'fullName')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({ success: true, requests });
});

export const reviewVerificationRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, adminNote = '' } = req.body;

  if (!['approved', 'rejected'].includes(status)) {
    throw new AppError('Verification review status must be approved or rejected.', 400);
  }

  const request = await VerificationRequest.findById(id).populate('user');
  if (!request) {
    throw new AppError('Verification request not found.', 404);
  }

  request.status = status;
  request.adminNote = adminNote.trim().slice(0, 300);
  request.reviewedBy = req.user._id;
  request.reviewedAt = new Date();
  await request.save();

  if (request.user) {
    const targetUser = await User.findById(request.user._id);
    if (targetUser) {
      targetUser.verificationStatus = status === 'approved' ? 'verified' : 'unverified';
      if (status === 'approved' && (request.requestType === 'student_id' || targetUser.professionStatus === 'Student')) {
        targetUser.isStudentVerified = true;
      }
      await targetUser.save();

      const notif = await Notification.create({
        user: targetUser._id,
        type: 'system',
        title:
          status === 'approved'
            ? 'Identity Verification Approved'
            : 'Verification Request Declined',
        message:
          status === 'approved'
            ? 'Your ROOMIXA verified badge is now active on your profile.'
            : request.adminNote || 'Your verification request needs clearer student/work proof. Re-submit from Settings.',
        link: '/settings',
        metadata: { verificationRequestId: request._id, status },
      });
      const io = req.app.get('io');
      if (io) io.to(`user:${targetUser._id.toString()}`).emit('notification:new', notif);
    }
  }

  await recordAdminLog({
    adminId: req.user._id,
    action: `verification_${status}`,
    targetType: 'verification_request',
    targetId: request._id,
    details: `${request.user?.fullName || 'User'} (${request.requestType}): ${status}${
      request.adminNote ? ` — ${request.adminNote}` : ''
    }`,
    metadata: { status, userId: request.user?._id },
  });

  const populated = await VerificationRequest.findById(request._id)
    .populate('user', 'fullName avatar city professionStatus college company verificationStatus')
    .populate('reviewedBy', 'fullName');

  res.json({ success: true, request: populated });
});

export const getAdminLogs = asyncHandler(async (_req, res) => {
  const logs = await AdminLog.find({})
    .populate('admin', 'fullName role')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({ success: true, logs });
});
