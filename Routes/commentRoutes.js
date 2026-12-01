const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  getCommentsByPost,
  createComment,
  deleteComment,
} = require('../Controller/commentController');
const { protect } = require('../Middleware/authMiddleware');
const { commentLimiter } = require('../Middleware/rateLimiter');

/**
 * @openapi
 * tags:
 *   name: Comments
 *   description: Post comments
 * components:
 *   schemas:
 *     Comment:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         content:
 *           type: string
 *         post:
 *           type: string
 *         author:
 *           type: object
 *         createdAt:
 *           type: string
 *           format: date-time
 *     CommentInput:
 *       type: object
 *       required:
 *         - content
 *       properties:
 *         content:
 *           type: string
 *           minLength: 1
 *           maxLength: 1000
 */

/**
 * @openapi
 * /api/posts/{postId}/comments:
 *   get:
 *     summary: Get all comments for a post
 *     tags: [Comments]
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comments retrieved successfully
 *       400:
 *         description: Invalid post ID
 *       404:
 *         description: Post not found
 *   post:
 *     summary: Add a comment to a post
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentInput'
 *     responses:
 *       201:
 *         description: Comment created successfully
 *       400:
 *         description: Invalid input or post ID
 *       401:
 *         description: Missing or invalid JWT token
 *       404:
 *         description: Post not found
 *       429:
 *         description: Too many requests
 */
router
  .route('/')
  .get(getCommentsByPost)
  .post(protect, commentLimiter, createComment);

/**
 * @openapi
 * /api/posts/{postId}/comments/{commentId}:
 *   delete:
 *     summary: Delete a comment
 *     tags: [Comments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: postId
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: commentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Comment deleted successfully
 *       400:
 *         description: Invalid post or comment ID
 *       401:
 *         description: Missing or invalid JWT token
 *       403:
 *         description: Not authorized to delete this comment
 *       404:
 *         description: Comment not found
 */
router.delete('/:commentId', protect, deleteComment);

module.exports = router;
