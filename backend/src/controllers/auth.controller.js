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
  const { fullName, email, password } = req.body;

  if (!fullName || !fullName.trim()) {
    throw new AppError('Full name is required.', 400);
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    throw new AppError('Please provide a valid email address.', 400);
  }
  if (!password || password.length < 6) {
    throw new AppError('Password must be at least 6 characters.', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = await User.findOne({ email: normalizedEmail });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const rawVerifyToken = crypto.randomBytes(24).toString('hex');

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    passwordHash,
    emailVerifyToken: hashToken(rawVerifyToken),
    emailVerifyExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
    isEmailVerified: false,
    onboardingCompleted: false,
  });

  const verifyUrl = `${env.clientUrl}/verify-email/${rawVerifyToken}`;
  await sendEmail({
    to: normalizedEmail,
    subject: 'Verify your ROOMIXA email',
    text: `Welcome to ROOMIXA! Verify your email by opening: ${verifyUrl}`,
    html: `<p>Welcome to <strong>ROOMIXA</strong>!</p><p><a href="${verifyUrl}">Click here to verify your email</a></p>`,
  });

  const token = signToken(user);
  const selfUser = await User.findById(user._id).select('+email +savedProfiles +blockedUsers');

  res.status(201).json({
    success: true,
    token,
    user: sanitizeSelfUser(selfUser),
    ...(env.nodeEnv !== 'production' ? { devVerificationToken: rawVerifyToken } : {}),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError('Email and password are required.', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select(
    '+email +passwordHash +savedProfiles +blockedUsers +verificationNote'
  );

  if (!user || !user.passwordHash) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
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

export const googleAuth = asyncHandler(async (req, res) => {
  const { credential } = req.body;

  if (!googleClient || !env.googleClientId) {
    throw new AppError(
      'Google Sign-In is not configured on the server. Add GOOGLE_CLIENT_ID to .env.',
      503
    );
  }

  if (!credential) {
    throw new AppError('Google ID token credential is required.', 400);
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });
    payload = ticket.getPayload();
  } catch {
    throw new AppError('Invalid Google authentication token.', 401);
  }

  const { sub: googleId, email, name, picture, email_verified: emailVerified } = payload;
  if (!email) {
    throw new AppError('Google account did not return an email address.', 400);
  }

  const normalizedEmail = email.toLowerCase();
  let user = await User.findOne({
    $or: [{ googleId }, { email: normalizedEmail }],
  }).select('+email +googleId +savedProfiles +blockedUsers +verificationNote');

  if (!user) {
    user = await User.create({
      fullName: name || normalizedEmail.split('@')[0],
      email: normalizedEmail,
      googleId,
      avatar: picture || '',
      isEmailVerified: Boolean(emailVerified),
      onboardingCompleted: false,
    });
    user = await User.findById(user._id).select('+email +savedProfiles +blockedUsers +verificationNote');
  } else {
    if (user.accountStatus === 'suspended') {
      throw new AppError('Your account has been suspended.', 403);
    }
    if (!user.googleId) user.googleId = googleId;
    if (emailVerified && !user.isEmailVerified) user.isEmailVerified = true;
    if (!user.avatar && picture) user.avatar = picture;
    user.lastActiveAt = new Date();
    await user.save();
  }

  const token = signToken(user);

  res.json({
    success: true,
    token,
    user: sanitizeSelfUser(user),
  });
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
