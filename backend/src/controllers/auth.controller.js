import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { Connection } from '../models/Connection.js';
import { Conversation } from '../models/Conversation.js';
import { env } from '../config/env.js';
import { signToken } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../middleware/errorHandler.js';
import { sanitizeSelfUser } from '../utils/sanitize.js';
import { sendEmail } from '../utils/email.js';

const googleClient = env.googleClientId ? new OAuth2Client(env.googleClientId) : null;

function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, college } = req.body;

  if (!fullName || !fullName.trim()) {
    throw new AppError('Full name is required.', 400);
  }
  if (!password || password.length < 6) {
    throw new AppError('Password must be at least 6 characters.', 400);
  }

  const normalizedEmail = email ? String(email).trim().toLowerCase() : '';
  const normalizedPhone = phone ? normalizeIndianPhone(phone) : null;
  const cleanCollege = college ? String(college).trim() : '';

  if (!normalizedEmail && !phone) {
    throw new AppError('Please provide an email address or a 10-digit phone number.', 400);
  }
  if (normalizedEmail && !/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
    throw new AppError('Please provide a valid email address.', 400);
  }
  if (phone && !normalizedPhone) {
    throw new AppError('Please provide a valid 10-digit Indian mobile number.', 400);
  }

  if (normalizedEmail) {
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      throw new AppError('An account with this email already exists.', 409);
    }
  }
  if (normalizedPhone) {
    const existingPhone = await User.findOne({ phone: normalizedPhone });
    if (existingPhone) {
      throw new AppError('An account with this phone number already exists.', 409);
    }
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const rawVerifyToken = normalizedEmail ? crypto.randomBytes(24).toString('hex') : '';

  const user = await User.create({
    fullName: fullName.trim(),
    ...(normalizedEmail ? { email: normalizedEmail } : {}),
    ...(normalizedPhone ? { phone: normalizedPhone } : {}),
    ...(cleanCollege
      ? {
          professionStatus: 'Student',
          college: cleanCollege,
          organization: cleanCollege,
        }
      : {}),
    passwordHash,
    ...(rawVerifyToken
      ? {
          emailVerifyToken: hashToken(rawVerifyToken),
          emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        }
      : {}),
    isEmailVerified: false,
    onboardingCompleted: false,
  });

  if (normalizedEmail && rawVerifyToken) {
    const verifyUrl = `${env.clientUrl}/verify-email/${rawVerifyToken}`;
    await sendEmail({
      to: normalizedEmail,
      subject: 'Verify your ROOMIXA email',
      text: `Welcome to ROOMIXA! Verify your email by opening: ${verifyUrl}`,
      html: `<p>Welcome to <strong>ROOMIXA</strong>!</p><p><a href="${verifyUrl}">Click here to verify your email</a></p>`,
    });
  }

  const token = signToken(user);
  const selfUser = await User.findById(user._id).select('+email +phone +savedProfiles +blockedUsers');

  res.status(201).json({
    success: true,
    token,
    user: sanitizeSelfUser(selfUser),
    ...(rawVerifyToken && env.nodeEnv !== 'production' ? { devVerificationToken: rawVerifyToken } : {}),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, email, phone, password } = req.body;
  const rawIdentifier = String(identifier || email || phone || '').trim();

  if (!rawIdentifier || !password) {
    throw new AppError('Phone number / email and password are required.', 400);
  }

  let query;
  if (rawIdentifier.includes('@')) {
    query = { email: rawIdentifier.toLowerCase() };
  } else {
    const normalizedPhone = normalizeIndianPhone(rawIdentifier);
    if (!normalizedPhone) {
      throw new AppError('Enter a valid 10-digit mobile number or email address.', 400);
    }
    query = { phone: normalizedPhone };
  }

  const user = await User.findOne(query).select(
    '+email +phone +passwordHash +savedProfiles +blockedUsers +verificationNote'
  );

  if (!user || !user.passwordHash) {
    throw new AppError('Invalid credentials.', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid credentials.', 401);
  }

  if (user.accountStatus === 'suspended') {
    throw new AppError('Your account has been suspended. Contact support.', 403);
  }

  user.lastActiveAt = new Date();
  await user.save();

  const token = signToken(user);

  res.json({
    success: true,
    token,
    user: sanitizeSelfUser(user),
  });
});

/**
 * Shared social sign-in resolver for Google (Gmail) and Facebook OAuth.
 */
async function findOrCreateSocialUser({
  providerField,
  providerId,
  email,
  fullName,
  avatar,
  emailVerified,
}) {
  const normalizedEmail = email ? email.trim().toLowerCase() : '';
  const orConditions = [{ [providerField]: providerId }];
  if (normalizedEmail) {
    orConditions.push({ email: normalizedEmail });
  }

  let user = await User.findOne({ $or: orConditions }).select(
    `+email +googleId +facebookId +savedProfiles +blockedUsers +verificationNote`
  );

  if (!user) {
    user = await User.create({
      fullName: fullName || (normalizedEmail ? normalizedEmail.split('@')[0] : 'ROOMIXA User'),
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      [providerField]: providerId,
      avatar: avatar || '',
      isEmailVerified: Boolean(normalizedEmail && emailVerified),
      onboardingCompleted: false,
    });
    user = await User.findById(user._id).select(
      '+email +savedProfiles +blockedUsers +verificationNote'
    );
  } else {
    if (user.accountStatus === 'suspended') {
      throw new AppError('Your account has been suspended.', 403);
    }
    if (!user[providerField]) user[providerField] = providerId;
    if (!user.email && normalizedEmail) user.email = normalizedEmail;
    if (emailVerified && !user.isEmailVerified) user.isEmailVerified = true;
    if (!user.avatar && avatar) user.avatar = avatar;
    user.lastActiveAt = new Date();
    await user.save();
  }

  return user;
}

export const googleAuth = asyncHandler(async (req, res) => {
  const { credential, accessToken } = req.body;

  if (!env.googleClientId) {
    throw new AppError(
      'Google Sign-In is not configured on the server. Add GOOGLE_CLIENT_ID to Render Environment.',
      503
    );
  }

  if (!credential && !accessToken) {
    throw new AppError('Google ID token credential or access token is required.', 400);
  }

  let googleId;
  let email;
  let name;
  let picture;
  let emailVerified = false;

  if (credential && googleClient) {
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: env.googleClientId,
      });
      const payload = ticket.getPayload();
      googleId = payload.sub;
      email = payload.email;
      name = payload.name;
      picture = payload.picture;
      emailVerified = Boolean(payload.email_verified);
    } catch {
      throw new AppError('Invalid Google authentication token.', 401);
    }
  } else {
    try {
      const tokenInfoRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(accessToken)}`
      );
      const tokenInfo = await tokenInfoRes.json();
      if (!tokenInfoRes.ok || tokenInfo.aud !== env.googleClientId) {
        throw new AppError('Google access token could not be verified for this app.', 401);
      }

      const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const profile = await profileRes.json();
      if (!profileRes.ok || !profile.sub) {
        throw new AppError('Could not fetch Google profile.', 401);
      }

      googleId = profile.sub;
      email = profile.email;
      name = profile.name;
      picture = profile.picture;
      emailVerified = Boolean(profile.email_verified);
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError('Invalid Google access token.', 401);
    }
  }

  if (!email) {
    throw new AppError('Google account did not return an email address.', 400);
  }

  const user = await findOrCreateSocialUser({
    providerField: 'googleId',
    providerId: googleId,
    email,
    fullName: name,
    avatar: picture,
    emailVerified,
  });

  const token = signToken(user);

  res.json({
    success: true,
    token,
    user: sanitizeSelfUser(user),
  });
});

export const facebookAuth = asyncHandler(async (req, res) => {
  const { accessToken } = req.body;

  if (!env.facebookAppId || !env.facebookAppSecret) {
    throw new AppError(
      'Facebook Login is not configured on the server. Add FACEBOOK_APP_ID and FACEBOOK_APP_SECRET to Render Environment.',
      503
    );
  }

  if (!accessToken) {
    throw new AppError('Facebook access token is required.', 400);
  }

  try {
    const appAccessToken = `${env.facebookAppId}|${env.facebookAppSecret}`;
    const debugRes = await fetch(
      `https://graph.facebook.com/debug_token?input_token=${encodeURIComponent(
        accessToken
      )}&access_token=${encodeURIComponent(appAccessToken)}`
    );
    const debugJson = await debugRes.json();

    if (
      !debugRes.ok ||
      !debugJson?.data?.is_valid ||
      String(debugJson.data.app_id) !== String(env.facebookAppId)
    ) {
      throw new AppError('Invalid Facebook authentication token.', 401);
    }

    const profileRes = await fetch(
      `https://graph.facebook.com/me?fields=id,name,email,picture.type(large)&access_token=${encodeURIComponent(
        accessToken
      )}`
    );
    const profile = await profileRes.json();
    if (!profileRes.ok || !profile.id) {
      throw new AppError('Could not fetch Facebook profile.', 401);
    }

    const user = await findOrCreateSocialUser({
      providerField: 'facebookId',
      providerId: String(profile.id),
      email: profile.email || '',
      fullName: profile.name || 'Facebook User',
      avatar: profile.picture?.data?.url || '',
      emailVerified: Boolean(profile.email),
    });

    const token = signToken(user);

    res.json({
      success: true,
      token,
      user: sanitizeSelfUser(user),
    });
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError('Facebook authentication failed.', 401);
  }
});

export const getMe = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const [pendingIncoming, conversations] = await Promise.all([
    Connection.countDocuments({ recipient: userId, status: 'pending' }),
    Conversation.find({ participants: userId }).select('unreadCounts'),
  ]);

  let unreadMessages = 0;
  for (const conv of conversations) {
    unreadMessages += conv.unreadCounts?.get(userId.toString()) || 0;
  }

  res.json({
    success: true,
    user: sanitizeSelfUser(req.user),
    badges: {
      pendingConnections: pendingIncoming,
      unreadMessages,
    },
  });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const rawToken = req.params.token || req.body.token;
  if (!rawToken) {
    throw new AppError('Verification token is required.', 400);
  }

  const hashed = hashToken(rawToken);
  const user = await User.findOne({
    emailVerifyToken: hashed,
    emailVerifyExpires: { $gt: new Date() },
  }).select('+email +emailVerifyToken +emailVerifyExpires');

  if (!user) {
    throw new AppError('Verification link is invalid or has expired.', 400);
  }

  user.isEmailVerified = true;
  user.emailVerifyToken = undefined;
  user.emailVerifyExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Email verified successfully.',
  });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+email +emailVerifyToken +emailVerifyExpires');

  if (user.isEmailVerified) {
    return res.json({
      success: true,
      message: 'Your email is already verified.',
    });
  }

  const rawVerifyToken = crypto.randomBytes(24).toString('hex');
  user.emailVerifyToken = hashToken(rawVerifyToken);
  user.emailVerifyExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await user.save();

  const verifyUrl = `${env.clientUrl}/verify-email/${rawVerifyToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Verify your ROOMIXA email',
    text: `Verify your ROOMIXA email: ${verifyUrl}`,
    html: `<p><a href="${verifyUrl}">Verify your ROOMIXA email</a></p>`,
  });

  res.json({
    success: true,
    message: 'Verification email dispatched.',
    ...(env.nodeEnv !== 'production' ? { devVerificationToken: rawVerifyToken } : {}),
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    throw new AppError('Email is required.', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+email +resetPasswordToken +resetPasswordExpires'
  );

  if (!user) {
    return res.json({
      success: true,
      message: 'If an account exists with this email, a reset link has been sent.',
    });
  }

  const rawResetToken = crypto.randomBytes(24).toString('hex');
  user.resetPasswordToken = hashToken(rawResetToken);
  user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  const resetUrl = `${env.clientUrl}/reset-password/${rawResetToken}`;
  await sendEmail({
    to: user.email,
    subject: 'Reset your ROOMIXA password',
    text: `Reset your ROOMIXA password within 1 hour: ${resetUrl}`,
    html: `<p>You requested a password reset. <a href="${resetUrl}">Reset Password</a></p>`,
  });

  res.json({
    success: true,
    message: 'If an account exists with this email, a reset link has been sent.',
    ...(env.nodeEnv !== 'production' ? { devResetToken: rawResetToken } : {}),
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) {
    throw new AppError('Reset token and new password are required.', 400);
  }
  if (password.length < 6) {
    throw new AppError('Password must be at least 6 characters.', 400);
  }

  const hashed = hashToken(token);
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+passwordHash +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new AppError('Password reset link is invalid or has expired.', 400);
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password has been reset successfully. You can now log in.',
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters.', 400);
  }

  const user = await User.findById(req.user._id).select('+passwordHash');
  if (user.passwordHash) {
    if (!currentPassword) {
      throw new AppError('Current password is required.', 400);
    }
    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      throw new AppError('Current password is incorrect.', 400);
    }
  }

  user.passwordHash = await bcrypt.hash(newPassword, 12);
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully.',
  });
});

function normalizeIndianPhone(raw = '') {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+${digits}`;
  }
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  return null;
}

export const requestOtp = asyncHandler(async (req, res) => {
  if (env.nodeEnv === 'production' && !process.env.SMS_PROVIDER_API_KEY) {
    throw new AppError(
      'Mobile SMS OTP is disabled in production to avoid paid SMS fees. Please use Email/Password or Google Sign-In.',
      501
    );
  }
  const phone = normalizeIndianPhone(req.body.phone);
  if (!phone) {
    throw new AppError('Please enter a valid 10-digit Indian mobile number.', 400);
  }

  const otp = String(Math.floor(10000 + Math.random() * 90000)); // 5-digit OTP
  const otpHash = hashToken(`${phone}:${otp}`);
  const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

  let user = await User.findOne({ phone }).select('+phone +otpCodeHash +otpExpires');
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    user = await User.create({
      fullName: `ROOMIXA Member ${phone.slice(-4)}`,
      phone,
      otpCodeHash: otpHash,
      otpExpires,
      onboardingCompleted: false,
    });
  } else {
    if (user.accountStatus === 'suspended') {
      throw new AppError('Your account has been suspended.', 403);
    }
    user.otpCodeHash = otpHash;
    user.otpExpires = otpExpires;
    await user.save();
  }

  console.log(`\n[SMS OTP Preview] Mobile: ${phone} | OTP: ${otp}\n`);

  res.json({
    success: true,
    message: `5-digit OTP sent to ${phone}`,
    phone,
    isNewUser,
    ...(env.nodeEnv !== 'production' ? { devOtp: otp } : {}),
  });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const phone = normalizeIndianPhone(req.body.phone);
  const otp = String(req.body.otp || '').trim();

  if (!phone || !/^\d{5}$/.test(otp)) {
    throw new AppError('Valid mobile number and 5-digit OTP are required.', 400);
  }

  const otpHash = hashToken(`${phone}:${otp}`);
  const user = await User.findOne({
    phone,
    otpCodeHash: otpHash,
    otpExpires: { $gt: new Date() },
  }).select('+email +phone +otpCodeHash +otpExpires +savedProfiles +savedProperties +blockedUsers +verificationNote');

  if (!user) {
    throw new AppError('Invalid or expired OTP. Please request a new one.', 401);
  }

  user.otpCodeHash = undefined;
  user.otpExpires = undefined;
  user.isPhoneVerified = true;
  user.lastActiveAt = new Date();
  await user.save();

  const token = signToken(user);

  res.json({
    success: true,
    token,
    user: sanitizeSelfUser(user),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: 'Logged out successfully.',
  });
});
