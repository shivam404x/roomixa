import { Property } from '../models/Property.js';
import { SavedSearch } from '../models/SavedSearch.js';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';

/**
 * Marks expired listings and sends one-time reminder notifications
 * for listings expiring within 5 days (respecting user notificationPreferences).
 */
export async function runListingLifecycleSweep(io = null) {
  const now = new Date();
  const fiveDaysFromNow = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);

  // 1. Expire listings past expiresAt
  const expiredRes = await Property.updateMany(
    {
      status: 'available',
      expiresAt: { $lte: now },
    },
    { $set: { status: 'expired' } }
  );

  // 2. Find active listings expiring within 5 days that haven't had a reminder sent
  const expiringListings = await Property.find({
    status: 'available',
    expiresAt: { $gt: now, $lte: fiveDaysFromNow },
    expiryReminderSentAt: null,
  })
    .populate('owner', 'fullName notificationPreferences')
    .limit(50);

  for (const prop of expiringListings) {
    prop.expiryReminderSentAt = now;
    await prop.save();

    if (prop.owner && prop.owner.notificationPreferences?.listingExpiryAlerts !== false) {
      const daysLeft = Math.max(
        1,
        Math.ceil((new Date(prop.expiresAt).getTime() - now.getTime()) / (24 * 60 * 60 * 1000))
      );
      const notif = await Notification.create({
        user: prop.owner._id,
        type: 'listing_expiring',
        title: 'Room Transfer listing expiring soon',
        message: `"${prop.title}" will expire in ${daysLeft} day(s). Renew it from My Listings if still available.`,
        link: '/my-listings',
        metadata: { propertyId: prop._id },
      });

      if (io) {
        io.to(`user:${prop.owner._id.toString()}`).emit('notification:new', notif);
      }
    }
  }

  return {
    expiredCount: expiredRes.modifiedCount || 0,
    remindersSent: expiringListings.length,
  };
}

/**
 * Matches newly published listings or updated profiles against SavedSearch alerts.
 * Runs in lightweight batches without paid services.
 */
export async function dispatchSavedSearchAlerts({ targetType, item, actorId, io = null }) {
  if (!item) return { triggered: 0 };

  const searches = await SavedSearch.find({
    targetType,
    alertEnabled: true,
    user: { $ne: actorId },
  })
    .populate('user', 'notificationPreferences accountStatus')
    .limit(200);

  let triggered = 0;
  for (const s of searches) {
    if (!s.user || s.user.accountStatus !== 'active') continue;
    if (s.user.notificationPreferences?.savedSearchAlerts === false) continue;

    if (s.city && s.city !== 'All' && s.city.toLowerCase() !== (item.city || '').toLowerCase()) {
      continue;
    }
    if (
      s.sector &&
      !(item.sector || item.locality || '').toLowerCase().includes(s.sector.trim().toLowerCase())
    ) {
      continue;
    }
    if (s.societyKey && s.societyKey !== (item.societyKey || '')) {
      continue;
    }
    if (s.blockKey && s.blockKey !== (item.blockKey || '')) {
      continue;
    }

    if (targetType === 'room_transfer') {
      const rent = Number(item.monthlyRent || 0);
      if (s.budgetMax && rent > Number(s.budgetMax)) continue;
      if (s.budgetMin && rent < Number(s.budgetMin)) continue;
      if (
        s.roomSharingPreference &&
        s.roomSharingPreference !== 'Any' &&
        s.roomSharingPreference !== 'All' &&
        item.sharingType !== s.roomSharingPreference &&
        item.propertyType !== s.roomSharingPreference
      ) {
        continue;
      }
      if (
        s.preferredGender &&
        s.preferredGender !== 'Any' &&
        item.preferredGender &&
        item.preferredGender !== 'Any' &&
        item.preferredGender !== s.preferredGender
      ) {
        continue;
      }
    } else {
      if (s.budgetMax && Number(item.budgetMin || 0) > Number(s.budgetMax)) continue;
      if (s.budgetMin && Number(item.budgetMax || 0) < Number(s.budgetMin)) continue;
      if (
        s.profession &&
        s.profession !== 'Any' &&
        (item.professionStatus || '') !== s.profession
      ) {
        continue;
      }
      if (
        s.roomSharingPreference &&
        s.roomSharingPreference !== 'Any' &&
        (item.roomSharingPreference || 'Any') !== 'Any' &&
        item.roomSharingPreference !== s.roomSharingPreference
      ) {
        continue;
      }
      if (
        s.preferredGender &&
        s.preferredGender !== 'Any' &&
        item.gender &&
        item.gender !== s.preferredGender
      ) {
        continue;
      }
    }

    const alreadySent = await Notification.findOne({
      user: s.user._id,
      type: 'saved_search_match',
      'metadata.savedSearchId': s._id,
      'metadata.targetId': item._id,
    }).select('_id');
    if (alreadySent) continue;

    const title =
      targetType === 'room_transfer'
        ? `New Room Transfer match: ${s.name}`
        : `New Roommate match: ${s.name}`;
    const message =
      targetType === 'room_transfer'
        ? `${item.societyName || item.locality}, ${item.city} — ₹${Number(item.monthlyRent).toLocaleString('en-IN')}/mo`
        : `${item.fullName} (${item.professionStatus}) in ${item.societyName || item.sector || item.city}`;
    const link =
      targetType === 'room_transfer' ? `/flats/${item._id}` : `/roommates/${item._id}`;

    const notif = await Notification.create({
      user: s.user._id,
      type: 'saved_search_match',
      title,
      message,
      link,
      metadata: { savedSearchId: s._id, targetId: item._id },
    });

    s.lastTriggeredAt = new Date();
    await s.save();
    triggered += 1;

    if (io) {
      io.to(`user:${s.user._id.toString()}`).emit('notification:new', notif);
    }
  }

  return { triggered };
}

/**
 * Flags accounts displaying suspicious activity (e.g., >= 2 open reports)
 * for admin review without blindly banning on a single report.
 */
export async function evaluateSuspiciousAccount(userId, flagReason = '') {
  if (!userId) return;
  const user = await User.findById(userId).select('+isSuspicious +suspiciousFlags');
  if (!user) return;
  const flags = new Set(user.suspiciousFlags || []);
  if (flagReason) flags.add(flagReason);
  user.suspiciousFlags = Array.from(flags);
  if (user.suspiciousFlags.length > 0) {
    user.isSuspicious = true;
  }
  await user.save();
}
