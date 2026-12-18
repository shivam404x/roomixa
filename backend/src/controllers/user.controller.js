import { User } from '../models/User.js';
import { Property } from '../models/Property.js';
import { Connection } from '../models/Connection.js';
import { Conversation } from '../models/Conversation.js';
import { Message } from '../models/Message.js';
import { SavedSearch } from '../models/SavedSearch.js';
import { Notification } from '../models/Notification.js';
import { Report } from '../models/Report.js';
import { VerificationRequest } from '../models/VerificationRequest.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sanitizePublicUser, sanitizeSelfUser } from '../utils/sanitize.js';
import { calculateCompatibility } from '../utils/compatibility.js';
import { resolveCanonicalLocation } from '../utils/locations.js';
import { buildRoommateDistance, isValidCoordPair } from '../utils/distance.js';
import { dispatchSavedSearchAlerts } from '../utils/listingLifecycle.js';

const ALLOWED_PROFILE_FIELDS = [
  'fullName',
  'avatar',
  'age',
  'gender',
  'professionStatus',
  'organization',
  'college',
  'course',
  'yearOfStudy',
  'collegeLocation',
  'company',
  'jobDesignation',
  'freelanceField',
  'workLocation',
  'bio',
  'country',
  'state',
  'city',
  'sector',
  'locality',
  'societyName',
  'block',
  'floor',
  'locationAccuracy',
  'preferredLocalities',
  'budgetMin',
  'budgetMax',
  'moveInTimeline',
  'moveInDate',
  'moveOutDate',
  'userIntent',
  'lookingFor',
  'roomSharingPreference',
  'foodPreference',
  'smoking',
  'drinking',
  'sleepSchedule',
  'cleanliness',
  'hobbies',
  'preferredGender',
  'preferredProfession',
  'preferredFood',
  'preferredTraits',
  'notificationPreferences',
  'onboardingCompleted',
];

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    '+email +phone +latitude +longitude +locationAccuracy +lastLocationUpdatedAt +savedProfiles +savedProperties +blockedUsers +verificationNote'
  );

  const updates = {};
  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const nextLat = req.body.latitude ?? req.body.coordinates?.lat;
  const nextLng = req.body.longitude ?? req.body.coordinates?.lng;
  if (isValidCoordPair(nextLat, nextLng)) {
    updates.latitude = Number(nextLat);
    updates.longitude = Number(nextLng);
    updates.coordinates = { lat: Number(nextLat), lng: Number(nextLng) };
    updates.geoPoint = { type: 'Point', coordinates: [Number(nextLng), Number(nextLat)] };
    if (req.body.locationAccuracy !== undefined && Number.isFinite(Number(req.body.locationAccuracy))) {
      updates.locationAccuracy = Number(req.body.locationAccuracy);
    }
    updates.lastLocationUpdatedAt = new Date();
  }

  // Enforce mandatory professional details during onboarding/profile completion
  const nextProf = updates.professionStatus ?? user.professionStatus;
  if (updates.onboardingCompleted || req.body.professionStatus !== undefined) {
    if (!nextProf) {
      throw new AppError('Profession selection is required.', 400);
    }
    if (nextProf === 'Student') {
      const col = (updates.college ?? updates.organization ?? user.college ?? user.organization ?? '').trim();
      if (!col) throw new AppError('College / University is required for students.', 400);
      updates.college = col;
      updates.organization = col;
    } else if (nextProf === 'Working Professional') {
      const comp = (updates.company ?? updates.organization ?? user.company ?? user.organization ?? '').trim();
      if (!comp) throw new AppError('Company name is required for working professionals.', 400);
      updates.company = comp;
      updates.organization = comp;
    } else if (nextProf === 'Freelancer' || nextProf === 'Other' || nextProf === 'Freelancer / Remote') {
      const fld = (updates.freelanceField ?? updates.organization ?? user.freelanceField ?? user.organization ?? '').trim();
      if (fld) {
        updates.freelanceField = fld;
        updates.organization = fld;
      }
    }
  }

  const nextMin = Number(updates.budgetMin ?? user.budgetMin);
  const nextMax = Number(updates.budgetMax ?? user.budgetMax);
  if (nextMin > nextMax) {
    throw new AppError('Minimum monthly budget cannot exceed maximum budget.', 400);
  }

  const normalizedLoc = resolveCanonicalLocation({
    country: updates.country ?? user.country,
    state: updates.state ?? user.state,
    city: updates.city ?? user.city,
    sector: updates.sector ?? user.sector,
    locality: updates.locality ?? user.locality,
    societyName: updates.societyName ?? user.societyName,
    block: updates.block ?? user.block,
    floor: updates.floor ?? user.floor,
  });

  if (updates.userIntent && !updates.lookingFor) {
    if (updates.userIntent === 'need_room') updates.lookingFor = 'Looking for Room Transfer';
    else if (updates.userIntent === 'leaving_room') updates.lookingFor = 'Need a flatmate for my flat';
    else updates.lookingFor = 'Looking for a Roommate';
  }

  Object.assign(user, updates, normalizedLoc);
  if (
    normalizedLoc.sector &&
    (!user.preferredLocalities || user.preferredLocalities.length === 0)
  ) {
    user.preferredLocalities = [normalizedLoc.sector];
  }
  user.lastActiveAt = new Date();
  await user.save();

  if (user.onboardingCompleted) {
    dispatchSavedSearchAlerts({
      targetType: 'roommate',
      item: user,
      actorId: user._id,
      io: req.app.get('io'),
    }).catch(() => {});
  }

  res.json({
    success: true,
    user: sanitizeSelfUser(user),
  });
});

export const updateGpsLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude, locationAccuracy, city, state } = req.body;
  if (!isValidCoordPair(latitude, longitude)) {
    throw new AppError('Valid latitude and longitude coordinates are required.', 400);
  }

  const user = await User.findById(req.user._id).select(
    '+email +phone +latitude +longitude +locationAccuracy +lastLocationUpdatedAt +savedProfiles +savedProperties +blockedUsers +verificationNote'
  );

  user.latitude = Number(latitude);
  user.longitude = Number(longitude);
  user.coordinates = { lat: Number(latitude), lng: Number(longitude) };
  user.geoPoint = { type: 'Point', coordinates: [Number(longitude), Number(latitude)] };
  user.locationAccuracy = Number.isFinite(Number(locationAccuracy))
    ? Number(locationAccuracy)
    : null;
  user.lastLocationUpdatedAt = new Date();

  if (city || state) {
    const loc = resolveCanonicalLocation({
      country: user.country || 'India',
      state: state ?? user.state,
      city: city ?? user.city,
      sector: user.sector,
      locality: user.locality,
      societyName: user.societyName,
      block: user.block,
      floor: user.floor,
    });
    if (loc.city) user.city = loc.city;
    if (loc.state) user.state = loc.state;
  }

  await user.save();

  res.json({
    success: true,
    user: sanitizeSelfUser(user),
  });
});

export const requestVerification = asyncHandler(async (req, res) => {
  const { verificationNote, studentIdNumber = '', studentIdDocumentUrl = '', phone = '' } = req.body;
  if (
    (!verificationNote || verificationNote.trim().length < 5) &&
    (!studentIdNumber || !studentIdNumber.trim()) &&
    (!studentIdDocumentUrl || !studentIdDocumentUrl.trim())
  ) {
    throw new AppError(
      'Please provide your college/company email, optional student ID, or verification note for review.',
      400
    );
  }

  const user = await User.findById(req.user._id).select(
    '+email +phone +savedProfiles +blockedUsers +verificationNote +studentIdNumber +studentIdDocumentUrl'
  );

  // Never allow self-verification; admins review & approve pending submissions
  if (user.verificationStatus === 'verified') {
    if (studentIdNumber.trim()) user.studentIdNumber = studentIdNumber.trim().slice(0, 60);
    if (studentIdDocumentUrl.trim()) user.studentIdDocumentUrl = studentIdDocumentUrl.trim();
    await user.save();
    return res.json({
      success: true,
      message: 'Your profile is already verified.',
      user: sanitizeSelfUser(user),
    });
  }

  user.verificationStatus = 'pending';
  if (verificationNote) user.verificationNote = verificationNote.trim().slice(0, 300);
  if (studentIdNumber.trim()) user.studentIdNumber = studentIdNumber.trim().slice(0, 60);
  if (studentIdDocumentUrl.trim()) user.studentIdDocumentUrl = studentIdDocumentUrl.trim();
  if (phone && !user.phone) {
    const cleanPhone = String(phone).replace(/\D/g, '').slice(-10);
    if (cleanPhone.length === 10) user.phone = `+91${cleanPhone}`;
  }
  await user.save();

  const requestType =
    studentIdNumber.trim() || studentIdDocumentUrl.trim() ? 'student_id' : 'identity';

  await VerificationRequest.findOneAndUpdate(
    { user: user._id, status: 'pending' },
    {
      $set: {
        requestType,
        studentIdNumber: studentIdNumber.trim().slice(0, 60),
        documentUrl: studentIdDocumentUrl.trim(),
        verificationNote: (verificationNote || '').trim().slice(0, 300),
      },
    },
    { upsert: true, new: true }
  );

  res.json({
    success: true,
    message: 'Verification request submitted for admin moderation review.',
    user: sanitizeSelfUser(user),
  });
});

export const getFlatmateProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const candidate = await User.findById(id).select('+blockedUsers +latitude +longitude');

  if (!candidate || candidate.accountStatus !== 'active') {
    throw new AppError('Flatmate profile not found.', 404);
  }

  if (req.user) {
    const viewerBlocked = (req.user.blockedUsers || []).some((b) => b.toString() === id);
    const candidateBlocked = (candidate.blockedUsers || []).some(
      (b) => b.toString() === req.user._id.toString()
    );
    if (viewerBlocked || candidateBlocked) {
      throw new AppError('This profile is unavailable.', 403);
    }
  }

  const compatibility = req.user ? calculateCompatibility(req.user, candidate) : null;
  const distanceInfo = buildRoommateDistance(req.user, candidate);

  let connectionStatus = 'none';
  let connectionId = null;
  if (req.user && req.user._id.toString() !== id) {
    const conn = await Connection.findOne({
      $or: [
        { requester: req.user._id, recipient: id },
        { requester: id, recipient: req.user._id },
      ],
    });
    if (conn) {
      connectionId = conn._id;
      if (conn.status === 'pending') {
        connectionStatus =
          conn.requester.toString() === req.user._id.toString()
            ? 'pending_sent'
            : 'pending_received';
      } else {
        connectionStatus = conn.status;
      }
    }
  }

  const isSaved = req.user
    ? (req.user.savedProfiles || []).some((s) => s.toString() === id)
    : false;

  const listings = await Property.find({ owner: id, status: 'available' })
    .sort({ createdAt: -1 })
    .limit(6);

  res.json({
    success: true,
    profile: sanitizePublicUser(candidate),
    compatibility,
    distanceInfo,
    connectionStatus,
    connectionId,
    isSaved,
    listings,
  });
});

export const toggleSaveProfile = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user._id.toString()) {
    throw new AppError('You cannot save your own profile.', 400);
  }

  const target = await User.findById(id);
  if (!target || target.accountStatus !== 'active') {
    throw new AppError('User profile not found.', 404);
  }

  const user = await User.findById(req.user._id).select('+savedProfiles');
  const existsIdx = user.savedProfiles.findIndex((s) => s.toString() === id);

  let isSaved = false;
  if (existsIdx >= 0) {
    user.savedProfiles.splice(existsIdx, 1);
    isSaved = false;
  } else {
    user.savedProfiles.push(target._id);
    isSaved = true;
  }

  await user.save();

  res.json({
    success: true,
    isSaved,
    savedProfiles: user.savedProfiles.map((s) => s.toString()),
  });
});

export const getSavedProfiles = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+savedProfiles +blockedUsers');
  const blockedSet = new Set((user.blockedUsers || []).map((b) => b.toString()));

  const savedUsers = await User.find({
    _id: { $in: user.savedProfiles || [] },
    accountStatus: 'active',
  });

  const connections = await Connection.find({
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  });

  const connMap = new Map();
  for (const c of connections) {
    const otherId =
      c.requester.toString() === req.user._id.toString()
        ? c.recipient.toString()
        : c.requester.toString();
    let st = c.status;
    if (st === 'pending') {
      st = c.requester.toString() === req.user._id.toString() ? 'pending_sent' : 'pending_received';
    }
    connMap.set(otherId, { status: st, connectionId: c._id });
  }

  const profiles = savedUsers
    .filter((u) => !blockedSet.has(u._id.toString()))
    .map((candidate) => ({
      ...sanitizePublicUser(candidate),
      compatibility: calculateCompatibility(req.user, candidate),
      connectionStatus: connMap.get(candidate._id.toString())?.status || 'none',
      connectionId: connMap.get(candidate._id.toString())?.connectionId || null,
      isSaved: true,
    }));

  res.json({
    success: true,
    profiles,
  });
});

export const blockUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (id === req.user._id.toString()) {
    throw new AppError('You cannot block yourself.', 400);
  }

  const user = await User.findById(req.user._id).select('+blockedUsers');
  if (!user.blockedUsers.some((b) => b.toString() === id)) {
    user.blockedUsers.push(id);
    await user.save();
  }

  await Connection.deleteMany({
    $or: [
      { requester: req.user._id, recipient: id },
      { requester: id, recipient: req.user._id },
    ],
  });

  res.json({
    success: true,
    message: 'User has been blocked.',
    blockedUsers: user.blockedUsers.map((b) => b.toString()),
  });
});

export const unblockUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(req.user._id).select('+blockedUsers');
  user.blockedUsers = user.blockedUsers.filter((b) => b.toString() !== id);
  await user.save();

  res.json({
    success: true,
    message: 'User has been unblocked.',
    blockedUsers: user.blockedUsers.map((b) => b.toString()),
  });
});

export const getBlockedUsers = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+blockedUsers');
  const blocked = await User.find({ _id: { $in: user.blockedUsers || [] } });
  res.json({
    success: true,
    users: blocked.map(sanitizePublicUser),
  });
});

export const toggleSaveProperty = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const property = await Property.findById(id);
  if (!property || property.status === 'removed') {
    throw new AppError('Listing not found.', 404);
  }

  const user = await User.findById(req.user._id).select('+savedProperties');
  const idx = (user.savedProperties || []).findIndex((s) => s.toString() === id);
  let isSaved = false;
  if (idx >= 0) {
    user.savedProperties.splice(idx, 1);
    isSaved = false;
  } else {
    user.savedProperties.push(property._id);
    isSaved = true;
  }
  await user.save();

  res.json({
    success: true,
    isSaved,
    savedProperties: user.savedProperties.map((s) => s.toString()),
  });
});

export const getSavedProperties = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+savedProperties');
  const props = await Property.find({
    _id: { $in: user.savedProperties || [] },
    status: { $ne: 'removed' },
  })
    .populate('owner')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    properties: props.map((p) => ({
      ...p.toObject(),
      owner: sanitizePublicUser(p.owner),
    })),
  });
});

export const deleteRoommatePost = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select(
    '+email +phone +latitude +longitude +locationAccuracy +lastLocationUpdatedAt +savedProfiles +savedProperties +blockedUsers +verificationNote'
  );
  if (!user) {
    throw new AppError('User not found.', 404);
  }

  user.onboardingCompleted = false;
  user.bio = '';
  user.societyName = '';
  user.societyKey = '';
  user.block = '';
  user.blockKey = '';
  user.floor = '';
  await user.save();

  res.json({
    success: true,
    message: 'Your roommate need post has been deleted.',
    user: sanitizeSelfUser(user),
  });
});

export const deleteMyAccount = asyncHandler(async (req, res) => {
  const { confirm } = req.body || {};
  if (confirm !== 'DELETE') {
    throw new AppError('Confirmation text "DELETE" is required to delete your account.', 400);
  }

  const userId = req.user._id;
  const userConvs = await Conversation.find({ participants: userId }).select('_id');
  const convIds = userConvs.map((c) => c._id);

  await Promise.all([
    Message.deleteMany({ conversation: { $in: convIds } }),
    Conversation.deleteMany({ _id: { $in: convIds } }),
    Connection.deleteMany({ $or: [{ requester: userId }, { recipient: userId }] }),
    SavedSearch.deleteMany({ user: userId }),
    Notification.deleteMany({ user: userId }),
    Report.deleteMany({ reporter: userId }),
    VerificationRequest.deleteMany({ user: userId }),
    Property.deleteMany({ owner: userId }),
    User.updateMany(
      {},
      { $pull: { savedProfiles: userId, blockedUsers: userId } }
    ),
    User.deleteOne({ _id: userId }),
  ]);

  res.json({
    success: true,
    message: 'Your ROOMIXA account and personal data have been permanently deleted.',
  });
});
