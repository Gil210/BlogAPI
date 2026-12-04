const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    author: {
      type: String,
      default: 'Anonymous',
      trim: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    image: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    images: {
      type: [{
        url: { type: String, default: '' },
        publicId: { type: String, default: '' },
      }],
      default: [],
    },
    coverImages: {
      type: [{
        url: { type: String, default: '' },
        publicId: { type: String, default: '' },
      }],
      default: function () {
        if (this.images?.length) {
          return this.images;
        }

        return this.image?.publicId || this.image?.url ? [this.image] : [];
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Post', postSchema);