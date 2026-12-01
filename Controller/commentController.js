const mongoose = require('mongoose');
const Comment = require('../Model/Comment');
const Post = require('../Model/Post');

const sanitizeText = (text) => String(text).replace(/[<>]/g, '').trim();

const getCommentsByPost = async (req, res) => {
  try {
    const { postId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ success: false, message: 'Invalid post ID' });
    }

    const postExists = await Post.exists({ _id: postId });
    if (!postExists) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const comments = await Comment.find({ post: postId })
      .populate('author', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching comments' });
  }
};

const createComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const rawContent = req.body?.content;

    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ success: false, message: 'Invalid post ID' });
    }

    if (!rawContent || typeof rawContent !== 'string') {
      return res.status(400).json({ success: false, message: 'Comment content is required' });
    }

    const cleanContent = sanitizeText(rawContent);
    if (cleanContent.length < 1 || cleanContent.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Comment must be between 1 and 1000 characters',
      });
    }

    if (!(await Post.exists({ _id: postId }))) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    const comment = await Comment.create({
      content: cleanContent,
      post: postId,
      author: req.user._id,
    });

    await comment.populate('author', 'name email role');

    res.status(201).json({
      success: true,
      data: comment,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error creating comment' });
  }
};

const deleteComment = async (req, res) => {
  try {
    const { postId, commentId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(postId) ||
      !mongoose.Types.ObjectId.isValid(commentId)
    ) {
      return res.status(400).json({ success: false, message: 'Invalid post or comment ID' });
    }

    const comment = await Comment.findOne({ _id: commentId, post: postId });
    if (!comment) {
      return res.status(404).json({ success: false, message: 'Comment not found' });
    }

    const post = await Post.findById(postId);
    const currentUserId = req.user._id.toString();
    const isCommentAuthor = comment.author.toString() === currentUserId;
    const isPostAuthor =
      post && post.authorId && post.authorId.toString() === currentUserId;
    const isAdmin = req.user.role === 'admin';

    if (!isCommentAuthor && !isPostAuthor && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this comment',
      });
    }

    await comment.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error deleting comment' });
  }
};

module.exports = {
  getCommentsByPost,
  createComment,
  deleteComment,
};
