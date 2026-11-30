import assert from 'node:assert/strict';
import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { io as ioClient } from 'socket.io-client';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { registerChatSocket } from '../src/socket/chatSocket.js';
import { seedDatabase } from '../src/utils/seedData.js';
import { calculateCompatibility, resolveCompatibilityWeights } from '../src/utils/compatibility.js';
import { registerGracefulShutdown } from '../src/utils/shutdown.js';

async function runTests() {
  process.env.USE_IN_MEMORY_DB = 'true';
  process.env.NODE_ENV = 'test';

  await connectDB();
  const seedRes = await seedDatabase({ force: true });
  assert.equal(seedRes.seeded, true, 'Database should seed cleanly');

  const app = createApp();
  const server = http.createServer(app);
  const io = new SocketIOServer(server, { cors: { origin: '*' } });
  app.set('io', io);
  registerChatSocket(io);

  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;
  const socketUrl = `http://127.0.0.1:${port}`;

  const req = async (path, { method = 'GET', body, token } = {}) => {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = await res.json();
    return { status: res.status, data };
  };

  try {
    // 1. Health check
    const health = await req('/health');
    assert.equal(health.status, 200);
    assert.equal(health.data.freeForever, true);

    // 2. Register, Verify Email, Forgot & Reset Password
    const reg = await req('/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Riya Verma',
        email: 'riya.verma@test.in',
        password: 'Password123',
      },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);
    assert.ok(reg.data.devVerificationToken);
    const riyaToken = reg.data.token;

    const verify = await req('/auth/verify-email', {
      method: 'POST',
      body: { token: reg.data.devVerificationToken },
    });
    assert.equal(verify.status, 200);

    const forgot = await req('/auth/forgot-password', {
      method: 'POST',
      body: { email: 'riya.verma@test.in' },
    });
    assert.equal(forgot.status, 200);
    assert.ok(forgot.data.devResetToken);

    const reset = await req('/auth/reset-password', {
      method: 'POST',
      body: { token: forgot.data.devResetToken, password: 'NewPassword123' },
    });
    assert.equal(reset.status, 200);

    const loginRiya = await req('/auth/login', {
      method: 'POST',
      body: { email: 'riya.verma@test.in', password: 'NewPassword123' },
    });
    assert.equal(loginRiya.status, 200);
    assert.equal(loginRiya.data.user.isEmailVerified, true);

    // 3. Mandatory profession check + Onboarding profile update
    const missingCollege = await req('/users/profile', {
      method: 'PUT',
      token: riyaToken,
      body: {
        professionStatus: 'Student',
        college: '',
        organization: '',
        onboardingCompleted: true,
      },
    });
    assert.equal(missingCollege.status, 400);

    // Check insufficient-profile compatibility guard before onboarding
    const preOnboardDiscover = await req('/matches/discover?city=Bengaluru', { token: riyaToken });
    assert.equal(preOnboardDiscover.status, 200);
    assert.equal(preOnboardDiscover.data.flatmates[0].compatibility.hasSufficientData, false);
    assert.equal(preOnboardDiscover.data.flatmates[0].compatibility.score, null);

    const onboard = await req('/users/profile', {
      method: 'PUT',
      token: riyaToken,
      body: {
        age: 24,
        gender: 'Female',
        userIntent: 'need_room',
        professionStatus: 'Working Professional',
        company: 'CRED',
        jobDesignation: 'Product Designer',
        workLocation: 'Indiranagar',
        organization: 'CRED',
        verificationStatus: 'verified', // Attempt fake self-verification; server MUST ignore
        country: 'India',
        state: 'Karnataka',
        city: 'Bengaluru',
        sector: 'hsr layout',
        locality: 'hsr layout',
        societyName: '  purva   vantage ',
        block: 'block b',
        floor: '3rd Floor',
        roomSharingPreference: 'Single Room',
        preferredLocalities: ['HSR Layout', 'Koramangala'],
        budgetMin: 14000,
        budgetMax: 22000,
        foodPreference: 'Eggetarian',
        smoking: 'Never',
        drinking: 'Socially',
        sleepSchedule: 'Flexible',
        cleanliness: 'Neat Freak',
        hobbies: ['Design', 'Yoga', 'Coffee'],
        onboardingCompleted: true,
      },
    });
    assert.equal(onboard.status, 200);
    assert.equal(onboard.data.user.onboardingCompleted, true);
    assert.equal(onboard.data.user.userIntent, 'need_room');
    assert.equal(onboard.data.user.verificationStatus, 'unverified', 'Prevent fake self-verification');
    assert.equal(onboard.data.user.societyName, 'Purva Vantage');
    assert.equal(onboard.data.user.block, 'Block B');
    assert.equal(onboard.data.user.sector, 'HSR Layout');

    // 4. Society-Based Priority Roommate Discovery + Privacy verification
    const discover = await req('/matches/discover?city=Bengaluru&sort=society_priority', {
      token: riyaToken,
    });
    assert.equal(discover.status, 200);
    assert.ok(discover.data.flatmates.length >= 4);
    assert.equal(discover.data.flatmates[0].locationMatch.priorityTier, 1); // Same Society + Same Block (Aarav)
    assert.equal(discover.data.flatmates[1].locationMatch.priorityTier, 2); // Same Society + Diff Block (Kabir)
    assert.equal(discover.data.flatmates[2].locationMatch.priorityTier, 4); // Same Sector + Diff Society (Meera)
    assert.equal(discover.data.flatmates[3].locationMatch.priorityTier, 5); // Nearby Sector (Ananya)

    const sameBlockOnly = await req('/matches/discover?societyScope=same_society_same_block', {
      token: riyaToken,
    });
    assert.equal(sameBlockOnly.data.flatmates.length, 1);
    assert.equal(sameBlockOnly.data.flatmates[0].fullName, 'Aarav Sharma');

    const locCatalog = await req('/matches/locations?city=Bengaluru');
    assert.equal(locCatalog.status, 200);
    assert.ok(locCatalog.data.societies.some((s) => s.societyName === 'Purva Vantage'));

    const topMatch = discover.data.flatmates[0];
    assert.equal(topMatch.compatibility.hasSufficientData, true);
    assert.ok(topMatch.compatibility.score >= 50 && topMatch.compatibility.score <= 100);
    assert.ok(topMatch.compatibility.reasons.length >= 1);
    assert.equal(topMatch.compatibility.breakdown.budget <= 25, true);
    assert.equal(topMatch.email, undefined, 'Public flatmate profile must NEVER expose email');
    assert.equal(topMatch.passwordHash, undefined);

    // 5. Save profile
    const saveToggle = await req(`/users/save/${topMatch._id}`, {
      method: 'POST',
      token: riyaToken,
    });
    assert.equal(saveToggle.status, 200);
    assert.equal(saveToggle.data.isSaved, true);

    const savedList = await req('/users/saved', { token: riyaToken });
    assert.equal(savedList.data.profiles.length, 1);

    // 6. Login seeded Aarav & verify real-time connection:received + connection:accepted + chat unlock
    const aaravLogin = await req('/auth/login', {
      method: 'POST',
      body: { email: 'aarav.sharma@roomixa.in', password: 'Roomixa@123' },
    });
    assert.equal(aaravLogin.status, 200);
    const aaravToken = aaravLogin.data.token;

    const riyaConnSocket = ioClient(socketUrl, { auth: { token: riyaToken } });
    const aaravConnSocket = ioClient(socketUrl, { auth: { token: aaravToken } });
    await Promise.all([
      new Promise((resolve) => riyaConnSocket.on('connect', resolve)),
      new Promise((resolve) => aaravConnSocket.on('connect', resolve)),
    ]);

    const connReceivedPromise = new Promise((resolve) => {
      aaravConnSocket.once('connection:received', (payload) => resolve(payload));
    });
    const connAcceptedPromise = new Promise((resolve) => {
      riyaConnSocket.once('connection:accepted', (payload) => resolve(payload));
    });

    const sendConn = await req('/connections', {
      method: 'POST',
      token: riyaToken,
      body: {
        recipientId: aaravLogin.data.user._id,
        introMessage: 'Hi Aarav, looking around Indiranagar!',
      },
    });
    assert.equal(sendConn.status, 201);
    const connReceivedPayload = await connReceivedPromise;
    assert.equal(connReceivedPayload.requester.fullName, 'Riya Verma');

    const aaravIncoming = await req('/connections', { token: aaravToken });
    assert.equal(aaravIncoming.status, 200);
    assert.ok(aaravIncoming.data.incoming.some((c) => c._id === sendConn.data.connection._id));

    const acceptConn = await req(`/connections/${sendConn.data.connection._id}`, {
      method: 'PATCH',
      token: aaravToken,
      body: { action: 'accept' },
    });
    assert.equal(acceptConn.status, 200);
    const convId = acceptConn.data.conversationId;
    assert.ok(convId);

    const connAcceptedPayload = await connAcceptedPromise;
    assert.equal(connAcceptedPayload.conversationId, convId);
    riyaConnSocket.disconnect();
    aaravConnSocket.disconnect();

    // 7. Create Room Transfer Listing + Validation + Edit Preservation + Search by Society
    const invalidProp = await req('/properties', {
      method: 'POST',
      token: riyaToken,
      body: {
        title: 'Incomplete transfer',
        description: 'Missing society and block',
        propertyType: '2BHK',
        monthlyRent: 15000,
        city: 'Bengaluru',
        locality: 'Indiranagar',
      },
    });
    assert.equal(invalidProp.status, 400);

    const createdProp = await req('/properties', {
      method: 'POST',
      token: riyaToken,
      body: {
        title: 'Room Transfer: Furnished Room in M3M Marina',
        description: 'Walking distance to Sohna Road, zero brokerage, direct lease.',
        propertyType: '2BHK',
        sharingType: 'Single Occupancy',
        furnishing: 'Fully Furnished',
        monthlyRent: 18000,
        securityDeposit: 40000,
        totalRooms: 2,
        availableRooms: 1,
        occupancyType: 'Private Room',
        preferredGender: 'Female',
        country: 'India',
        state: 'Haryana',
        city: 'Delhi NCR',
        sector: 'Sector 69',
        locality: 'Sector 69',
        societyName: 'M3M Marina',
        blockNumber: 'Block C',
        floorNumber: '4th Floor',
        amenities: ['WiFi', 'AC', 'Kitchen'],
        nearbyFacilities: ['Metro Station'],
      },
    });
    assert.equal(createdProp.status, 201);
    assert.equal(createdProp.data.property.societyName, 'M3M Marina');
    assert.equal(createdProp.data.property.blockNumber, 'Block C');
    const propId = createdProp.data.property._id;

    // Edit listing and verify society/block persist and cannot be cleared to empty
    const emptyEdit = await req(`/properties/${propId}`, {
      method: 'PUT',
      token: riyaToken,
      body: { societyName: '   ' },
    });
    assert.equal(emptyEdit.status, 400);

    const editedProp = await req(`/properties/${propId}`, {
      method: 'PUT',
      token: riyaToken,
      body: { monthlyRent: 17500, blockNumber: 'Block D' },
    });
    assert.equal(editedProp.status, 200);
    assert.equal(editedProp.data.property.societyName, 'M3M Marina');
    assert.equal(editedProp.data.property.blockNumber, 'Block D');

    // Search rooms by newly added society name
    const societySearch = await req('/properties?societyName=m3m marina');
    assert.equal(societySearch.status, 200);
    assert.ok(societySearch.data.properties.some((p) => p._id === propId));

    // 7b. GPS Enable, Real Haversine Distance, Privacy, & Missing Coordinate Fallbacks
    // Case A: Viewer has NO GPS (permission denied / omitted) -> "Enable location to see distance"
    const noGpsDiscover = await req('/matches/discover?city=Bengaluru');
    assert.equal(noGpsDiscover.status, 200);
    assert.equal(
      noGpsDiscover.data.flatmates[0].distanceInfo.label,
      'Enable location to see distance'
    );

    // Case B: Enable GPS for Riya -> saves latitude, longitude, locationAccuracy, lastLocationUpdatedAt
    const gpsSave = await req('/users/location', {
      method: 'PUT',
      token: riyaToken,
      body: {
        latitude: 12.9200,
        longitude: 77.6300,
        locationAccuracy: 18,
        city: 'Bengaluru',
        state: 'Karnataka',
      },
    });
    assert.equal(gpsSave.status, 200);
    assert.equal(gpsSave.data.user.latitude, 12.92);
    assert.equal(gpsSave.data.user.locationAccuracy, 18);
    assert.ok(gpsSave.data.user.lastLocationUpdatedAt);

    // Case C: Logged-in viewer with GPS sees real Haversine km for users with GPS & "Distance unavailable" for users without GPS
    const gpsDiscover = await req('/matches/discover?city=Bengaluru&sort=society_priority', {
      token: riyaToken,
    });
    assert.equal(gpsDiscover.status, 200);
    const aaravCard = gpsDiscover.data.flatmates.find((f) => f.fullName === 'Aarav Sharma');
    const meeraCard = gpsDiscover.data.flatmates.find((f) => f.fullName === 'Meera Joshi');
    assert.equal(aaravCard.latitude, undefined, 'Never expose roommate GPS coordinates publicly');
    assert.equal(aaravCard.longitude, undefined);
    assert.equal(aaravCard.distanceInfo.status, 'ok');
    assert.match(aaravCard.distanceInfo.label, /^\d+\.\d km away$/);
    assert.equal(meeraCard.distanceInfo.status, 'target_location_missing');
    assert.equal(meeraCard.distanceInfo.label, 'Distance unavailable');

    // Case D: Nearby Societies 2dsphere $nearSphere Discovery (1 / 3 / 5 / 10 / 20 km) & Society Counts
    const nearbySoc1 = await req('/societies/nearby?lat=12.9200&lng=77.6300&radiusKm=1', {
      token: riyaToken,
    });
    assert.equal(nearbySoc1.status, 200);
    assert.equal(nearbySoc1.data.hasCoordinates, true);

    const nearbySoc3 = await req('/societies/nearby?lat=12.9200&lng=77.6300&radiusKm=3', {
      token: riyaToken,
    });
    assert.equal(nearbySoc3.status, 200);

    const nearbySoc5 = await req('/societies/nearby?lat=12.9200&lng=77.6300&radiusKm=5', {
      token: riyaToken,
    });
    assert.equal(nearbySoc5.status, 200);
    assert.equal(nearbySoc5.data.hasCoordinates, true);
    assert.ok(nearbySoc5.data.societies.length >= 1, 'Expected verified Bengaluru societies near HSR/Bellandur');
    assert.ok(typeof nearbySoc5.data.societies[0].distanceKm === 'number');
    assert.ok(typeof nearbySoc5.data.societies[0].availableRoommatesCount === 'number');
    assert.ok(typeof nearbySoc5.data.societies[0].lookingForRoommateCount === 'number');
    assert.ok(nearbySoc5.data.societies.length >= nearbySoc3.data.societies.length);
    assert.ok(nearbySoc3.data.societies.length >= nearbySoc1.data.societies.length);

    const nearbySoc20 = await req('/societies/nearby?lat=12.9200&lng=77.6300&radiusKm=20', {
      token: riyaToken,
    });
    assert.equal(nearbySoc20.status, 200);
    assert.ok(nearbySoc20.data.societies.length >= nearbySoc5.data.societies.length);

    const nearbyScopeDiscover = await req(
      '/matches/discover?city=Bengaluru&societyScope=nearby_societies&radiusKm=20',
      { token: riyaToken }
    );
    assert.equal(nearbyScopeDiscover.status, 200);
    assert.ok(nearbyScopeDiscover.data.flatmates.length >= 1);
    assert.ok(nearbyScopeDiscover.data.flatmates.every((f) => f.locationMatch.priorityTier <= 3));
    assert.ok(nearbyScopeDiscover.data.flatmates.some((f) => f.locationMatch.priorityTier === 3));

    // Case E: Live 5-Section Dashboard Endpoint
    const dashRes = await req('/matches/dashboard?lat=12.9200&lng=77.6300&radiusKm=10', {
      token: riyaToken,
    });
    assert.equal(dashRes.status, 200);
    assert.ok(Array.isArray(dashRes.data.recommendedRoommates));
    assert.ok(Array.isArray(dashRes.data.sameSocietyRoommates));
    assert.ok(Array.isArray(dashRes.data.nearbySocieties));
    assert.ok(Array.isArray(dashRes.data.nearbyRoomTransfers));
    assert.ok(Array.isArray(dashRes.data.recentListings));
    assert.equal(dashRes.data.hasGps, true);

    // Case F: User-submitted society stays 'pending' (never fake verified) until admin approves
    const submitSoc = await req('/societies', {
      method: 'POST',
      token: riyaToken,
      body: {
        societyName: 'Salarpuria Greenage',
        city: 'Bengaluru',
        sector: 'Bommanahalli',
        state: 'Karnataka',
        blocks: ['Tower A', 'Tower B'],
        latitude: 12.9051,
        longitude: 77.6245,
      },
    });
    assert.equal(submitSoc.status, 201);
    assert.equal(submitSoc.data.society.verificationStatus, 'pending');
    const submittedSocId = submitSoc.data.society._id;

    // 8. Real-time Socket.IO messaging + Property Share
    const aaravSocket = ioClient(socketUrl, { auth: { token: aaravToken } });
    await new Promise((resolve) => aaravSocket.on('connect', resolve));
    aaravSocket.emit('conversation:join', convId);

    const receivedPromise = new Promise((resolve) => {
      aaravSocket.once('message:new', (payload) => resolve(payload));
    });

    const sendShareMsg = await req(`/messages/conversations/${convId}/messages`, {
      method: 'POST',
      token: riyaToken,
      body: {
        type: 'property_share',
        sharedPropertyId: propId,
        text: 'Check out this flat in Indiranagar!',
      },
    });
    assert.equal(sendShareMsg.status, 201);

    const socketPayload = await receivedPromise;
    assert.equal(socketPayload.conversationId, convId);
    assert.equal(socketPayload.message.type, 'property_share');
    assert.equal(socketPayload.message.sharedProperty._id, propId);
    aaravSocket.disconnect();

    // 9. Report & Admin Moderation
    const reportRes = await req('/reports', {
      method: 'POST',
      token: riyaToken,
      body: {
        targetType: 'property',
        targetId: propId,
        reason: 'Test moderation check',
      },
    });
    assert.equal(reportRes.status, 201);

    const adminLogin = await req('/auth/login', {
      method: 'POST',
      body: { email: 'admin@roomixa.in', password: 'Admin@123' },
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;

    const adminStats = await req('/admin/stats', { token: adminToken });
    assert.equal(adminStats.status, 200);
    assert.ok(adminStats.data.stats.totalUsers >= 11);
    assert.ok(typeof adminStats.data.stats.studentsCount === 'number');
    assert.ok(typeof adminStats.data.stats.workingProfessionalsCount === 'number');
    assert.ok(Array.isArray(adminStats.data.stats.societyDemand));
    assert.ok(Array.isArray(adminStats.data.stats.societyListings));

    const modReport = await req(`/admin/reports/${reportRes.data.report._id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'dismissed', adminNotes: 'Verified valid listing' },
    });
    assert.equal(modReport.status, 200);
    assert.equal(modReport.data.report.status, 'dismissed');

    const verifySoc = await req(`/admin/societies/${submittedSocId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { verificationStatus: 'verified' },
    });
    assert.equal(verifySoc.status, 200);
    assert.equal(verifySoc.data.society.verificationStatus, 'verified');

    // 9b. Saved Search + Alert Trigger + Duplicate Listing Detection + 7-Stage Transfer Workflow + Society Intelligence
    const savedSearchRes = await req('/alerts/saved-searches', {
      method: 'POST',
      token: aaravToken,
      body: {
        name: 'Delhi NCR Budget Room',
        targetType: 'room_transfer',
        city: 'Delhi NCR',
        budgetMax: 20000,
      },
    });
    assert.equal(savedSearchRes.status, 201);

    // Duplicate listing check (same user, same society/block/rent -> 409)
    const dupProp = await req('/properties', {
      method: 'POST',
      token: riyaToken,
      body: {
        title: 'Duplicate Room Transfer Attempt',
        description: 'Duplicate listing test',
        propertyType: '2BHK',
        monthlyRent: 17500,
        securityDeposit: 40000,
        city: 'Delhi NCR',
        sector: 'Sector 69',
        societyName: 'M3M Marina',
        blockNumber: 'Block D',
      },
    });
    assert.equal(dupProp.status, 409);

    // Create a fresh matching room transfer in Delhi NCR -> triggers saved search alert for Aarav
    const alertProp = await req('/properties', {
      method: 'POST',
      token: riyaToken,
      body: {
        title: 'Room Transfer Alert Trigger Listing',
        description: 'Verified room near Sector 69',
        propertyType: '2BHK',
        monthlyRent: 15000,
        securityDeposit: 30000,
        city: 'Delhi NCR',
        sector: 'Sector 69',
        societyName: 'M3M Marina',
        blockNumber: 'Block E',
        availableImmediately: true,
      },
    });
    assert.equal(alertProp.status, 201);
    const alertPropId = alertProp.data.property._id;

    await new Promise((r) => setTimeout(r, 150));
    const aaravNotifs = await req('/alerts/notifications', { token: aaravToken });
    assert.equal(aaravNotifs.status, 200);
    assert.ok(aaravNotifs.data.notifications.some((n) => n.type === 'saved_search_match'));

    // 7-Stage Room Transfer Workflow & Strict Owner Approval Safeguard
    const enqRes = await req(`/properties/${alertPropId}/enquire`, {
      method: 'POST',
      token: aaravToken,
    });
    assert.equal(enqRes.status, 200);
    assert.equal(enqRes.data.property.transferStage, 'enquiry_received');

    // Attempt premature handover BEFORE owner_approval_confirmed -> MUST fail with 400
    const prematureHandover = await req(`/properties/${alertPropId}/workflow`, {
      method: 'PATCH',
      token: riyaToken,
      body: { stage: 'handover_completed' },
    });
    assert.equal(prematureHandover.status, 400);

    const ownerApprove = await req(`/properties/${alertPropId}/workflow`, {
      method: 'PATCH',
      token: riyaToken,
      body: { stage: 'owner_approval_confirmed', note: 'Owner approved via WhatsApp & agreement' },
    });
    assert.equal(ownerApprove.status, 200);
    assert.ok(ownerApprove.data.property.ownerApprovalConfirmedAt);

    const handoverRes = await req(`/properties/${alertPropId}/workflow`, {
      method: 'PATCH',
      token: riyaToken,
      body: { stage: 'handover_completed' },
    });
    assert.equal(handoverRes.status, 200);

    const transferredRes = await req(`/properties/${alertPropId}/workflow`, {
      method: 'PATCH',
      token: riyaToken,
      body: { stage: 'listing_transferred' },
    });
    assert.equal(transferredRes.status, 200);
    assert.equal(transferredRes.data.property.status, 'transferred');

    // Renew original listing (+30 days)
    const renewRes = await req(`/properties/${propId}/renew`, {
      method: 'POST',
      token: riyaToken,
      body: { days: 30 },
    });
    assert.equal(renewRes.status, 200);

    // Society Intelligence Page API
    const socIntel = await req('/societies/purvavantage?profession=Working%20Professional');
    assert.equal(socIntel.status, 200);
    assert.equal(socIntel.data.society.societyName, 'Purva Vantage');
    assert.equal(socIntel.data.analytics.hasEnoughRentData, false, 'Do not fabricate average rent with <2 active listings');

    // Verify Admin Analytics counts successful transfer!
    const updatedAdminStats = await req('/admin/stats', { token: adminToken });
    assert.ok(updatedAdminStats.data.stats.successfulTransfers >= 1);

    // 10. Mobile OTP Login + Student Room Transfer Filters + Save Property
    const otpReq = await req('/auth/otp/request', {
      method: 'POST',
      body: { phone: '9876501234' },
    });
    assert.equal(otpReq.status, 200);
    assert.ok(otpReq.data.devOtp);

    const otpVerify = await req('/auth/otp/verify', {
      method: 'POST',
      body: { phone: '9876501234', otp: otpReq.data.devOtp },
    });
    assert.equal(otpVerify.status, 200);
    assert.ok(otpVerify.data.token);

    const transferQuery = await req('/properties?category=room_transfer&college=IIT');
    assert.equal(transferQuery.status, 200);
    assert.ok(transferQuery.data.properties.length >= 1);

    const saveProp = await req(`/users/save-property/${propId}`, {
      method: 'POST',
      token: otpVerify.data.token,
    });
    assert.equal(saveProp.status, 200);
    assert.equal(saveProp.data.isSaved, true);

    // 11. Phase 2: Student collegeLocation + Logout + Permanent Account & Data Deletion
    const otpToken = otpVerify.data.token;
    const stuOnboard = await req('/users/profile', {
      method: 'PUT',
      token: otpToken,
      body: {
        professionStatus: 'Student',
        college: 'IIT Delhi',
        course: 'B.Tech',
        yearOfStudy: '3rd Year',
        collegeLocation: 'Hauz Khas, New Delhi',
        city: 'New Delhi',
        sector: 'Hauz Khas',
        onboardingCompleted: true,
      },
    });
    assert.equal(stuOnboard.status, 200);
    assert.equal(stuOnboard.data.user.collegeLocation, 'Hauz Khas, New Delhi');

    const logoutRes = await req('/auth/logout', { method: 'POST', token: otpToken });
    assert.equal(logoutRes.status, 200);

    const badDelete = await req('/users/me', {
      method: 'DELETE',
      token: otpToken,
      body: { confirm: 'NO' },
    });
    assert.equal(badDelete.status, 400);

    const delRes = await req('/users/me', {
      method: 'DELETE',
      token: otpToken,
      body: { confirm: 'DELETE' },
    });
    assert.equal(delRes.status, 200);

    const postDeleteMe = await req('/auth/me', { token: otpToken });
    assert.equal(postDeleteMe.status, 401);

    // 12. Phase 4: Configurable Compatibility Weights & Smart Matching UI Filters (company, profession, userIntent)
    assert.deepEqual(topMatch.compatibility.weights, {
      budget: 25,
      location: 25,
      lifestyle: 20,
      professionSchedule: 15,
      roomPreferences: 15,
    });

    const normalizedWeights = resolveCompatibilityWeights({
      budget: 50,
      location: 30,
      lifestyle: 10,
      professionSchedule: 5,
      roomPreferences: 5,
    });
    assert.equal(
      Object.values(normalizedWeights).reduce((acc, v) => acc + v, 0),
      100
    );
    const customCompat = calculateCompatibility(
      {
        onboardingCompleted: true,
        city: 'Bengaluru',
        budgetMin: 10000,
        budgetMax: 15000,
        professionStatus: 'Working Professional',
        foodPreference: 'Vegetarian',
      },
      {
        onboardingCompleted: true,
        city: 'Bengaluru',
        budgetMin: 10000,
        budgetMax: 15000,
        professionStatus: 'Working Professional',
        foodPreference: 'Vegetarian',
      },
      { budget: 50, location: 30, lifestyle: 10, professionSchedule: 5, roomPreferences: 5 }
    );
    assert.equal(customCompat.hasSufficientData, true);
    assert.equal(customCompat.breakdown.budget, 50);

    const wpRes = await req('/matches/discover?profession=Working%20Professional&userIntent=need_roommate');
    assert.equal(wpRes.status, 200);
    assert.ok(wpRes.data.flatmates.every((f) => f.professionStatus === 'Working Professional'));
    const wpWithCompany = wpRes.data.flatmates.find((f) => f.company);
    if (wpWithCompany) {
      const compRes = await req(
        `/matches/discover?company=${encodeURIComponent(wpWithCompany.company)}`
      );
      assert.equal(compRes.status, 200);
      assert.ok(compRes.data.flatmates.some((f) => f._id === wpWithCompany._id));
    }

    // 13. Phase 5: Complete Room Transfer Lifecycle (draft, pending_verification, reserved, rejected, ownerApprovalStatus)
    const draftRes = await req('/properties', {
      method: 'POST',
      token: riyaToken,
      body: {
        title: 'Phase 5 Draft Room Transfer',
        description: 'Testing draft, reserved, rejected, and ownerApprovalStatus lifecycle.',
        propertyType: '2BHK',
        monthlyRent: 16500,
        securityDeposit: 30000,
        city: 'Delhi NCR',
        sector: 'Sector 69',
        societyName: 'M3M Marina',
        blockNumber: 'Block F',
        status: 'draft',
      },
    });
    assert.equal(draftRes.status, 201);
    const draftId = draftRes.data.property._id;
    assert.equal(draftRes.data.property.status, 'draft');
    assert.equal(draftRes.data.property.ownerApprovalStatus, 'not_requested');

    const otherViewDraft = await req(`/properties/${draftId}`, { token: aaravToken });
    assert.equal(otherViewDraft.status, 404, 'Draft listing must stay private to owner/admin');

    const badDirectTransfer = await req(`/properties/${draftId}`, {
      method: 'PUT',
      token: riyaToken,
      body: { status: 'transferred' },
    });
    assert.equal(badDirectTransfer.status, 400, 'Direct transferred status shortcut must be blocked');

    const publishDraft = await req(`/properties/${draftId}`, {
      method: 'PUT',
      token: riyaToken,
      body: { status: 'available' },
    });
    assert.equal(publishDraft.status, 200);
    assert.equal(publishDraft.data.property.status, 'available');

    const pendingWorkflow = await req(`/properties/${draftId}/workflow`, {
      method: 'PATCH',
      token: riyaToken,
      body: { stage: 'owner_approval_pending', candidateId: aaravLogin.data.user._id, markReserved: true },
    });
    assert.equal(pendingWorkflow.status, 200);
    assert.equal(pendingWorkflow.data.property.status, 'reserved');
    assert.equal(pendingWorkflow.data.property.ownerApprovalStatus, 'pending');

    const ownerDecline = await req(`/properties/${draftId}/workflow`, {
      method: 'PATCH',
      token: riyaToken,
      body: { ownerApprovalDecision: 'rejected', note: 'Owner preferred long-term lease' },
    });
    assert.equal(ownerDecline.status, 200);
    assert.equal(ownerDecline.data.property.ownerApprovalStatus, 'rejected');
    assert.equal(ownerDecline.data.property.status, 'available');

    const adminReject = await req(`/admin/properties/${draftId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'rejected', moderationNote: 'Missing room proof photos' },
    });
    assert.equal(adminReject.status, 200);
    assert.equal(adminReject.data.property.status, 'rejected');
    assert.equal(adminReject.data.property.moderationNote, 'Missing room proof photos');

    const otherViewRejected = await req(`/properties/${draftId}`, { token: aaravToken });
    assert.equal(otherViewRejected.status, 404);

    const adminApprove = await req(`/admin/properties/${draftId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'available', isVerifiedProperty: true, moderationNote: '' },
    });
    assert.equal(adminApprove.status, 200);
    assert.equal(adminApprove.data.property.status, 'available');
    assert.equal(adminApprove.data.property.isVerifiedProperty, true);

    // 14. Phase 6: Saved Searches & Alert Notifications (listing_approved, listing_rejected, read tracking)
    const riyaNotifs = await req('/alerts/notifications', { token: riyaToken });
    assert.equal(riyaNotifs.status, 200);
    const rejectedNotif = riyaNotifs.data.notifications.find((n) => n.type === 'listing_rejected');
    const approvedNotif = riyaNotifs.data.notifications.find((n) => n.type === 'listing_approved');
    assert.ok(rejectedNotif, 'Owner must receive listing_rejected notification');
    assert.ok(approvedNotif, 'Owner must receive listing_approved notification');

    const markOneRead = await req('/alerts/notifications/read', {
      method: 'PATCH',
      token: riyaToken,
      body: { id: approvedNotif._id },
    });
    assert.equal(markOneRead.status, 200);
    assert.ok(markOneRead.data.unreadCount < riyaNotifs.data.unreadCount);

    const markAllRead = await req('/alerts/notifications/read', {
      method: 'PATCH',
      token: riyaToken,
      body: {},
    });
    assert.equal(markAllRead.status, 200);
    assert.equal(markAllRead.data.unreadCount, 0);

    // 15. Phase 7: VerificationRequest queue, AdminLog audit trail, & Society Coordinate Editor
    const verReq = await req('/users/verification-request', {
      method: 'POST',
      token: riyaToken,
      body: {
        studentIdNumber: 'IITD-2026-991',
        verificationNote: 'College student ID check',
      },
    });
    assert.equal(verReq.status, 200);
    assert.equal(verReq.data.user.verificationStatus, 'pending');

    const adminVers = await req('/admin/verifications?status=pending', { token: adminToken });
    assert.equal(adminVers.status, 200);
    const riyaVerItem = adminVers.data.requests.find(
      (r) => r.studentIdNumber === 'IITD-2026-991'
    );
    assert.ok(riyaVerItem, 'Submitted VerificationRequest should appear in admin queue');

    const approveVer = await req(`/admin/verifications/${riyaVerItem._id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'approved', adminNote: 'Verified ID card' },
    });
    assert.equal(approveVer.status, 200);
    assert.equal(approveVer.data.request.status, 'approved');
    assert.equal(approveVer.data.request.user.verificationStatus, 'verified');

    const badCoordEdit = await req(`/admin/societies/${submittedSocId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { latitude: 200, longitude: 77.6 },
    });
    assert.equal(badCoordEdit.status, 400, 'Invalid coordinates must be rejected');

    const coordEdit = await req(`/admin/societies/${submittedSocId}`, {
      method: 'PATCH',
      token: adminToken,
      body: { latitude: 12.9062, longitude: 77.6251, sector: 'Bommanahalli Phase 1' },
    });
    assert.equal(coordEdit.status, 200);
    assert.equal(coordEdit.data.society.latitude, 12.9062);
    assert.equal(coordEdit.data.society.sector, 'Bommanahalli Phase 1');

    const logsRes = await req('/admin/logs', { token: adminToken });
    assert.equal(logsRes.status, 200);
    assert.ok(logsRes.data.logs.some((l) => l.action === 'verification_approved'));
    assert.ok(logsRes.data.logs.some((l) => l.action === 'moderate_society'));

    // 16. Phase 8 & Prod Audit: /health & /api/health metadata + idempotent SIGINT/SIGTERM graceful shutdown
    const rootHealthRes = await fetch(`${socketUrl}/health`);
    const rootHealthData = await rootHealthRes.json();
    assert.equal(rootHealthRes.status, 200);
    assert.equal(rootHealthData.dbState, 'connected');
    assert.equal(typeof rootHealthData.uptimeSeconds, 'number');

    const healthAfter = await req('/health');
    assert.equal(healthAfter.status, 200);
    assert.equal(healthAfter.data.dbState, 'connected');
    assert.equal(typeof healthAfter.data.uptimeSeconds, 'number');

    let ioClosed = false;
    let serverClosed = false;
    let dbDisconnected = 0;
    let exitCode = null;
    const shutdownFn = registerGracefulShutdown(
      { close: (cb) => { serverClosed = true; cb(); } },
      { close: (cb) => { ioClosed = true; cb(); } },
      {
        attachSignals: false,
        disconnect: async () => { dbDisconnected += 1; },
        onExit: (code) => { exitCode = code; },
      }
    );
    await shutdownFn('SIGTERM');
    await shutdownFn('SIGINT'); // Idempotent on duplicate signal
    assert.equal(ioClosed, true);
    assert.equal(serverClosed, true);
    assert.equal(dbDisconnected, 1);
    assert.equal(exitCode, 0);

    console.log('ALL E2E CHECKS PASSED:', {
      users: adminStats.data.stats.totalUsers,
      activeListings: adminStats.data.stats.activeListings,
      topMatchScore: topMatch.compatibility.score,
      socketDeliveredPropertyShare: true,
      otpLoginVerified: true,
      roomTransfersMatched: transferQuery.data.properties.length,
    });
  } finally {
    io.close();
    server.close();
    await disconnectDB();
  }
}

runTests().catch((err) => {
  console.error('E2E VERIFICATION FAILED:', err);
  process.exit(1);
});
