const Post = require('../Model/Post');
const Comment = require('../Model/Comment');
const cloudinary = require('../Config/cloudinary');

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

// Create a new post (optional image)
const createPost = async (req, res) => {
  try {
    const { title, content, author } = req.body;
    let imageData = { url: '', publicId: '' };

    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.buffer);
      imageData = {
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
      };
    }

    const newPost = await Post.create({
      title,
      content,
      author: author || req.user?.name || 'Anonymous',
      authorId: req.user._id,
      image: imageData,
    });

    res.status(201).json(newPost);
  } catch (error) {
    if (error.name === 'ValidationError') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Failed to create post', error: error.message });
  }
};
// Update an existing post (optional new image replaces old image, or removeImage clears it)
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

    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.buffer);

      if (existingPost.image?.publicId) {
        await cloudinary.uploader.destroy(existingPost.image.publicId);
      }

      updates.image = {
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
      };
    } else if (shouldRemoveImage) {
      if (existingPost.image?.publicId) {
        await cloudinary.uploader.destroy(existingPost.image.publicId);
      }

      updates.image = { url: '', publicId: '' };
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

    if (existingPost.image?.publicId) {
      await cloudinary.uploader.destroy(existingPost.image.publicId);
    }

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