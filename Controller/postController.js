const Post = require('../Model/Post');
const Comment = require('../Model/Comment');
const cloudinary = require('../Config/cloudinary');
const { destroyPostImages } = require('../Utils/postImages');

// Get all blog posts
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch posts', error: error.message });
  }
};

// Get a single post by ID
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    res.status(200).json(post);
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid post ID format' });
    }
    res.status(500).json({ message: 'Failed to fetch post', error: error.message });
  }
};

// Upload an in-memory file buffer to Cloudinary
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'blog_posts' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(fileBuffer);
  });
};

const uploadImagesToCloudinary = async (files) => {
  const images = [];

  try {
    for (const file of files) {
      const uploaded = await uploadToCloudinary(file.buffer);
      images.push({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
      });
    }
  } catch (error) {
    await Promise.all(
      images.map((image) => cloudinary.uploader.destroy(image.publicId))
    );
    throw error;
  }

  return images;
};

// Create a new post (optional images)
const createPost = async (req, res) => {
  try {
    const { title, content, author } = req.body;
    const images = await uploadImagesToCloudinary(req.uploadedImages || []);

    const newPost = await Post.create({
      title,
      content,
      author: author || req.user?.name || 'Anonymous',
      authorId: req.user._id,
      image: images[0] || { url: '', publicId: '' },
      images,
      coverImages: images,
    });

    res.status(201).json(newPost);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to create post', error: error.message });
  }
};
// Update an existing post (uploaded images replace existing images)
const updatePost = async (req, res) => {
  try {
    const existingPost = await Post.findById(req.params.id);
    if (!existingPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (
      existingPost.authorId &&
      existingPost.authorId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'Forbidden: you can only update your own posts',
      });
    }

    const updates = {
      ...(req.body.title !== undefined && { title: req.body.title }),
      ...(req.body.content !== undefined && { content: req.body.content }),
      ...(req.body.author !== undefined && { author: req.body.author }),
    };

    const shouldRemoveImage =
      req.body.removeImage === true || req.body.removeImage === 'true';

    const uploadedImages = await uploadImagesToCloudinary(req.uploadedImages || []);

    if (uploadedImages.length) {
      await destroyPostImages(existingPost);
      updates.coverImages = uploadedImages;
      updates.images = uploadedImages;
      updates.image = uploadedImages[0];
    } else if (shouldRemoveImage) {
      await destroyPostImages(existingPost);
      updates.image = { url: '', publicId: '' };
      updates.images = [];
      updates.coverImages = [];
    }

    const updatedPost = await Post.findByIdAndUpdate(
      req.params.id,
      updates,
      { returnDocument: 'after', runValidators: true }
    );

    res.status(200).json(updatedPost);
  } catch (error) {
    if (error.name === 'CastError' || error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to update post', error: error.message });
  }
};

// Delete a post and clean up any Cloudinary image
const deletePost = async (req, res) => {
  try {
    const existingPost = await Post.findById(req.params.id);

    if (!existingPost) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (
      existingPost.authorId &&
      existingPost.authorId.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        message: 'Forbidden: you can only delete your own posts',
      });
    }

    await destroyPostImages(existingPost);

    await Comment.deleteMany({ post: existingPost._id });
    await existingPost.deleteOne();

    res.status(200).json({ message: 'Post deleted successfully', deletedPost: existingPost });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid post ID format' });
    }
    res.status(500).json({ message: 'Failed to delete post', error: error.message });
  }
};
module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};