const User = require('../models/User');
const logger = require('../config/logger');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/token');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ message: 'Email already registered' });

  const user = new User({ name, email, password });
  const verifyToken = user.createVerifyToken();
  await user.save();

  logger.info('User registered', { userId: user._id, email: user.email });
  res.status(201).json({ message: 'Registered. Verify email to activate.', verifyToken });
};

exports.verifyEmail = async (req, res) => {
  const { token } = req.query;
  if (!token) return res.status(400).json({ message: 'Token required' });

  const user = await User.findOne({ verifyToken: token });
  if (!user) return res.status(400).json({ message: 'Invalid token' });

  user.isVerified = true;
  user.verifyToken = undefined;
  await user.save();

  logger.info('Email verified', { userId: user._id });
  res.json({ message: 'Email verified successfully' });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  const isMatch = await user.matchPassword(password);
  if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  user.refreshTokens.push({ token: refreshToken, createdAt: new Date() });
  await user.save();

  res.cookie('refreshToken', refreshToken, { httpOnly: true, sameSite: 'strict', path: '/api/auth/refresh' });
  logger.info('User logged in', { userId: user._id });
  res.json({ accessToken, refreshToken });
};

exports.refresh = async (req, res) => {
  try {
    const token = req.body.refreshToken || req.cookies.refreshToken;
    if (!token) return res.status(401).json({ message: 'Refresh token required' });

    const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'User not found' });

    const exists = user.refreshTokens.find(rt => rt.token === token);
    if (!exists) {
      logger.warn('Refresh token not stored', { userId: user._id });
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const newAccess = signAccessToken(user);
    const newRefresh = signRefreshToken(user);

    user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== token);
    user.refreshTokens.push({ token: newRefresh, createdAt: new Date() });
    await user.save();

    res.cookie('refreshToken', newRefresh, { httpOnly: true, sameSite: 'strict', path: '/api/auth/refresh' });
    logger.info('Refresh token rotated', { userId: user._id });
    res.json({ accessToken: newAccess, refreshToken: newRefresh });
  } catch (err) {
    logger.error('Refresh token error', { message: err.message, stack: err.stack });
    return res.status(401).json({ message: 'Invalid refresh token' });
  }
};

exports.logout = async (req, res) => {
  const token = req.body.refreshToken || req.cookies.refreshToken;
  if (!token) {
    res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
    return res.json({ message: 'Logged out' });
  }
  try {
    const payload = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findById(payload.id);
    if (user) {
      user.refreshTokens = user.refreshTokens.filter(rt => rt.token !== token);
      await user.save();
    }
    res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
    logger.info('User logged out', { userId: payload.id });
    res.json({ message: 'Logged out successfully' });
  } catch (err) {
    logger.warn('Logout with invalid token', { message: err.message });
    res.clearCookie('refreshToken', { path: '/api/auth/refresh' });
    res.json({ message: 'Logged out' });
  }
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(200).json({ message: 'If the email is registered you will receive reset instructions.' });

  const resetToken = user.createPasswordResetToken();
  await user.save();

  logger.warn('Password reset requested', { userId: user._id, email: user.email });
  res.json({ message: 'Password reset token created', resetToken });
};

exports.resetPassword = async (req, res) => {
  const { token, password } = req.body;
  const user = await User.findOne({ resetPasswordToken: token, resetPasswordExpires: { $gt: Date.now() } });
  if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  logger.info('Password reset completed', { userId: user._id });
  res.json({ message: 'Password has been reset' });
};

exports.changePassword = async (req, res) => {
  const user = await User.findById(req.user._id);
  const { oldPassword, newPassword } = req.body;
  const isMatch = await user.matchPassword(oldPassword);
  if (!isMatch) return res.status(400).json({ message: 'Old password incorrect' });

  user.password = newPassword;
  await user.save();

  logger.info('Password changed', { userId: user._id });
  res.json({ message: 'Password changed successfully' });
};
