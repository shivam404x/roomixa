import { Property } from '../models/Property.js';
import { Connection } from '../models/Connection.js';
import { Conversation } from '../models/Conversation.js';
import { Notification } from '../models/Notification.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sanitizePublicUser } from '../utils/sanitize.js';
import { calculateCompatibility } from '../utils/compatibility.js';
import { normalizeCompactKey, resolveCanonicalLocation } from '../utils/locations.js';
import { buildRoommateDistance, isValidCoordPair } from '../utils/distance.js';
import { findOrCreateSocietyRecord } from './society.controller.js';
import { buildParticipantKey } from './connection.controller.js';
import {
  dispatchSavedSearchAlerts,
  evaluateSuspiciousAccount,
  runListingLifecycleSweep,
} from '../utils/listingLifecycle.js';

export const listProperties = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    city,
    locality,
    college,
    societyName,
    blockNumber,
    minRent,
    maxRent,
    propertyType,
    sharingType,
    occupancyType,
    furnishing,
    preferredGender,
    availableBefore,
    verifiedOnly,
    studentZone,
    amenities,
    viewerLat,
    viewerLng,
    radiusKm,
    sort = 'newest',
    page = 1,
    limit = 24,
  } = req.query;

  // Run cost-free expiration sweep asynchronously if any listings crossed expiresAt
  await runListingLifecycleSweep(req.app.get('io')).catch(() => {});

  const now = new Date();
  const filter = {
    status: 'available',
    listingCategory: 'room_transfer',
    $and: [{ $or: [{ expiresAt: { $gt: now } }, { expiresAt: null }] }],
  };
  if (city && city !== 'All') {
    filter.city = new RegExp(`^${city.trim()}$`, 'i');
  }
  if (locality && locality.trim()) {
    const locRegex = new RegExp(locality.trim(), 'i');
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ sector: locRegex }, { locality: locRegex }] },
    ];
  }
  if (college && college.trim()) {
    filter.college = new RegExp(college.trim(), 'i');
  }
  if (societyName && societyName.trim()) {
    const sKey = normalizeCompactKey(societyName);
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { societyKey: sKey },
          { societyName: new RegExp(societyName.trim(), 'i') },
        ],
      },
    ];
  }
  if (blockNumber && blockNumber.trim()) {
    const bKey = normalizeCompactKey(blockNumber);
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [
          { blockKey: bKey },
          { blockNumber: new RegExp(blockNumber.trim(), 'i') },
        ],
      },
    ];
  }
  if (propertyType && propertyType !== 'All') {
    filter.propertyType = propertyType;
  }
  if (sharingType && sharingType !== 'All') {
    filter.sharingType = sharingType;
  }
  if (occupancyType && occupancyType !== 'All') {
    filter.occupancyType = occupancyType;
  }
  if (furnishing && furnishing !== 'All') {
    filter.furnishing = furnishing;
  }
  if (preferredGender && preferredGender !== 'Any') {
    filter.preferredGender = { $in: [preferredGender, 'Any'] };
  }
  if (availableBefore) {
    filter.availableFrom = { $lte: new Date(availableBefore) };
  }
  if (verifiedOnly === 'true') {
    filter.isVerifiedProperty = true;
  }
  if (minRent || maxRent) {
    filter.monthlyRent = {};
    if (minRent) filter.monthlyRent.$gte = Number(minRent);
    if (maxRent) filter.monthlyRent.$lte = Number(maxRent);
  }
  if (amenities && amenities.trim()) {
    const list = amenities
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    if (list.length > 0) {
      filter.amenities = { $all: list };
    }
  }
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { title: regex },
      { locality: regex },
      { city: regex },
      { societyName: regex },
      { college: regex },
      { blockNumber: regex },
      { landmark: regex },
      { description: regex },
      { nearbyFacilities: regex },
    ];
  }

  const viewerLatNum = viewerLat ?? req.user?.latitude;
  const viewerLngNum = viewerLng ?? req.user?.longitude;
  const viewerForDistance = isValidCoordPair(viewerLatNum, viewerLngNum)
    ? { latitude: Number(viewerLatNum), longitude: Number(viewerLngNum) }
    : null;

  const useRadiusFilter = Boolean(radiusKm && viewerForDistance);
  if (useRadiusFilter) {
    const rad = Math.min(50, Math.max(1, Number(radiusKm)));
    filter['geoPoint.coordinates'] = { $exists: true };
    filter.geoPoint = {
      $nearSphere: {
        $geometry: {
          type: 'Point',
          coordinates: [viewerForDistance.longitude, viewerForDistance.latitude],
        },
        $maxDistance: rad * 1000,
      },
    };
  }

  let sortObj = { createdAt: -1 };
  if (sort === 'rent_asc') sortObj = { monthlyRent: 1 };
  else if (sort === 'rent_desc') sortObj = { monthlyRent: -1 };
  else if (sort === 'popular') sortObj = { viewsCount: -1 };

  const pageNum = Math.max(1, Number(page));
  const pageSize = Math.min(48, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * pageSize;

  let properties;
  let total;
  if (useRadiusFilter) {
    const allNear = await Property.find(filter).populate('owner').limit(100);
    total = allNear.length;
    properties = allNear.slice(skip, skip + pageSize);
  } else {
    [total, properties] = await Promise.all([
      Property.countDocuments(filter),
      Property.find(filter).populate('owner').sort(sortObj).skip(skip).limit(pageSize),
    ]);
  }

  const sanitized = properties
    .filter((p) => p.owner && p.owner.accountStatus === 'active')
    .map((p) => {
      const obj = p.toObject();
      const distanceInfo = buildRoommateDistance(viewerForDistance, {
        latitude: obj.coordinates?.lat,
        longitude: obj.coordinates?.lng,
      });
      return {
        ...obj,
        owner: sanitizePublicUser(p.owner),
        distanceInfo,
      };
    });

  if (sort === 'distance' && viewerForDistance) {
    sanitized.sort(
      (a, b) => (a.distanceInfo.distanceKm ?? 9999) - (b.distanceInfo.distanceKm ?? 9999)
    );
  }

  res.json({
    success: true,
    total,
    page: pageNum,
    pages: Math.ceil(total / pageSize) || 1,
    properties: sanitized,
  });
});

export const getPropertyById = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id)
    .populate('owner')
    .populate('transferCandidate', 'fullName avatar professionStatus college company city verificationStatus');
  if (!property || property.status === 'removed') {
    throw new AppError('Property listing not found.', 404);
  }

  if (['draft', 'pending_verification', 'rejected'].includes(property.status)) {
    const isOwner = req.user && property.owner?._id?.toString() === req.user._id.toString();
    const isAdmin = req.user?.role === 'admin';
    if (!isOwner && !isAdmin) {
      throw new AppError('Property listing not found.', 404);
    }
  }

  property.viewsCount += 1;
  await property.save();

  const ownerPublic = sanitizePublicUser(property.owner);
  let compatibility = null;
  let connectionStatus = 'none';

  if (req.user && property.owner) {
    compatibility = calculateCompatibility(req.user, property.owner);
    if (req.user._id.toString() !== property.owner._id.toString()) {
      const conn = await Connection.findOne({
        $or: [
          { requester: req.user._id, recipient: property.owner._id },
          { requester: property.owner._id, recipient: req.user._id },
        ],
      });
      if (conn) {
        connectionStatus =
          conn.status === 'pending'
            ? conn.requester.toString() === req.user._id.toString()
              ? 'pending_sent'
              : 'pending_received'
            : conn.status;
      }
    }
  }

  const distanceInfo = buildRoommateDistance(req.user, {
    latitude: property.coordinates?.lat,
    longitude: property.coordinates?.lng,
  });

  res.json({
    success: true,
    property: {
      ...property.toObject(),
      owner: ownerPublic,
      distanceInfo,
    },
    ownerCompatibility: compatibility,
    connectionStatus,
  });
});

export const createProperty = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    propertyType,
    sharingType,
    furnishing,
    monthlyRent,
    securityDeposit,
    maintenanceCharges,
    transferCommission = 0,
    totalRooms,
    availableRooms,
    occupancyType,
    preferredGender,
    availableFrom,
    country,
    state,
    city,
    sector,
    locality,
    societyName,
    block,
    blockNumber,
    floor,
    floorNumber,
    college,
    studentName,
    transferReason,
    allowWhatsapp,
    whatsappNumber,
    address,
    landmark,
    coordinates,
    nearbyFacilities,
    amenities,
    houseRules,
    images,
  } = req.body;

  const finalSector = (sector || locality || '').trim();
  const finalSociety = (societyName || '').trim();
  const finalBlock = (block || blockNumber || '').trim();
  const finalFloor = (floor || floorNumber || '').trim();

  if (
    !title ||
    !description ||
    !propertyType ||
    !monthlyRent ||
    !city ||
    !finalSector ||
    !finalSociety ||
    !finalBlock
  ) {
    throw new AppError(
      'Title, room details, property type, monthly rent, city, sector/locality, society name, and block are required.',
      400
    );
  }

  if (Number(availableRooms) > Number(totalRooms)) {
    throw new AppError('Available rooms cannot exceed total rooms.', 400);
  }
  const cleanCommission = Number(transferCommission || 0);
  if (!Number.isFinite(cleanCommission) || cleanCommission < 0 || cleanCommission > 1500) {
    throw new AppError('Tenant transfer commission must be between ₹0 and ₹1,500.', 400);
  }

  const normalizedLoc = resolveCanonicalLocation({
    country,
    state,
    city,
    sector: finalSector,
    locality: locality || finalSector,
    societyName: finalSociety,
    block: finalBlock,
    floor: finalFloor,
  });

  if (!normalizedLoc.societyName) {
    throw new AppError('Please enter a valid Society / Apartment name.', 400);
  }
  if (!normalizedLoc.block) {
    throw new AppError('Please enter a valid Block number.', 400);
  }

  const requestedStatus = ['draft', 'pending_verification', 'available'].includes(req.body.status)
    ? req.body.status
    : 'available';

  // Duplicate listing detection (only for non-draft submissions)
  let crossDuplicate = null;
  if (requestedStatus !== 'draft') {
    const ownDuplicate = await Property.findOne({
      owner: req.user._id,
      status: { $in: ['available', 'pending_verification', 'reserved'] },
      societyKey: normalizedLoc.societyKey,
      blockKey: normalizedLoc.blockKey,
      monthlyRent: Number(monthlyRent),
    });
    if (ownDuplicate) {
      throw new AppError(
        'Duplicate active listing detected in the same society, block, and monthly rent. Edit your existing listing instead.',
        409
      );
    }

    crossDuplicate = await Property.findOne({
      owner: { $ne: req.user._id },
      status: { $in: ['available', 'reserved'] },
      societyKey: normalizedLoc.societyKey,
      blockKey: normalizedLoc.blockKey,
      floorNumber: normalizedLoc.floor,
      monthlyRent: Number(monthlyRent),
    });
    if (crossDuplicate) {
      await evaluateSuspiciousAccount(req.user._id, 'potential_duplicate_listing');
    }
  }

  const societyRecord = await findOrCreateSocietyRecord({
    country: normalizedLoc.country,
    state: normalizedLoc.state,
    city: normalizedLoc.city,
    sector: normalizedLoc.sector,
    locality: normalizedLoc.locality,
    societyName: normalizedLoc.societyName,
    block: normalizedLoc.block,
    coordinates,
    submittedBy: req.user._id,
  });

  const finalLat = isValidCoordPair(coordinates?.lat, coordinates?.lng)
    ? Number(coordinates.lat)
    : isValidCoordPair(societyRecord?.latitude, societyRecord?.longitude)
    ? Number(societyRecord.latitude)
    : null;
  const finalLng = isValidCoordPair(coordinates?.lat, coordinates?.lng)
    ? Number(coordinates.lng)
    : isValidCoordPair(societyRecord?.latitude, societyRecord?.longitude)
    ? Number(societyRecord.longitude)
    : null;

  const property = await Property.create({
    owner: req.user._id,
    listingCategory: 'room_transfer',
    title: title.trim(),
    description: description.trim(),
    propertyType,
    sharingType: sharingType || 'Single Occupancy',
    furnishing: furnishing || 'Semi-Furnished',
    monthlyRent: Number(monthlyRent),
    securityDeposit: Number(securityDeposit ?? 0),
    maintenanceCharges: Number(maintenanceCharges ?? 0),
    transferCommission: cleanCommission,
    totalRooms: Number(totalRooms || 2),
    availableRooms: Number(availableRooms || 1),
    occupancyType: occupancyType || 'Private Room',
    preferredGender: preferredGender || 'Any',
    availableImmediately: Boolean(req.body.availableImmediately),
    availableFrom: req.body.availableImmediately
      ? new Date()
      : availableFrom
      ? new Date(availableFrom)
      : new Date(),
    moveOutDate: req.body.moveOutDate ? new Date(req.body.moveOutDate) : null,
    expiresAt: req.body.expiresAt
      ? new Date(Math.min(new Date(req.body.expiresAt).getTime(), Date.now() + 90 * 24 * 60 * 60 * 1000))
      : new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    transferStage: 'listing_created',
    ownerApprovalStatus: 'not_requested',
    transferTimeline: [
      {
        stage: 'listing_created',
        note:
          requestedStatus === 'draft'
            ? 'Room transfer saved as draft.'
            : 'Room transfer listing created (final transfer subject to property owner approval).',
        actor: req.user._id,
        createdAt: new Date(),
      },
    ],
    isPotentialDuplicate: Boolean(crossDuplicate),
    duplicateOf: crossDuplicate?._id || null,
    country: normalizedLoc.country,
    state: normalizedLoc.state,
    city: normalizedLoc.city,
    sector: normalizedLoc.sector,
    locality: normalizedLoc.locality,
    society: societyRecord?._id || null,
    societyName: normalizedLoc.societyName,
    societyKey: normalizedLoc.societyKey,
    sectorKey: normalizedLoc.sectorKey,
    blockNumber: normalizedLoc.block,
    blockKey: normalizedLoc.blockKey,
    floorNumber: normalizedLoc.floor,
    college: (college || '').trim(),
    studentName: (studentName || req.user.fullName || '').trim(),
    transferReason: (transferReason || '').trim(),
    allowWhatsapp: Boolean(allowWhatsapp ?? true),
    whatsappNumber: (whatsappNumber || '').trim(),
    address: (address || '').trim(),
    landmark: (landmark || '').trim(),
    coordinates: { lat: finalLat, lng: finalLng },
    ...(isValidCoordPair(finalLat, finalLng)
      ? { geoPoint: { type: 'Point', coordinates: [finalLng, finalLat] } }
      : {}),
    nearbyFacilities: Array.isArray(nearbyFacilities) ? nearbyFacilities : [],
    amenities: Array.isArray(amenities) ? amenities : [],
    houseRules: Array.isArray(houseRules) ? houseRules : [],
    images: Array.isArray(images) ? images : [],
    status: requestedStatus,
  });

  const populated = await Property.findById(property._id).populate('owner');

  if (requestedStatus === 'available') {
    dispatchSavedSearchAlerts({
      targetType: 'room_transfer',
      item: populated,
      actorId: req.user._id,
      io: req.app.get('io'),
    }).catch(() => {});
  }

  res.status(201).json({
    success: true,
    property: {
      ...populated.toObject(),
      owner: sanitizePublicUser(populated.owner),
    },
  });
});

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property || property.status === 'removed') {
    throw new AppError('Property not found.', 404);
  }

  if (
    property.owner.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new AppError('You are not authorized to edit this listing.', 403);
  }

  const allowedFields = [
    'title',
    'description',
    'propertyType',
    'sharingType',
    'furnishing',
    'monthlyRent',
    'securityDeposit',
    'maintenanceCharges',
    'transferCommission',
    'totalRooms',
    'availableRooms',
    'occupancyType',
    'preferredGender',
    'availableFrom',
    'availableImmediately',
    'moveOutDate',
    'expiresAt',
    'country',
    'state',
    'city',
    'sector',
    'locality',
    'societyName',
    'blockNumber',
    'floorNumber',
    'college',
    'studentName',
    'transferReason',
    'allowWhatsapp',
    'whatsappNumber',
    'address',
    'landmark',
    'coordinates',
    'nearbyFacilities',
    'amenities',
    'houseRules',
    'images',
    'status',
  ];

  const prevStatus = property.status;
  if (req.body.status !== undefined) {
    const allowedOwnerStatuses = ['draft', 'pending_verification', 'available', 'reserved', 'occupied'];
    if (req.user.role !== 'admin' && !allowedOwnerStatuses.includes(req.body.status)) {
      throw new AppError(
        'Status can only be set to draft, pending_verification, available, reserved, or occupied directly. Use the transfer workflow to complete a transfer.',
        400
      );
    }
  }

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      property[field] = req.body[field];
    }
  }
  if (req.body.transferCommission !== undefined) {
    const nextComm = Number(req.body.transferCommission || 0);
    if (!Number.isFinite(nextComm) || nextComm < 0 || nextComm > 1500) {
      throw new AppError('Tenant transfer commission must be between ₹0 and ₹1,500.', 400);
    }
    property.transferCommission = nextComm;
  }
  if (req.body.block !== undefined) property.blockNumber = req.body.block;
  if (req.body.floor !== undefined) property.floorNumber = req.body.floor;

  const normalizedLoc = resolveCanonicalLocation({
    country: property.country,
    state: property.state,
    city: property.city,
    sector: property.sector || property.locality,
    locality: property.locality || property.sector,
    societyName: property.societyName,
    block: property.blockNumber,
    floor: property.floorNumber,
  });
  Object.assign(property, {
    country: normalizedLoc.country,
    state: normalizedLoc.state,
    city: normalizedLoc.city,
    sector: normalizedLoc.sector,
    locality: normalizedLoc.locality,
    societyName: normalizedLoc.societyName,
    societyKey: normalizedLoc.societyKey,
    sectorKey: normalizedLoc.sectorKey,
    blockNumber: normalizedLoc.block,
    blockKey: normalizedLoc.blockKey,
    floorNumber: normalizedLoc.floor,
  });

  if (!property.societyName) {
    throw new AppError('Society / Apartment name is required and cannot be empty.', 400);
  }
  if (!property.blockNumber) {
    throw new AppError('Block number is required and cannot be empty.', 400);
  }

  const societyRecord = await findOrCreateSocietyRecord({
    country: property.country,
    state: property.state,
    city: property.city,
    sector: property.sector,
    locality: property.locality,
    societyName: property.societyName,
    block: property.blockNumber,
    coordinates: property.coordinates,
    submittedBy: req.user._id,
  });
  if (societyRecord) {
    property.society = societyRecord._id;
    if (
      !isValidCoordPair(property.coordinates?.lat, property.coordinates?.lng) &&
      isValidCoordPair(societyRecord.latitude, societyRecord.longitude)
    ) {
      property.coordinates = { lat: societyRecord.latitude, lng: societyRecord.longitude };
    }
  }
  if (isValidCoordPair(property.coordinates?.lat, property.coordinates?.lng)) {
    property.geoPoint = {
      type: 'Point',
      coordinates: [Number(property.coordinates.lng), Number(property.coordinates.lat)],
    };
  }

  if (property.availableRooms > property.totalRooms) {
    throw new AppError('Available rooms cannot exceed total rooms.', 400);
  }

  await property.save();
  const populated = await Property.findById(property._id).populate('owner');

  if (prevStatus !== 'available' && property.status === 'available') {
    dispatchSavedSearchAlerts({
      targetType: 'room_transfer',
      item: populated,
      actorId: req.user._id,
      io: req.app.get('io'),
    }).catch(() => {});
  }

  res.json({
    success: true,
    property: {
      ...populated.toObject(),
      owner: sanitizePublicUser(populated.owner),
    },
  });
});

export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) {
    throw new AppError('Property not found.', 404);
  }

  if (
    property.owner.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new AppError('You are not authorized to delete this listing.', 403);
  }

  property.status = 'removed';
  await property.save();

  res.json({
    success: true,
    message: 'Listing deleted successfully.',
  });
});

export const getMyProperties = asyncHandler(async (req, res) => {
  await runListingLifecycleSweep(req.app.get('io')).catch(() => {});

  const properties = await Property.find({
    owner: req.user._id,
    status: { $ne: 'removed' },
  })
    .populate('transferCandidate', 'fullName avatar professionStatus college company city verificationStatus')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    properties,
  });
});

export const renewProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property || property.status === 'removed') {
    throw new AppError('Listing not found.', 404);
  }
  if (
    property.owner.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new AppError('Not authorized to renew this listing.', 403);
  }
  if (['transferred', 'occupied'].includes(property.status)) {
    throw new AppError('Completed room transfer listings cannot be renewed.', 400);
  }

  const days = Math.min(60, Math.max(7, Number(req.body.days) || 30));
  property.expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  property.expiryReminderSentAt = null;
  if (property.status === 'expired') {
    property.status = 'available';
  }
  await property.save();

  res.json({
    success: true,
    message: `Listing renewed for ${days} days.`,
    property,
  });
});

export const enquirePropertyTransfer = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id).populate('owner', 'fullName');
  if (!property || !['available'].includes(property.status)) {
    throw new AppError('Room transfer listing is no longer available.', 404);
  }
  if (property.owner._id.toString() === req.user._id.toString()) {
    throw new AppError('You cannot enquire on your own listing.', 400);
  }

  const participantKey = buildParticipantKey(req.user._id, property.owner._id);
  const conversation = await Conversation.findOneAndUpdate(
    { participantKey },
    {
      $setOnInsert: {
        participants: [req.user._id, property.owner._id],
        participantKey,
      },
      $set: { relatedProperty: property._id },
    },
    { upsert: true, new: true }
  );

  if (property.transferStage === 'listing_created') {
    property.transferStage = 'enquiry_received';
  }
  if (!property.transferCandidate) {
    property.transferCandidate = req.user._id;
  }
  property.transferTimeline.push({
    stage: 'enquiry_received',
    note: req.body.note?.trim().slice(0, 250) || `Enquiry sent by ${req.user.fullName}`,
    actor: req.user._id,
    createdAt: new Date(),
  });
  await property.save();

  const notif = await Notification.create({
    user: property.owner._id,
    type: 'transfer_workflow',
    title: 'New Room Transfer Enquiry',
    message: `${req.user.fullName} enquired about "${property.title}"`,
    link: `/flats/${property._id}`,
    metadata: { propertyId: property._id, candidateId: req.user._id },
  });

  const io = req.app.get('io');
  if (io) {
    io.to(`user:${property.owner._id.toString()}`).emit('notification:new', notif);
  }

  res.json({
    success: true,
    message: 'Enquiry recorded! Final transfer depends on property owner approval and agreement.',
    conversationId: conversation._id,
    property,
  });
});

const TRANSFER_STAGE_ORDER = [
  'listing_created',
  'enquiry_received',
  'visit_scheduled',
  'owner_approval_pending',
  'owner_approval_confirmed',
  'handover_completed',
  'listing_transferred',
];

export const updateTransferWorkflow = asyncHandler(async (req, res) => {
  const {
    stage,
    note = '',
    visitScheduledAt,
    candidateId,
    ownerApprovalDecision,
    markReserved = false,
  } = req.body;

  if (ownerApprovalDecision !== 'rejected' && !TRANSFER_STAGE_ORDER.includes(stage)) {
    throw new AppError('Invalid room transfer stage.', 400);
  }

  const property = await Property.findById(req.params.id);
  if (!property || property.status === 'removed') {
    throw new AppError('Listing not found.', 404);
  }

  const isOwner = property.owner.toString() === req.user._id.toString();
  const isCandidate =
    property.transferCandidate && property.transferCandidate.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isCandidate && !isAdmin) {
    throw new AppError('Only the outgoing resident, selected incoming candidate, or admin can update this workflow.', 403);
  }

  if (ownerApprovalDecision === 'rejected') {
    if (!isOwner && !isAdmin) {
      throw new AppError('Only the outgoing listing owner or admin can record owner approval decision.', 403);
    }
    property.ownerApprovalStatus = 'rejected';
    property.ownerApprovalConfirmedAt = null;
    property.ownerApprovalNote =
      note.trim().slice(0, 300) || 'Property owner declined this transfer request.';
    property.transferStage = 'owner_approval_pending';
    if (property.status === 'reserved') {
      property.status = 'available';
    }
    property.transferTimeline.push({
      stage: 'owner_approval_pending',
      note: property.ownerApprovalNote,
      actor: req.user._id,
      createdAt: new Date(),
    });
    await property.save();

    const populatedRejected = await Property.findById(property._id)
      .populate('owner')
      .populate('transferCandidate', 'fullName avatar professionStatus college company city verificationStatus');

    if (
      populatedRejected.transferCandidate &&
      populatedRejected.transferCandidate._id.toString() !== req.user._id.toString()
    ) {
      const notif = await Notification.create({
        user: populatedRejected.transferCandidate._id,
        type: 'transfer_workflow',
        title: 'Owner Approval Declined',
        message: `Property owner declined transfer for "${populatedRejected.title}".`,
        link: `/flats/${populatedRejected._id}`,
        metadata: { propertyId: populatedRejected._id, ownerApprovalStatus: 'rejected' },
      });
      const io = req.app.get('io');
      if (io) io.to(`user:${populatedRejected.transferCandidate._id.toString()}`).emit('notification:new', notif);
    }

    return res.json({
      success: true,
      message: 'Owner approval rejection recorded and listing remains available.',
      property: {
        ...populatedRejected.toObject(),
        owner: sanitizePublicUser(populatedRejected.owner),
      },
    });
  }

  // Only listing owner (or admin) can confirm owner approval or mark final transfer
  if (
    ['owner_approval_confirmed', 'handover_completed', 'listing_transferred'].includes(stage) &&
    !isOwner &&
    !isAdmin
  ) {
    throw new AppError('Only the outgoing listing owner or admin can confirm approval/handover.', 403);
  }

  // Strict safeguard: never complete handover or mark transferred without explicit owner approval confirmation
  if (
    ['handover_completed', 'listing_transferred'].includes(stage) &&
    !property.ownerApprovalConfirmedAt &&
    stage !== 'owner_approval_confirmed'
  ) {
    throw new AppError(
      'Cannot complete handover or mark listing transferred until Property Owner Approval is confirmed.',
      400
    );
  }

  if (stage === 'listing_transferred' && property.transferStage !== 'handover_completed' && !property.handoverCompletedAt) {
    throw new AppError(
      'Please complete the Handover step after Owner Approval before marking the listing as transferred.',
      400
    );
  }

  if (candidateId && (isOwner || isAdmin)) {
    property.transferCandidate = candidateId;
  }

  if (stage === 'visit_scheduled') {
    property.visitScheduledAt = visitScheduledAt ? new Date(visitScheduledAt) : new Date(Date.now() + 86400000);
    property.visitNote = note.trim().slice(0, 300);
  } else if (stage === 'owner_approval_pending') {
    property.ownerApprovalStatus = 'pending';
    if (markReserved && (isOwner || isAdmin)) property.status = 'reserved';
  } else if (stage === 'owner_approval_confirmed') {
    property.ownerApprovalStatus = 'approved';
    property.ownerApprovalConfirmedAt = new Date();
    property.ownerApprovalNote = note.trim().slice(0, 300) || 'Property owner approval confirmed.';
    if (markReserved && (isOwner || isAdmin)) property.status = 'reserved';
  } else if (stage === 'handover_completed') {
    property.handoverCompletedAt = new Date();
  } else if (stage === 'listing_transferred') {
    property.transferredAt = new Date();
    property.status = 'transferred';
  }

  property.transferStage = stage;
  property.transferTimeline.push({
    stage,
    note: note.trim().slice(0, 300) || `Workflow updated to ${stage.replace(/_/g, ' ')}`,
    actor: req.user._id,
    createdAt: new Date(),
  });
  await property.save();

  const populated = await Property.findById(property._id)
    .populate('owner')
    .populate('transferCandidate', 'fullName avatar professionStatus college company city verificationStatus');

  if (populated.transferCandidate && populated.transferCandidate._id.toString() !== req.user._id.toString()) {
    const notif = await Notification.create({
      user: populated.transferCandidate._id,
      type: 'transfer_workflow',
      title: 'Room Transfer Status Updated',
      message: `"${populated.title}" moved to stage: ${stage.replace(/_/g, ' ')}`,
      link: `/flats/${populated._id}`,
      metadata: { propertyId: populated._id, stage },
    });
    const io = req.app.get('io');
    if (io) io.to(`user:${populated.transferCandidate._id.toString()}`).emit('notification:new', notif);
  }

  res.json({
    success: true,
    message: `Transfer workflow updated to ${stage.replace(/_/g, ' ')}.`,
    property: {
      ...populated.toObject(),
      owner: sanitizePublicUser(populated.owner),
    },
  });
});
