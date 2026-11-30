/**
 * Sanitizes user documents so sensitive PII (email, passwordHash, tokens,
 * blocked list, saved list, verification notes) is never exposed publicly.
 */
export function sanitizePublicUser(userDoc) {
  if (!userDoc) return null;
  const u = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };

  return {
    _id: u._id,
    fullName: u.fullName,
    avatar: u.avatar,
    age: u.age,
    gender: u.gender,
    professionStatus: u.professionStatus,
    organization: u.organization,
    college: u.college || (u.professionStatus === 'Student' ? u.organization : ''),
    course: u.course || '',
    yearOfStudy: u.yearOfStudy || '',
    collegeLocation: u.collegeLocation || '',
    company: u.company || (u.professionStatus === 'Working Professional' ? u.organization : ''),
    jobDesignation: u.jobDesignation || '',
    freelanceField: u.freelanceField || '',
    workLocation: u.workLocation || '',
    bio: u.bio,
    country: u.country || 'India',
    state: u.state || '',
    city: u.city,
    sector: u.sector || '',
    locality: u.locality || u.sector || '',
    societyName: u.societyName || '',
    societyKey: u.societyKey || '',
    sectorKey: u.sectorKey || '',
    block: u.block || '',
    blockKey: u.blockKey || '',
    floor: u.floor || '',
    hasGpsLocation: Boolean(
      u.latitude !== null &&
        u.latitude !== undefined &&
        u.longitude !== null &&
        u.longitude !== undefined
    ),
    preferredLocalities: u.preferredLocalities || [],
    budgetMin: u.budgetMin,
    budgetMax: u.budgetMax,
    moveInTimeline: u.moveInTimeline,
    moveInDate: u.moveInDate || null,
    moveOutDate: u.moveOutDate || null,
    userIntent: u.userIntent || 'need_roommate',
    lookingFor: u.lookingFor,
    roomSharingPreference: u.roomSharingPreference || 'Any',
    foodPreference: u.foodPreference,
    smoking: u.smoking,
    drinking: u.drinking,
    sleepSchedule: u.sleepSchedule,
    cleanliness: u.cleanliness,
    hobbies: u.hobbies || [],
    preferredGender: u.preferredGender,
    preferredProfession: u.preferredProfession,
    preferredFood: u.preferredFood,
    preferredTraits: u.preferredTraits || [],
    isEmailVerified: Boolean(u.isEmailVerified),
    isPhoneVerified: Boolean(u.isPhoneVerified),
    isStudentVerified: Boolean(u.isStudentVerified || (u.professionStatus === 'Student' && u.verificationStatus === 'verified')),
    verificationStatus: u.verificationStatus || 'unverified',
    onboardingCompleted: Boolean(u.onboardingCompleted),
    lastActiveAt: u.lastActiveAt,
    createdAt: u.createdAt,
  };
}

/**
 * Sanitizes the authenticated user's own profile (includes their private settings/email/phone).
 */
export function sanitizeSelfUser(userDoc) {
  if (!userDoc) return null;
  const publicView = sanitizePublicUser(userDoc);
  const u = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };

  return {
    ...publicView,
    email: u.email || '',
    phone: u.phone || '',
    latitude: u.latitude ?? null,
    longitude: u.longitude ?? null,
    locationAccuracy: u.locationAccuracy ?? null,
    lastLocationUpdatedAt: u.lastLocationUpdatedAt ?? null,
    role: u.role,
    accountStatus: u.accountStatus,
    verificationNote: u.verificationNote || '',
    studentIdNumber: u.studentIdNumber || '',
    studentIdDocumentUrl: u.studentIdDocumentUrl || '',
    isSuspicious: Boolean(u.isSuspicious),
    suspiciousFlags: u.suspiciousFlags || [],
    notificationPreferences: u.notificationPreferences || {
      savedSearchAlerts: true,
      listingExpiryAlerts: true,
      connectionAlerts: true,
      chatAlerts: true,
    },
    savedProfiles: (u.savedProfiles || []).map((id) => id.toString()),
    savedProperties: (u.savedProperties || []).map((id) => id.toString()),
    blockedUsers: (u.blockedUsers || []).map((id) => id.toString()),
  };
}
