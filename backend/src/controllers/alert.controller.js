import { SavedSearch } from '../models/SavedSearch.js';
import { Notification } from '../models/Notification.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { normalizeCompactKey } from '../utils/locations.js';
import { runListingLifecycleSweep } from '../utils/listingLifecycle.js';

export const listSavedSearches = asyncHandler(async (req, res) => {
  const searches = await SavedSearch.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, searches });
});

export const createSavedSearch = asyncHandler(async (req, res) => {
  const {
    name,
    targetType = 'room_transfer',
    city = '',
    sector = '',
    societyName = '',
    block = '',
    budgetMin = null,
    budgetMax = null,
    profession = '',
    roomSharingPreference = '',
    preferredGender = '',
    alertEnabled = true,
  } = req.body;

  const trimmedName = (name || '').trim() || [
    targetType === 'roommate' ? 'Roommates' : 'Room Transfer',
    societyName || sector || city || 'India',
  ].filter(Boolean).join(' • ');

  const search = await SavedSearch.create({
    user: req.user._id,
    name: trimmedName.slice(0, 80),
    targetType: ['room_transfer', 'roommate'].includes(targetType) ? targetType : 'room_transfer',
    city: city === 'All' ? '' : city.trim(),
    sector: sector.trim(),
    societyName: societyName.trim(),
    societyKey: societyName ? normalizeCompactKey(societyName) : '',
    block: block.trim(),
    blockKey: block ? normalizeCompactKey(block) : '',
    budgetMin: budgetMin ? Number(budgetMin) : null,
    budgetMax: budgetMax ? Number(budgetMax) : null,
    profession: profession === 'Any' ? '' : profession.trim(),
    roomSharingPreference:
      roomSharingPreference === 'Any' || roomSharingPreference === 'All'
        ? ''
        : roomSharingPreference.trim(),
    preferredGender: preferredGender === 'Any' ? '' : preferredGender.trim(),
    alertEnabled: Boolean(alertEnabled),
  });

  res.status(201).json({
    success: true,
    message: 'Saved search created! You will receive alerts when matching listings appear.',
    search,
  });
});

export const toggleSavedSearchAlert = asyncHandler(async (req, res) => {
  const search = await SavedSearch.findOne({ _id: req.params.id, user: req.user._id });
  if (!search) {
    throw new AppError('Saved search not found.', 404);
  }
  search.alertEnabled = !search.alertEnabled;
  await search.save();
  res.json({ success: true, search });
});

export const deleteSavedSearch = asyncHandler(async (req, res) => {
  const search = await SavedSearch.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!search) {
    throw new AppError('Saved search not found.', 404);
  }
  res.json({ success: true, message: 'Saved search deleted.' });
});

export const listNotifications = asyncHandler(async (req, res) => {
  await runListingLifecycleSweep(req.app.get('io')).catch(() => {});

  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(30),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);

  res.json({
    success: true,
    notifications,
    unreadCount,
  });
});

export const markNotificationsRead = asyncHandler(async (req, res) => {
  const { id } = req.body;
  if (id) {
    await Notification.updateOne({ _id: id, user: req.user._id }, { $set: { isRead: true } });
  } else {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { $set: { isRead: true } });
  }
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  res.json({ success: true, unreadCount });
});
