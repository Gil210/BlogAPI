const cloudinary = require('../Config/cloudinary');

const getPostImages = (post) => {
  if (post.coverImages?.length) {
    return post.coverImages;
  }

  if (post.images?.length) {
    return post.images;
  }

  return post.image?.publicId || post.image?.url ? [post.image] : [];
};

const destroyPostImages = async (post) => {
  const publicIds = [...new Set(
    getPostImages(post)
      .map((image) => image.publicId)
      .filter(Boolean)
  )];

  await Promise.all(
    publicIds.map((publicId) => cloudinary.uploader.destroy(publicId))
  );
};

module.exports = { destroyPostImages };
