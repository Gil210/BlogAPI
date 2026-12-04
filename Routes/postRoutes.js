const express = require('express');
const router = express.Router();
const uploadPostImages = require('../Middleware/upload');
const { protect, authorizeRoles } = require('../Middleware/authMiddleware');
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require('../Controller/postController');

/**
 * @openapi
 * /api/posts:
 *   get:
 *     summary: Get all blog posts
 *     tags:
 *       - Posts
 *     responses:
 *       200:
 *         description: List of blog posts
 *   post:
 *     summary: Create a new blog post (Author only)
 *     tags:
 *       - Posts
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *                 example: The World Around Us
 *               content:
 *                 type: string
 *                 example: Notes on current challenges and practical responses.
 *               author:
 *                 type: string
 *                 description: Optional author display name
 *                 example: Ada Author
 *               coverImages:
 *                 type: array
 *                 maxItems: 10
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Optional cover images; upload up to 10 files using the same field name
 *               images:
 *                 type: array
 *                 maxItems: 10
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Alias for coverImages
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Legacy single-image field
 *     responses:
 *       201:
 *         description: Post created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Missing or invalid JWT token
 *       403:
 *         description: Forbidden - author role required
 */

router.route('/')
  .get(getPosts)
  .post(protect, authorizeRoles('author'), uploadPostImages, createPost);

/**
 * @openapi
 * /api/posts/{id}:
 *   get:
 *     summary: Get a single blog post by ID
 *     tags: [Posts]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Post ObjectId
 *     responses:
 *       200:
 *         description: Post details
 *       400:
 *         description: Invalid post ID format
 *       404:
 *         description: Post not found
 *   put:
 *     summary: Update an existing blog post (Owning author only)
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Post ObjectId
 *     requestBody:
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *               author:
 *                 type: string
 *               removeImage:
 *                 type: boolean
 *                 description: Set to true to remove existing image without uploading a new one
 *               coverImages:
 *                 type: array
 *                 maxItems: 10
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Upload up to 10 cover images, replacing all existing cover images
 *               images:
 *                 type: array
 *                 maxItems: 10
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Alias for coverImages
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Legacy single-image field
 *     responses:
 *       200:
 *         description: Post updated
 *       400:
 *         description: Invalid ID or validation error
 *       401:
 *         description: Missing or invalid JWT token
 *       403:
 *         description: Forbidden - author role or post ownership required
 *       404:
 *         description: Post not found
 *   delete:
 *     summary: Delete a blog post (Owning author only)
 *     tags: [Posts]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB Post ObjectId
 *     responses:
 *       200:
 *         description: Post deleted successfully
 *       400:
 *         description: Invalid post ID format
 *       401:
 *         description: Missing or invalid JWT token
 *       403:
 *         description: Forbidden - You can only delete your own posts
 *       404:
 *         description: Post not found
 */
router.route('/:id')
  .get(getPostById)
  .put(protect, authorizeRoles('author'), uploadPostImages, updatePost)
  .delete(protect, authorizeRoles('author'), deletePost);

module.exports = router;