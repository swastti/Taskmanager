const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// Register
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ message: 'User already exists' });

  const user = await User.create({ name, email, password });
  const token = generateToken(user._id);

// Set cookie
res.cookie('token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
});

res.status(200).json({
  message: 'Login successful',
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
});

  // res.status(201).json({
  //   _id: user._id,
  //   name: user.name,
  //   email: user.email,
  //   role: user.role,
  //   token: generateToken(user._id),
  // });
};

// Login
const loginUser = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }
  const token = generateToken(user._id);

// Set cookie
res.cookie('token', token, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 15 * 24 * 60 * 60 * 1000, // 15 days
});

res.status(200).json({
  message: 'Login successful',
  user: {
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
});

  // res.json({
  //   _id: user._id,
  //   name: user.name,
  //   email: user.email,
  //   role: user.role,
  //   token: generateToken(user._id),
  // });
};

// Profile (Protected)
const getProfile = async (req, res) => {
  const user = await User.findById(req.user.id).select('-password');
  res.json(user);
};

//forgotpassword
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmails');

const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.status(404).json({ message: 'User not found' });

  const resetToken = user.getResetPasswordToken();
  await user.save();

  //const resetUrl = `http://localhost:5000/api/users/reset-password/${resetToken}`;
  const resetUrl = `http://localhost:5000/reset.html?token=${resetToken}`;
  const message = `You requested a password reset.\n\nClick the link below:\n${resetUrl}\n\nThis link expires in 15 minutes.`;

  try {
    await sendEmail(user.email, 'Password Reset Request', message);
    res.json({ message: 'Reset email sent successfully' });
  } catch (err) {
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();
    res.status(500).json({ message: 'Email failed to send' });
  }
};

//reset password
const resetPassword = async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() }
  });

  if (!user) return res.status(400).json({ message: 'Invalid or expired token' });

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;

  await user.save();
  res.json({ message: 'Password reset successful' });
};

const logoutUser = (req, res) => {
  res.clearCookie('token',{ path: '/' });
  res.json({ message: 'Logged out successfully' });
};


module.exports = { registerUser, loginUser, getProfile,forgotPassword,resetPassword,loginUser };
