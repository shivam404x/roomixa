/**
 * ROOMIXA Smart Compatibility Engine (0-100%)
 *
 * Default configurable weights (100-pt rubric):
 *  - Budget: 25%
 *  - Location: 25%
 *  - Lifestyle (food + smoking + drinking + cleanliness): 20%
 *  - Profession & Schedule (profession alignment, sleep rhythm, shared interests): 15%
 *  - Room Preferences (sharing preference, gender preference, userIntent complementarity): 15%
 *
 * Weights can be overridden via COMPAT_WEIGHT_* env vars or per-call options; always normalized to sum to 100.
 * Never fabricates random scores: returns `hasSufficientData: false` when required profile fields are missing.
 */
import { env } from '../config/env.js';
import { haversineDistanceKm, isValidCoordPair } from './distance.js';

export const DEFAULT_WEIGHTS = {
  budget: 25,
  location: 25,
  lifestyle: 20,
  professionSchedule: 15,
  roomPreferences: 15,
};

export function resolveCompatibilityWeights(customWeights = null) {
  const source = customWeights || env.compatibilityWeights || DEFAULT_WEIGHTS;
  const keys = Object.keys(DEFAULT_WEIGHTS);
  const raw = {};
  let sum = 0;

  for (const key of keys) {
    const val = Number(source[key]);
    const clean = Number.isFinite(val) && val > 0 ? val : DEFAULT_WEIGHTS[key];
    raw[key] = clean;
    sum += clean;
  }

  if (sum === 100 && keys.every((k) => Number.isInteger(raw[k]))) {
    return raw;
  }

  const normalized = {};
  let allocated = 0;
  let maxKey = keys[0];
  for (const key of keys) {
    if (raw[key] > raw[maxKey]) maxKey = key;
    normalized[key] = Math.round((raw[key] / sum) * 100);
    allocated += normalized[key];
  }
  normalized[maxKey] += 100 - allocated;
  return normalized;
}

function hasSufficientCompatibilityData(profile) {
  if (!profile) return false;
  const hasCity = Boolean(profile.city && String(profile.city).trim());
  const hasBudget =
    Number.isFinite(Number(profile.budgetMin)) &&
    Number.isFinite(Number(profile.budgetMax)) &&
    Number(profile.budgetMax) >= Number(profile.budgetMin);
  const hasProfession = Boolean(profile.professionStatus && String(profile.professionStatus).trim());
  const hasLifestyle = Boolean(profile.foodPreference || profile.sleepSchedule || profile.cleanliness);
  return Boolean(profile.onboardingCompleted && hasCity && hasBudget && hasProfession && hasLifestyle);
}

function scoreBudget(a, b) {
  const aMin = Number(a.budgetMin);
  const aMax = Number(a.budgetMax);
  const bMin = Number(b.budgetMin);
  const bMax = Number(b.budgetMax);

  const overlapMin = Math.max(aMin, bMin);
  const overlapMax = Math.min(aMax, bMax);

  if (overlapMax >= overlapMin) {
    const overlap = overlapMax - overlapMin;
    const union = Math.max(aMax, bMax) - Math.min(aMin, bMin);
    if (union <= 0) return 25;
    const ratio = overlap / union;
    return Math.round(16 + ratio * 9);
  }

  const gap = overlapMin - overlapMax;
  const avgBudget = (aMax + bMax) / 2 || 15000;
  const gapRatio = gap / avgBudget;
  if (gapRatio <= 0.15) return 12;
  if (gapRatio <= 0.35) return 7;
  return 2;
}

function scoreLocation(a, b) {
  if (!a.city || !b.city) return 0;
  const sameCity = a.city.trim().toLowerCase() === b.city.trim().toLowerCase();
  if (!sameCity) return 2;

  if (a.societyKey && b.societyKey && a.societyKey === b.societyKey) {
    return a.blockKey && b.blockKey && a.blockKey === b.blockKey ? 25 : 23;
  }

  if (a.sectorKey && b.sectorKey && a.sectorKey === b.sectorKey) {
    return 20;
  }

  const aLocs = new Set(
    [a.sector, a.locality, ...(a.preferredLocalities || [])]
      .filter(Boolean)
      .map((l) => l.trim().toLowerCase())
  );
  const bLocs = new Set(
    [b.sector, b.locality, ...(b.preferredLocalities || [])]
      .filter(Boolean)
      .map((l) => l.trim().toLowerCase())
  );

  let sharedCount = 0;
  for (const loc of aLocs) {
    if (bLocs.has(loc)) sharedCount += 1;
  }

  if (sharedCount >= 2) return 19;
  if (sharedCount === 1) return 16;

  if (isValidCoordPair(a.latitude, a.longitude) && isValidCoordPair(b.latitude, b.longitude)) {
    const km = haversineDistanceKm(a.latitude, a.longitude, b.latitude, b.longitude);
    if (km <= 1) return 22;
    if (km <= 3) return 20;
    if (km <= 5) return 18;
    if (km <= 10) return 15;
  }

  return 12;
}

function scoreLifestyle(a, b) {
  // Smoking (5) + Drinking (4) + Food (6) + Cleanliness (5) = 20 pts
  const habitRank = { Never: 0, Occasionally: 1, Socially: 1, Regularly: 2 };
  const sDiff = Math.abs((habitRank[a.smoking] ?? 0) - (habitRank[b.smoking] ?? 0));
  const dDiff = Math.abs((habitRank[a.drinking] ?? 0) - (habitRank[b.drinking] ?? 0));
  const smokingPts = sDiff === 0 ? 5 : sDiff === 1 ? 3 : 0;
  const drinkingPts = dDiff === 0 ? 4 : dDiff === 1 ? 2 : 0;

  const fa = a.foodPreference || 'Vegetarian';
  const fb = b.foodPreference || 'Vegetarian';
  const vegSet = new Set(['Vegetarian', 'Vegan', 'Jain']);
  let foodPts = 3;
  if (
    (a.preferredFood === 'Vegetarian Only' && fb === 'Non-Vegetarian') ||
    (b.preferredFood === 'Vegetarian Only' && fa === 'Non-Vegetarian')
  ) {
    foodPts = 0;
  } else if (fa === fb) {
    foodPts = 6;
  } else if (vegSet.has(fa) && vegSet.has(fb)) {
    foodPts = 5;
  } else if (
    (vegSet.has(fa) && fb === 'Eggetarian') ||
    (vegSet.has(fb) && fa === 'Eggetarian') ||
    (fa === 'Eggetarian' && fb === 'Non-Vegetarian') ||
    (fb === 'Eggetarian' && fa === 'Non-Vegetarian')
  ) {
    foodPts = 4;
  }

  const cleanOrder = { 'Neat Freak': 2, 'Moderately Tidy': 1, Relaxed: 0 };
  const cleanDiff = Math.abs((cleanOrder[a.cleanliness] ?? 1) - (cleanOrder[b.cleanliness] ?? 1));
  const cleanPts = cleanDiff === 0 ? 5 : cleanDiff === 1 ? 3 : 1;

  return smokingPts + drinkingPts + foodPts + cleanPts;
}

function scoreProfessionAndSchedule(a, b) {
  // Profession alignment (6) + Sleep schedule (6) + Shared interests (3) = 15 pts
  let profPts = 3;
  if (a.professionStatus === b.professionStatus) {
    profPts = 5;
    if (
      a.college &&
      b.college &&
      a.college.trim().toLowerCase() === b.college.trim().toLowerCase()
    ) {
      profPts = 6;
    } else if (
      a.company &&
      b.company &&
      a.company.trim().toLowerCase() === b.company.trim().toLowerCase()
    ) {
      profPts = 6;
    }
  }
  if (
    (a.preferredProfession &&
      a.preferredProfession !== 'Any' &&
      a.preferredProfession !== b.professionStatus) ||
    (b.preferredProfession &&
      b.preferredProfession !== 'Any' &&
      b.preferredProfession !== a.professionStatus)
  ) {
    profPts = Math.max(0, profPts - 3);
  }

  const sa = a.sleepSchedule || 'Flexible';
  const sb = b.sleepSchedule || 'Flexible';
  const sleepPts = sa === sb ? 6 : sa === 'Flexible' || sb === 'Flexible' ? 4 : 1;

  const aHobbies = new Set((a.hobbies || []).map((h) => h.trim().toLowerCase()));
  const bHobbies = new Set((b.hobbies || []).map((h) => h.trim().toLowerCase()));
  let commonHobbies = 0;
  for (const h of aHobbies) {
    if (bHobbies.has(h)) commonHobbies += 1;
  }
  const interestPts = commonHobbies >= 2 ? 3 : commonHobbies === 1 ? 2 : 1;

  return profPts + sleepPts + interestPts;
}

function scoreRoomPreferences(a, b) {
  // Sharing preference (6) + Gender fit (5) + Intent complementarity (4) = 15 pts
  const ra = a.roomSharingPreference || 'Any';
  const rb = b.roomSharingPreference || 'Any';
  const sharingPts = ra === rb ? 6 : ra === 'Any' || rb === 'Any' ? 5 : 2;

  let genderPts = 5;
  if (a.preferredGender && a.preferredGender !== 'Any' && b.gender !== a.preferredGender) {
    genderPts -= 3;
  }
  if (b.preferredGender && b.preferredGender !== 'Any' && a.gender !== b.preferredGender) {
    genderPts -= 3;
  }
  genderPts = Math.max(0, genderPts);

  const ia = a.userIntent || 'need_roommate';
  const ib = b.userIntent || 'need_roommate';
  let intentPts = 2;
  if (
    (ia === 'need_room' && (ib === 'leaving_room' || ib === 'need_roommate')) ||
    (ia === 'leaving_room' && ib === 'need_room') ||
    (ia === 'need_roommate' && (ib === 'need_roommate' || ib === 'need_room'))
  ) {
    intentPts = 4;
  }

  return sharingPts + genderPts + intentPts;
}

export function calculateCompatibility(viewer, candidate, customWeights = null) {
  const weights = resolveCompatibilityWeights(customWeights);

  if (!hasSufficientCompatibilityData(viewer) || !hasSufficientCompatibilityData(candidate)) {
    return {
      hasSufficientData: false,
      score: null,
      weights,
      breakdown: null,
      reasons: ['Complete budget, location, profession, and lifestyle details to calculate compatibility.'],
      highlights: ['Complete profile to unlock compatibility score'],
    };
  }

  const rawBudget = scoreBudget(viewer, candidate);
  const rawLocation = scoreLocation(viewer, candidate);
  const rawLifestyle = scoreLifestyle(viewer, candidate);
  const rawProfessionSchedule = scoreProfessionAndSchedule(viewer, candidate);
  const rawRoomPreferences = scoreRoomPreferences(viewer, candidate);

  const budget = Math.round((rawBudget / 25) * weights.budget);
  const location = Math.round((rawLocation / 25) * weights.location);
  const lifestyle = Math.round((rawLifestyle / 20) * weights.lifestyle);
  const professionSchedule = Math.round(
    (rawProfessionSchedule / 15) * weights.professionSchedule
  );
  const roomPreferences = Math.round((rawRoomPreferences / 15) * weights.roomPreferences);

  const score = Math.max(
    10,
    Math.min(100, budget + location + lifestyle + professionSchedule + roomPreferences)
  );

  const reasons = [];
  if (rawLocation >= 23) reasons.push(`Same residential society (${candidate.societyName || candidate.city})`);
  else if (rawLocation >= 19) reasons.push(`Same preferred sector (${candidate.sector || candidate.city})`);
  else if (rawLocation >= 12) reasons.push(`Same city (${candidate.city})`);

  if (rawBudget >= 20) reasons.push('Strong monthly rent budget overlap');
  if (rawLifestyle >= 16) reasons.push('Highly aligned food, habits & cleanliness');
  if (rawProfessionSchedule >= 12) reasons.push(`Compatible ${candidate.professionStatus.toLowerCase()} & sleep routine`);
  if (rawRoomPreferences >= 13) reasons.push('Matching room sharing & roommate intent');

  const aHobbies = new Set((viewer.hobbies || []).map((h) => h.toLowerCase()));
  const sharedHobbies = (candidate.hobbies || []).filter((h) => aHobbies.has(h.toLowerCase()));
  if (sharedHobbies.length > 0) {
    reasons.push(`Shared interest: ${sharedHobbies[0]}`);
  }

  if (reasons.length === 0) {
    reasons.push('Partial overlap across budget and location filters');
  }

  return {
    hasSufficientData: true,
    score,
    weights,
    breakdown: {
      budget,
      location,
      lifestyle,
      professionSchedule,
      roomPreferences,
    },
    reasons,
    highlights: reasons.slice(0, 4),
  };
}
