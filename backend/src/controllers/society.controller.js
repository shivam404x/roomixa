import { Society } from '../models/Society.js';
import { User } from '../models/User.js';
import { Property } from '../models/Property.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sanitizePublicUser } from '../utils/sanitize.js';
import { calculateCompatibility } from '../utils/compatibility.js';
import { buildRoommateDistance, haversineDistanceKm, isValidCoordPair } from '../utils/distance.js';
import { buildCityMatchCondition, normalizeCompactKey, resolveCanonicalLocation } from '../utils/locations.js';

async function attachSocietyCounts(societies, viewerId = null) {
  if (!societies.length) return [];
  const keys = societies.map((s) => s.societyKey);

  const userMatch = {
    societyKey: { $in: keys },
    accountStatus: 'active',
    onboardingCompleted: true,
    ...(viewerId ? { _id: { $ne: viewerId } } : {}),
  };

  const propMatch = {
    societyKey: { $in: keys },
    status: 'available',
    listingCategory: 'room_transfer',
  };

  const [userCounts, roommateSeekingCounts, roomSeekingCounts, propCounts] = await Promise.all([
    User.aggregate([
      { $match: userMatch },
      { $group: { _id: '$societyKey', count: { $sum: 1 } } },
    ]),
    User.aggregate([
      {
        $match: {
          ...userMatch,
          userIntent: 'need_roommate',
        },
      },
      { $group: { _id: '$societyKey', count: { $sum: 1 } } },
    ]),
    User.aggregate([
      {
        $match: {
          ...userMatch,
          userIntent: 'need_room',
        },
      },
      { $group: { _id: '$societyKey', count: { $sum: 1 } } },
    ]),
    Property.aggregate([
      { $match: propMatch },
      { $group: { _id: '$societyKey', count: { $sum: 1 } } },
    ]),
  ]);

  const userMap = new Map(userCounts.map((c) => [c._id, c.count]));
  const seekingRoommateMap = new Map(roommateSeekingCounts.map((c) => [c._id, c.count]));
  const seekingRoomMap = new Map(roomSeekingCounts.map((c) => [c._id, c.count]));
  const propMap = new Map(propCounts.map((c) => [c._id, c.count]));

  return societies.map((s) => {
    const obj = typeof s.toObject === 'function' ? s.toObject() : { ...s };
    const needRoommate = seekingRoommateMap.get(obj.societyKey) || 0;
    const needRoom = seekingRoomMap.get(obj.societyKey) || 0;
    return {
      _id: obj._id,
      societyName: obj.societyName,
      societyKey: obj.societyKey,
      city: obj.city,
      sector: obj.sector,
      locality: obj.locality,
      state: obj.state,
      country: obj.country,
      blocks: obj.blocks || [],
      verificationStatus: obj.verificationStatus,
      hasCoordinates: isValidCoordPair(obj.latitude, obj.longitude),
      latitude: obj.latitude,
      longitude: obj.longitude,
      availableRoommatesCount: userMap.get(obj.societyKey) || 0,
      lookingForRoommateCount: needRoommate,
      lookingForRoomCount: needRoom,
      totalNeedsCount: needRoommate + needRoom,
      availableTransfersCount: propMap.get(obj.societyKey) || 0,
    };
  });
}

export const listSocieties = asyncHandler(async (req, res) => {
  const { city, sector, q, verifiedOnly } = req.query;
  const andConditions = [];
  const cityCondition = buildCityMatchCondition(city);
  if (cityCondition) {
    andConditions.push(cityCondition);
  }
  if (sector && sector.trim()) {
    andConditions.push({ sector: new RegExp(sector.trim(), 'i') });
  }
  if (verifiedOnly === 'true') {
    andConditions.push({ verificationStatus: 'verified' });
  }
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    andConditions.push({
      $or: [{ societyName: regex }, { sector: regex }, { locality: regex }, { city: regex }],
    });
  }

  const filter = andConditions.length ? { $and: andConditions } : {};
  const docs = await Society.find(filter).sort({ verificationStatus: -1, societyName: 1 }).limit(300);
  const societies = await attachSocietyCounts(docs, req.user?._id);

  res.json({
    success: true,
    societies,
  });
});

export const getNearbySocieties = asyncHandler(async (req, res) => {
  const rawLat = req.query.lat ?? req.user?.latitude;
  const rawLng = req.query.lng ?? req.user?.longitude;
  const radiusKm = Math.min(50, Math.max(1, Number(req.query.radiusKm) || 5));

  if (!isValidCoordPair(rawLat, rawLng)) {
    return res.json({
      success: true,
      hasCoordinates: false,
      radiusKm,
      societies: [],
      message: 'Enable browser GPS location to discover nearby societies.',
    });
  }

  const lat = Number(rawLat);
  const lng = Number(rawLng);

  // MongoDB $nearSphere geospatial query on 2dsphere index
  const nearbyDocs = await Society.find({
    'location.coordinates': { $exists: true },
    location: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusKm * 1000,
      },
    },
  }).limit(40);

  const enriched = await attachSocietyCounts(nearbyDocs, req.user?._id);
  const withDistance = enriched
    .filter((s) => isValidCoordPair(s.latitude, s.longitude))
    .map((s) => {
      const km = haversineDistanceKm(lat, lng, s.latitude, s.longitude);
      return {
        ...s,
        distanceKm: km,
        distanceLabel: `${km.toFixed(1)} km away`,
      };
    });

  res.json({
    success: true,
    hasCoordinates: true,
    radiusKm,
    societies: withDistance,
  });
});

export const submitSociety = asyncHandler(async (req, res) => {
  const { societyName, city, sector, locality, state, country, blocks, latitude, longitude } =
    req.body;

  if (!societyName?.trim() || !city?.trim() || !(sector || locality)?.trim()) {
    throw new AppError('Society name, city, and sector/locality are required.', 400);
  }

  const loc = resolveCanonicalLocation({
    country: country || 'India',
    state,
    city,
    sector: sector || locality,
    locality: locality || sector,
    societyName,
  });

  if (!loc.societyName || !loc.societyKey) {
    throw new AppError('Please provide a valid society name.', 400);
  }

  const existing = await Society.findOne({ societyKey: loc.societyKey });
  if (existing) {
    return res.json({
      success: true,
      alreadyExists: true,
      message: `${existing.societyName} already exists in our database.`,
      society: existing,
    });
  }

  const hasValidCoords = isValidCoordPair(latitude, longitude);
  const cleanBlocks = Array.isArray(blocks)
    ? blocks.map((b) => String(b).trim()).filter(Boolean)
    : typeof blocks === 'string'
    ? blocks
        .split(',')
        .map((b) => b.trim())
        .filter(Boolean)
    : [];

  const society = await Society.create({
    societyName: loc.societyName,
    societyKey: loc.societyKey,
    country: loc.country,
    state: loc.state,
    city: loc.city,
    sector: loc.sector,
    locality: loc.locality,
    blocks: cleanBlocks,
    ...(hasValidCoords
      ? {
          latitude: Number(latitude),
          longitude: Number(longitude),
          location: {
            type: 'Point',
            coordinates: [Number(longitude), Number(latitude)],
          },
        }
      : {}),
    // Never fake verified badges on user-submitted societies
    verificationStatus: 'pending',
    submittedBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: 'Society submitted! It is marked pending until verified by moderation.',
    society,
  });
});

export async function findOrCreateSocietyRecord({
  country,
  state,
  city,
  sector,
  locality,
  societyName,
  block,
  coordinates,
  submittedBy,
}) {
  const loc = resolveCanonicalLocation({
    country,
    state,
    city,
    sector,
    locality,
    societyName,
    block,
  });

  if (!loc.societyKey) return null;

  let society = await Society.findOne({ societyKey: loc.societyKey });
  if (!society) {
    const hasCoords = isValidCoordPair(coordinates?.lat, coordinates?.lng);
    society = await Society.create({
      societyName: loc.societyName,
      societyKey: loc.societyKey,
      country: loc.country,
      state: loc.state,
      city: loc.city,
      sector: loc.sector,
      locality: loc.locality,
      blocks: loc.block ? [loc.block] : [],
      ...(hasCoords
        ? {
            latitude: Number(coordinates.lat),
            longitude: Number(coordinates.lng),
            location: {
              type: 'Point',
              coordinates: [Number(coordinates.lng), Number(coordinates.lat)],
            },
          }
        : {}),
      verificationStatus: 'pending',
      submittedBy: submittedBy || null,
    });
  } else if (loc.block && !society.blocks.includes(loc.block)) {
    society.blocks.push(loc.block);
    await society.save();
  }

  return society;
}

export const getSocietyIntelligence = asyncHandler(async (req, res) => {
  const { idOrKey } = req.params;
  const { block = '', profession = '' } = req.query;

  let society = null;
  if (/^[0-9a-fA-F]{24}$/.test(idOrKey)) {
    society = await Society.findById(idOrKey);
  }
  if (!society) {
    const key = normalizeCompactKey(decodeURIComponent(idOrKey));
    society = await Society.findOne({ societyKey: key });
  }

  if (!society) {
    throw new AppError('Society not found.', 404);
  }

  const now = new Date();
  const [allRoommates, allTransfers] = await Promise.all([
    User.find({
      societyKey: society.societyKey,
      accountStatus: 'active',
      onboardingCompleted: true,
      ...(req.user?._id ? { _id: { $ne: req.user._id } } : {}),
    })
      .select('+latitude +longitude')
      .limit(100),
    Property.find({
      societyKey: society.societyKey,
      status: 'available',
      listingCategory: 'room_transfer',
      $and: [{ $or: [{ expiresAt: { $gt: now } }, { expiresAt: null }] }],
    })
      .populate('owner')
      .sort({ createdAt: -1 })
      .limit(100),
  ]);

  const activeTransfers = allTransfers.filter((p) => p.owner && p.owner.accountStatus === 'active');

  // Collect all real blocks observed across Society record, roommates, and active transfers
  const blockSet = new Set(society.blocks || []);
  allRoommates.forEach((u) => {
    if (u.block) blockSet.add(u.block);
  });
  activeTransfers.forEach((p) => {
    if (p.blockNumber) blockSet.add(p.blockNumber);
  });

  // Compute average listed rent ONLY when >= 2 active listings exist
  const rents = activeTransfers.map((p) => Number(p.monthlyRent)).filter((r) => Number.isFinite(r) && r > 0);
  const hasEnoughRentData = rents.length >= 2;
  const averageListedRent = hasEnoughRentData
    ? Math.round(rents.reduce((sum, r) => sum + r, 0) / rents.length)
    : null;

  const blockFilterKey = block ? normalizeCompactKey(block) : '';
  const filteredRoommates = allRoommates
    .filter((u) => {
      if (blockFilterKey && u.blockKey !== blockFilterKey) return false;
      if (profession && profession !== 'All' && u.professionStatus !== profession) return false;
      return true;
    })
    .map((u) => ({
      ...sanitizePublicUser(u),
      compatibility: req.user ? calculateCompatibility(req.user, u) : null,
      distanceInfo: buildRoommateDistance(req.user, u),
    }));

  const filteredTransfers = activeTransfers
    .filter((p) => (!blockFilterKey ? true : p.blockKey === blockFilterKey))
    .map((p) => {
      const obj = p.toObject();
      return {
        ...obj,
        owner: sanitizePublicUser(p.owner),
        distanceInfo: buildRoommateDistance(req.user, {
          latitude: obj.coordinates?.lat,
          longitude: obj.coordinates?.lng,
        }),
      };
    });

  res.json({
    success: true,
    society: {
      _id: society._id,
      societyName: society.societyName,
      societyKey: society.societyKey,
      city: society.city,
      sector: society.sector,
      locality: society.locality,
      state: society.state,
      country: society.country,
      verificationStatus: society.verificationStatus,
      hasCoordinates: isValidCoordPair(society.latitude, society.longitude),
      blocks: Array.from(blockSet).sort(),
    },
    analytics: {
      totalRoommates: allRoommates.length,
      totalActiveTransfers: activeTransfers.length,
      averageListedRent,
      rentSampleCount: rents.length,
      hasEnoughRentData,
    },
    roommates: filteredRoommates,
    transfers: filteredTransfers,
  });
});
