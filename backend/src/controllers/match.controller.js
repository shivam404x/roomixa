import { User } from '../models/User.js';
import { Property } from '../models/Property.js';
import { Society } from '../models/Society.js';
import { Connection } from '../models/Connection.js';
import { Conversation } from '../models/Conversation.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { sanitizePublicUser } from '../utils/sanitize.js';
import { calculateCompatibility } from '../utils/compatibility.js';
import { buildRoommateDistance, haversineDistanceKm, isValidCoordPair } from '../utils/distance.js';
import {
  CANONICAL_SOCIETIES,
  LOCATION_CATALOG,
  buildCityMatchCondition,
  getNearbySectors,
  normalizeCompactKey,
  normalizeKey,
} from '../utils/locations.js';

function computeLocationPriority(candidate, ref) {
  const cSocKey = candidate.societyKey || normalizeCompactKey(candidate.societyName);
  const cBlockKey = candidate.blockKey || normalizeCompactKey(candidate.block);
  const cSecKey = candidate.sectorKey || normalizeKey(candidate.sector || candidate.locality);
  const cCityKey = normalizeKey(candidate.city);
  const cPrefLocs = new Set((candidate.preferredLocalities || []).map(normalizeKey));

  // 1. Same society and same block
  if (ref.societyKey && cSocKey && cSocKey === ref.societyKey) {
    if (ref.blockKey && cBlockKey && cBlockKey === ref.blockKey) {
      return { priorityTier: 1, matchLabel: 'Same Society • Same Block' };
    }
    // 2. Same society and different block
    return { priorityTier: 2, matchLabel: 'Same Society • Different Block' };
  }

  // 3. Nearby societies (discovered via real geospatial coordinates within radiusKm)
  if (cSocKey && ref.nearbySocietyKeys?.has(cSocKey)) {
    return { priorityTier: 3, matchLabel: 'Nearby Society' };
  }

  // 4. Same sector
  if (ref.sectorKey && cSecKey && cSecKey === ref.sectorKey) {
    return { priorityTier: 4, matchLabel: 'Same Sector' };
  }

  // 5. Nearby localities
  const inNearbyLocality =
    (cSecKey && ref.nearbySectorKeys.has(cSecKey)) ||
    (ref.sectorKey && cPrefLocs.has(ref.sectorKey)) ||
    Array.from(cPrefLocs).some((loc) => ref.nearbySectorKeys.has(loc));

  if (inNearbyLocality) {
    return { priorityTier: 5, matchLabel: 'Nearby Locality' };
  }

  if (ref.cityKey && cCityKey === ref.cityKey) {
    return { priorityTier: 5, matchLabel: 'Same City' };
  }

  return { priorityTier: 6, matchLabel: null };
}

async function getNearbySocietyKeySet(lat, lng, radiusKm = 10) {
  if (!isValidCoordPair(lat, lng)) return new Set();
  const docs = await Society.find({
    'location.coordinates': { $exists: true },
    location: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: radiusKm * 1000,
      },
    },
  })
    .select('societyKey')
    .limit(50);
  return new Set(docs.map((d) => d.societyKey));
}

export const getLocationCatalog = asyncHandler(async (req, res) => {
  const { city, sector } = req.query;

  const dbSocieties = await Society.find({}).sort({ verificationStatus: -1, societyName: 1 }).limit(300);
  const societyMap = new Map();

  for (const s of dbSocieties) {
    societyMap.set(s.societyKey, {
      _id: s._id,
      societyName: s.societyName,
      societyKey: s.societyKey,
      city: s.city,
      state: s.state,
      sector: s.sector,
      blocks: s.blocks || [],
      verificationStatus: s.verificationStatus,
      hasCoordinates: isValidCoordPair(s.latitude, s.longitude),
    });
  }

  if (societyMap.size === 0) {
    for (const s of CANONICAL_SOCIETIES) {
      const key = normalizeCompactKey(s.societyName);
      societyMap.set(key, {
        societyName: s.societyName,
        societyKey: key,
        city: s.city,
        state: s.state,
        sector: s.sector,
        blocks: s.blocks || [],
        verificationStatus: 'verified',
        hasCoordinates: isValidCoordPair(s.latitude, s.longitude),
      });
    }
  }

  let societies = Array.from(societyMap.values());
  if (city && city !== 'All') {
    const cityK = normalizeKey(city);
    societies = societies.filter((s) => {
      if (!s.city) return true;
      const sc = normalizeKey(s.city);
      const ss = normalizeKey(s.state || '');
      if (cityK === 'gurugram' || cityK === 'gurgaon') {
        return sc === 'gurugram' || sc === 'gurgaon' || (sc === 'delhi ncr' && ss === 'haryana');
      }
      if (cityK === 'delhi' || cityK === 'new delhi' || cityK === 'delhi ncr') {
        return sc === 'delhi' || sc === 'new delhi' || sc === 'delhi ncr';
      }
      return sc === cityK;
    });
  }
  if (sector && sector.trim()) {
    const secK = normalizeKey(sector);
    societies = societies.filter((s) => !s.sector || normalizeKey(s.sector).includes(secK));
  }

  res.json({
    success: true,
    catalog: LOCATION_CATALOG,
    societies: societies.sort((a, b) => a.societyName.localeCompare(b.societyName)),
  });
});

export const discoverFlatmates = asyncHandler(async (req, res) => {
  const {
    q,
    country,
    state,
    city,
    sector,
    locality,
    societyName,
    block,
    societyScope = 'all',
    college,
    company,
    userIntent,
    budgetMin,
    budgetMax,
    gender,
    profession,
    roomSharingPreference,
    foodPreference,
    smoking,
    drinking,
    sleepSchedule,
    cleanliness,
    verifiedOnly,
    viewerLat,
    viewerLng,
    radiusKm = 10,
    sort = 'society_priority',
    page = 1,
    limit = 24,
  } = req.query;

  const filter = {
    accountStatus: 'active',
    onboardingCompleted: true,
  };

  if (req.user) {
    const blockedIds = (req.user.blockedUsers || []).map((id) => id.toString());
    filter._id = { $nin: [req.user._id, ...blockedIds] };
    filter.blockedUsers = { $ne: req.user._id };
  }

  if (country && country !== 'All') {
    filter.country = new RegExp(`^${country.trim()}$`, 'i');
  }
  if (state && state !== 'All') {
    filter.state = new RegExp(`^${state.trim()}$`, 'i');
  }
  if (city && city !== 'All') {
    const cityCond = buildCityMatchCondition(city);
    if (cityCond) {
      filter.$and = [...(filter.$and || []), cityCond];
    }
  }
  if (college && college.trim()) {
    const cRegex = new RegExp(college.trim(), 'i');
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ college: cRegex }, { organization: cRegex }] },
    ];
  }
  if (company && company.trim()) {
    const compRegex = new RegExp(company.trim(), 'i');
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ company: compRegex }, { organization: compRegex }] },
    ];
  }
  if (userIntent && ['need_roommate', 'need_room', 'leaving_room'].includes(userIntent)) {
    filter.userIntent = userIntent;
  }
  if (gender && gender !== 'Any') {
    filter.gender = gender;
  }
  if (profession && profession !== 'Any') {
    if (profession === 'Freelancer') {
      filter.professionStatus = { $in: ['Freelancer', 'Freelancer / Remote'] };
    } else {
      filter.professionStatus = profession;
    }
  }
  if (roomSharingPreference && roomSharingPreference !== 'Any') {
    filter.roomSharingPreference = { $in: [roomSharingPreference, 'Any'] };
  }
  if (foodPreference && foodPreference !== 'Any') {
    filter.foodPreference = foodPreference;
  }
  if (smoking && smoking !== 'Any') {
    filter.smoking = smoking;
  }
  if (drinking && drinking !== 'Any') {
    filter.drinking = drinking;
  }
  if (sleepSchedule && sleepSchedule !== 'Any') {
    filter.sleepSchedule = sleepSchedule;
  }
  if (cleanliness && cleanliness !== 'Any') {
    filter.cleanliness = cleanliness;
  }
  if (verifiedOnly === 'true') {
    filter.verificationStatus = 'verified';
  }
  if (budgetMin) {
    filter.budgetMax = { ...(filter.budgetMax || {}), $gte: Number(budgetMin) };
  }
  if (budgetMax) {
    filter.budgetMin = { ...(filter.budgetMin || {}), $lte: Number(budgetMax) };
  }
  if (q && q.trim()) {
    const regex = new RegExp(q.trim(), 'i');
    filter.$or = [
      { fullName: regex },
      { organization: regex },
      { college: regex },
      { company: regex },
      { jobDesignation: regex },
      { freelanceField: regex },
      { city: regex },
      { sector: regex },
      { societyName: regex },
      { block: regex },
      { bio: regex },
      { preferredLocalities: regex },
      { hobbies: regex },
    ];
  }

  const explicitSector = (sector || locality || '').trim();
  const explicitSociety = (societyName || '').trim();
  const explicitBlock = (block || '').trim();

  if (societyScope === 'all') {
    if (explicitSector) {
      const secRegex = new RegExp(explicitSector, 'i');
      filter.$and = [
        ...(filter.$and || []),
        { $or: [{ sector: secRegex }, { locality: secRegex }, { preferredLocalities: secRegex }] },
      ];
    }
    if (explicitSociety) {
      const socKey = normalizeCompactKey(explicitSociety);
      filter.$and = [
        ...(filter.$and || []),
        { $or: [{ societyKey: socKey }, { societyName: new RegExp(explicitSociety, 'i') }] },
      ];
    }
    if (explicitBlock) {
      const blkKey = normalizeCompactKey(explicitBlock);
      filter.$and = [
        ...(filter.$and || []),
        { $or: [{ blockKey: blkKey }, { block: new RegExp(explicitBlock, 'i') }] },
      ];
    }
  }

  const viewerForDistance = isValidCoordPair(viewerLat, viewerLng)
    ? { latitude: Number(viewerLat), longitude: Number(viewerLng) }
    : req.user;

  const [candidates, nearbySocietyKeys] = await Promise.all([
    User.find(filter).select('+latitude +longitude').limit(200),
    getNearbySocietyKeySet(
      viewerForDistance?.latitude,
      viewerForDistance?.longitude,
      Math.min(50, Math.max(1, Number(radiusKm) || 10))
    ),
  ]);

  let connMap = new Map();
  const savedSet = new Set(
    req.user ? (req.user.savedProfiles || []).map((s) => s.toString()) : []
  );

  if (req.user) {
    const connections = await Connection.find({
      $or: [{ requester: req.user._id }, { recipient: req.user._id }],
    });
    for (const c of connections) {
      const otherId =
        c.requester.toString() === req.user._id.toString()
          ? c.recipient.toString()
          : c.requester.toString();
      let st = c.status;
      if (st === 'pending') {
        st =
          c.requester.toString() === req.user._id.toString()
            ? 'pending_sent'
            : 'pending_received';
      }
      connMap.set(otherId, { status: st, connectionId: c._id });
    }
  }

  const refCityName = city && city !== 'All' ? city : req.user?.city || '';
  const refSectorName = explicitSector || req.user?.sector || req.user?.locality || '';
  const refSocietyName = explicitSociety || req.user?.societyName || '';
  const refBlockName = explicitBlock || req.user?.block || '';

  const ref = {
    cityKey: normalizeKey(refCityName),
    sectorKey: normalizeKey(refSectorName),
    societyKey: normalizeCompactKey(refSocietyName),
    blockKey: normalizeCompactKey(refBlockName),
    nearbySocietyKeys,
    nearbySectorKeys: new Set(getNearbySectors(refCityName, refSectorName).map(normalizeKey)),
  };

  let enriched = candidates.map((candidate) => {
    const compatibility = calculateCompatibility(req.user, candidate);
    const locationMatch = computeLocationPriority(candidate, ref);
    const distanceInfo = buildRoommateDistance(viewerForDistance, candidate);
    const conn = connMap.get(candidate._id.toString());
    return {
      ...sanitizePublicUser(candidate),
      compatibility,
      locationMatch,
      distanceInfo,
      connectionStatus: conn?.status || 'none',
      connectionId: conn?.connectionId || null,
      isSaved: savedSet.has(candidate._id.toString()),
    };
  });

  if (societyScope === 'same_society_same_block') {
    enriched = enriched.filter((c) => c.locationMatch.priorityTier === 1);
  } else if (societyScope === 'same_society_diff_block') {
    enriched = enriched.filter((c) => c.locationMatch.priorityTier === 2);
  } else if (societyScope === 'same_society') {
    enriched = enriched.filter((c) => c.locationMatch.priorityTier <= 2);
  } else if (societyScope === 'nearby_societies') {
    enriched = enriched.filter((c) => c.locationMatch.priorityTier <= 3);
  } else if (societyScope === 'same_sector') {
    enriched = enriched.filter((c) => c.locationMatch.priorityTier <= 4);
  } else if (societyScope === 'nearby_sectors') {
    enriched = enriched.filter((c) => c.locationMatch.priorityTier <= 5);
  }

  if (
    req.query.radiusKm &&
    isValidCoordPair(viewerForDistance?.latitude, viewerForDistance?.longitude)
  ) {
    const maxRadius = Math.min(50, Math.max(1, Number(req.query.radiusKm)));
    enriched = enriched.filter(
      (c) => c.distanceInfo?.distanceKm != null && c.distanceInfo.distanceKm <= maxRadius
    );
  }

  if (sort === 'society_priority') {
    enriched.sort((a, b) => {
      if (a.locationMatch.priorityTier !== b.locationMatch.priorityTier) {
        return a.locationMatch.priorityTier - b.locationMatch.priorityTier;
      }
      // Personalize ties using complementary userIntent
      const intentBoost = (c) => {
        if (!req.user?.userIntent) return 0;
        if (req.user.userIntent === 'need_room' && ['leaving_room', 'need_roommate'].includes(c.userIntent)) return 1;
        if (req.user.userIntent === 'leaving_room' && c.userIntent === 'need_room') return 1;
        return 0;
      };
      const diff = intentBoost(b) - intentBoost(a);
      if (diff !== 0) return diff;
      return (b.compatibility.score ?? -1) - (a.compatibility.score ?? -1);
    });
  } else if (sort === 'compatibility') {
    enriched.sort((a, b) => (b.compatibility.score ?? -1) - (a.compatibility.score ?? -1));
  } else if (sort === 'distance' && isValidCoordPair(viewerForDistance?.latitude, viewerForDistance?.longitude)) {
    enriched.sort((a, b) => (a.distanceInfo.distanceKm ?? 9999) - (b.distanceInfo.distanceKm ?? 9999));
  } else if (sort === 'budget_asc') {
    enriched.sort((a, b) => a.budgetMin - b.budgetMin);
  } else if (sort === 'budget_desc') {
    enriched.sort((a, b) => b.budgetMax - a.budgetMax);
  } else if (sort === 'newest') {
    enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const pageNum = Math.max(1, Number(page));
  const pageSize = Math.min(48, Math.max(1, Number(limit)));
  const total = enriched.length;
  const start = (pageNum - 1) * pageSize;
  const items = enriched.slice(start, start + pageSize);

  res.json({
    success: true,
    total,
    page: pageNum,
    pages: Math.ceil(total / pageSize) || 1,
    activeReference: {
      city: refCityName,
      sector: refSectorName,
      societyName: refSocietyName,
      block: refBlockName,
    },
    flatmates: items,
  });
});

export const getDashboardSummary = asyncHandler(async (req, res) => {
  const user = req.user;
  const userId = user._id;
  const blockedIds = (user.blockedUsers || []).map((id) => id.toString());

  const radiusKm = Math.min(50, Math.max(1, Number(req.query.radiusKm) || 5));
  const viewerLat = req.query.lat ?? user.latitude;
  const viewerLng = req.query.lng ?? user.longitude;
  const hasGps = isValidCoordPair(viewerLat, viewerLng);
  const viewerCoords = hasGps ? { latitude: Number(viewerLat), longitude: Number(viewerLng) } : null;

  const [
    candidates,
    recentListingsRaw,
    nearbyTransfersRaw,
    nearbySocietiesRaw,
    connections,
    myListingsCount,
    conversations,
  ] = await Promise.all([
    User.find({
      _id: { $nin: [userId, ...blockedIds] },
      blockedUsers: { $ne: userId },
      accountStatus: 'active',
      onboardingCompleted: true,
    })
      .select('+latitude +longitude')
      .limit(100),
    Property.find({
      status: 'available',
      listingCategory: 'room_transfer',
    })
      .populate('owner')
      .sort({ createdAt: -1 })
      .limit(6),
    hasGps
      ? Property.find({
          status: 'available',
          listingCategory: 'room_transfer',
          'geoPoint.coordinates': { $exists: true },
          geoPoint: {
            $nearSphere: {
              $geometry: { type: 'Point', coordinates: [Number(viewerLng), Number(viewerLat)] },
              $maxDistance: radiusKm * 1000,
            },
          },
        })
          .populate('owner')
          .limit(6)
      : Property.find({
          status: 'available',
          listingCategory: 'room_transfer',
          ...(user.city ? { city: new RegExp(`^${user.city}$`, 'i') } : {}),
        })
          .populate('owner')
          .sort({ createdAt: -1 })
          .limit(6),
    hasGps
      ? Society.find({
          'location.coordinates': { $exists: true },
          location: {
            $nearSphere: {
              $geometry: { type: 'Point', coordinates: [Number(viewerLng), Number(viewerLat)] },
              $maxDistance: radiusKm * 1000,
            },
          },
        }).limit(12)
      : Promise.resolve([]),
    Connection.find({
      $or: [{ requester: userId }, { recipient: userId }],
    }),
    Property.countDocuments({ owner: userId, status: { $ne: 'removed' } }),
    Conversation.find({ participants: userId }).select('unreadCounts'),
  ]);

  const connMap = new Map();
  let acceptedCount = 0;
  let pendingIncomingCount = 0;

  for (const c of connections) {
    if (c.status === 'accepted') acceptedCount += 1;
    if (c.status === 'pending' && c.recipient.toString() === userId.toString()) {
      pendingIncomingCount += 1;
    }
    const otherId =
      c.requester.toString() === userId.toString()
        ? c.recipient.toString()
        : c.requester.toString();
    let st = c.status;
    if (st === 'pending') {
      st = c.requester.toString() === userId.toString() ? 'pending_sent' : 'pending_received';
    }
    connMap.set(otherId, st);
  }

  let unreadMessages = 0;
  for (const conv of conversations) {
    unreadMessages += conv.unreadCounts?.get(userId.toString()) || 0;
  }

  const savedSet = new Set((user.savedProfiles || []).map((s) => s.toString()));
  const nearbySocietyKeys = new Set(nearbySocietiesRaw.map((s) => s.societyKey));

  const ref = {
    cityKey: normalizeKey(user.city),
    sectorKey: normalizeKey(user.sector || user.locality),
    societyKey: user.societyKey || normalizeCompactKey(user.societyName),
    blockKey: user.blockKey || normalizeCompactKey(user.block),
    nearbySocietyKeys,
    nearbySectorKeys: new Set(getNearbySectors(user.city, user.sector || user.locality).map(normalizeKey)),
  };

  const enrichedCandidates = candidates
    .map((candidate) => ({
      ...sanitizePublicUser(candidate),
      compatibility: calculateCompatibility(user, candidate),
      locationMatch: computeLocationPriority(candidate, ref),
      distanceInfo: buildRoommateDistance(viewerCoords || user, candidate),
      connectionStatus: connMap.get(candidate._id.toString()) || 'none',
      isSaved: savedSet.has(candidate._id.toString()),
    }))
    .sort((a, b) => {
      if (a.locationMatch.priorityTier !== b.locationMatch.priorityTier) {
        return a.locationMatch.priorityTier - b.locationMatch.priorityTier;
      }
      const intentBoost = (c) => {
        if (!user.userIntent) return 0;
        if (user.userIntent === 'need_room' && ['leaving_room', 'need_roommate'].includes(c.userIntent)) return 1;
        if (user.userIntent === 'leaving_room' && c.userIntent === 'need_room') return 1;
        return 0;
      };
      const diff = intentBoost(b) - intentBoost(a);
      if (diff !== 0) return diff;
      return (b.compatibility.score ?? -1) - (a.compatibility.score ?? -1);
    });

  const recommendedRoommates = enrichedCandidates.slice(0, 4);
  const sameSocietyRoommates = ref.societyKey
    ? enrichedCandidates.filter((c) => c.locationMatch.priorityTier <= 2).slice(0, 4)
    : [];

  // Attach real DB counts to nearby societies
  let nearbySocieties = [];
  if (nearbySocietiesRaw.length > 0) {
    const socKeys = nearbySocietiesRaw.map((s) => s.societyKey);
    const [socUserCounts, socPropCounts] = await Promise.all([
      User.aggregate([
        {
          $match: {
            societyKey: { $in: socKeys },
            accountStatus: 'active',
            onboardingCompleted: true,
            _id: { $ne: userId },
          },
        },
        { $group: { _id: '$societyKey', count: { $sum: 1 } } },
      ]),
      Property.aggregate([
        {
          $match: {
            societyKey: { $in: socKeys },
            status: 'available',
            listingCategory: 'room_transfer',
          },
        },
        { $group: { _id: '$societyKey', count: { $sum: 1 } } },
      ]),
    ]);
    const uMap = new Map(socUserCounts.map((i) => [i._id, i.count]));
    const pMap = new Map(socPropCounts.map((i) => [i._id, i.count]));

    nearbySocieties = nearbySocietiesRaw.map((s) => {
      const km = haversineDistanceKm(viewerCoords.latitude, viewerCoords.longitude, s.latitude, s.longitude);
      return {
        _id: s._id,
        societyName: s.societyName,
        societyKey: s.societyKey,
        sector: s.sector,
        city: s.city,
        verificationStatus: s.verificationStatus,
        distanceKm: km,
        distanceLabel: km !== null ? `${km.toFixed(1)} km away` : null,
        availableRoommatesCount: uMap.get(s.societyKey) || 0,
        availableTransfersCount: pMap.get(s.societyKey) || 0,
      };
    });
  }

  const formatTransfer = (p) => {
    const obj = p.toObject();
    const pLat = obj.coordinates?.lat;
    const pLng = obj.coordinates?.lng;
    const distanceInfo = buildRoommateDistance(viewerCoords || user, {
      latitude: pLat,
      longitude: pLng,
    });
    return {
      ...obj,
      owner: sanitizePublicUser(obj.owner),
      distanceInfo,
    };
  };

  const nearbyRoomTransfers = nearbyTransfersRaw.map(formatTransfer);
  const recentListings = recentListingsRaw.map(formatTransfer);

  const completionChecks = [
    Boolean(user.fullName),
    Boolean(user.age),
    Boolean(user.professionStatus),
    Boolean(user.organization || user.college || user.company || user.freelanceField),
    Boolean(user.city),
    Boolean(user.sector || user.locality),
    Boolean(user.societyName),
    Boolean(user.bio),
  ];
  const profileCompletion = Math.round(
    (completionChecks.filter(Boolean).length / completionChecks.length) * 100
  );

  res.json({
    success: true,
    hasGps,
    radiusKm,
    stats: {
      acceptedConnections: acceptedCount,
      pendingRequests: pendingIncomingCount,
      unreadMessages,
      savedCount: (user.savedProfiles || []).length,
      myListingsCount,
      nearbySocietiesCount: nearbySocieties.length,
      sameSocietyRoommatesCount: sameSocietyRoommates.length,
      nearbyTransfersCount: nearbyRoomTransfers.length,
      profileCompletion,
    },
    recommendedRoommates,
    sameSocietyRoommates,
    nearbySocieties,
    nearbyRoomTransfers,
    recentListings,
  });
});
