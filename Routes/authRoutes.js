const express = require('express');
const router = express.Router();
const {
  register,
  login,
  getMe,
  updateProfile,
  updatePassword,
  deleteAccount,
} = require('../Controller/authController');
const { protect } = require('../Middleware/authMiddleware');

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Register a new user or author
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ada Author
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Must end with @example.com, @gmail.com, or @yahoo.com
 *                 example: ada@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: StrongPass123
 *               role:
 *                 type: string
 *                 enum: [user, author]
 *                 example: author
 *               authorInviteCode:
 *                 type: string
 *                 description: Required when registering with role author
 *                 example: FIELDNOTES_AUTHOR_2026
 *     responses:
 *       201:
 *         description: Account created with JWT token
 *       400:
 *         description: Validation error, unsupported email domain, or invalid authorInviteCode (for author role only)
 *       403:
 *         description: Forbidden - invalid or missing author invite code for author role only
 */
router.post('/register', register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Log in with email and password to receive a JWT
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: ada@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: StrongPass123
 *     responses:
 *       200:
 *         description: Authenticated and JWT token returned
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', login);

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     summary: Get the currently authenticated user profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current authenticated user details
 *       401:
 *         description: Missing or invalid JWT token
 */
router.get('/me', protect, getMe);

/**
 * @openapi
 * /api/auth/me:
 *   delete:
 *     summary: Delete the authenticated user or author account
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account and associated posts deleted successfully
 *       401:
 *         description: Missing or invalid JWT token
 *       404:
 *         description: User not found
 */
router.delete('/me', protect, deleteAccount);

/**
 * @openapi
 * /api/auth/profile:
 *   patch:
 *     summary: Update authenticated user's name and/or email
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Ada Lovelace
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Must end with @example.com, @gmail.com, or @yahoo.com
 *                 example: ada.new@example.com
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Invalid input, unsupported email domain, or no fields provided
 *       401:
 *         description: Missing or invalid JWT token
 *       409:
 *         description: Email is already in use
 */
router.patch('/profile', protect, updateProfile);

/**
 * @openapi
 * /api/auth/password:
 *   patch:
 *     summary: Update authenticated user's password
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [currentPassword, newPassword]
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 format: password
 *                 example: OldPass123
 *               newPassword:
 *                 type: string
 *                 format: password
 *                 example: NewPass456
 *     responses:
 *       200:
 *         description: Password updated
 *       400:
 *         description: Missing fields or weak password
 *       401:
 *         description: Current password incorrect or unauthorized
 */
router.patch('/password', protect, updatePassword);

module.exports = router;