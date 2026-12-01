const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../Model/User');
const Post = require('../Model/Post');
const Comment = require('../Model/Comment');
const cloudinary = require('../Config/cloudinary');

const ALLOWED_EMAIL_REGEX = /^[^\s@]+@(?:example\.com|gmail\.com|yahoo\.com)$/i;

const signToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password, role, authorInviteCode } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    if (typeof email !== 'string' || !ALLOWED_EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        message: 'Email must end with @example.com, @gmail.com, or @yahoo.com',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    // Default to 'user'; only allow 'author' if valid invite code is supplied
    let assignedRole = 'user';
    if (role === 'author') {
      if (
        process.env.AUTHOR_INVITE_CODE &&
        authorInviteCode === process.env.AUTHOR_INVITE_CODE
      ) {
        assignedRole = 'author';
      } else {
        return res.status(403).json({
          message: 'Invalid or missing author invite code; cannot self-register as author',
        });
      }
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role: assignedRole,
    });

    const token = signToken(user);

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Explicitly include password hash for comparison
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user);

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

// GET /api/auth/me
const getMe = async (req, res) => {
  res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
  });
};

// PATCH /api/auth/profile
const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return res.status(400).json({ message: 'Name cannot be empty' });
      }
      updates.name = name.trim();
    }

    if (email !== undefined) {
      if (typeof email !== 'string') {
        return res.status(400).json({ message: 'Valid email is required' });
      }

      const normalizedEmail = email.trim().toLowerCase();
      if (!ALLOWED_EMAIL_REGEX.test(normalizedEmail)) {
        return res.status(400).json({
          message: 'Email must end with @example.com, @gmail.com, or @yahoo.com',
        });
      }
      updates.email = normalizedEmail;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: 'Provide at least one field to update (name or email)',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (updates.email) {
      const existingUser = await User.findOne({
        email: updates.email,
        _id: { $ne: user._id },
      });
      if (existingUser) {
        return res.status(409).json({ message: 'Email is already in use' });
      }
    }

    if (updates.name !== undefined) user.name = updates.name;
    if (updates.email !== undefined) user.email = updates.email;
    await user.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Email is already in use' });
    }
    res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};

// PATCH /api/auth/password
const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        message: 'currentPassword and newPassword are required',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        message: 'New password must be at least 6 characters',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update password', error: error.message });
  }
};

// DELETE /api/auth/me
const deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userPosts = await Post.find({ authorId: user._id });

    for (const post of userPosts) {
      if (post.image?.publicId) {
        await cloudinary.uploader.destroy(post.image.publicId);
      }
    }

    if (userPosts.length > 0) {
      await Post.deleteMany({ authorId: user._id });
    }

    await Comment.deleteMany({
      $or: [
        { author: user._id },
        { post: { $in: userPosts.map((post) => post._id) } },
      ],
    });

    await user.deleteOne();

    res.status(200).json({
      message: 'Account and associated data deleted successfully',
      deletedPostsCount: userPosts.length,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete account',
      error: error.message,
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  updatePassword,
  deleteAccount,
};