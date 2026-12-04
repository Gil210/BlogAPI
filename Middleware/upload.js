const multer = require('multer');

const storage = multer.memoryStorage();
const maxImagesPerPost = 10;

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      const error = new Error('Only image files are allowed');
      error.statusCode = 400;
      cb(error, false);
    }
  },
});

const parseImageUploads = upload.fields([
  { name: 'image', maxCount: maxImagesPerPost },
  { name: 'images', maxCount: maxImagesPerPost },
  { name: 'coverImages', maxCount: maxImagesPerPost },
]);

const uploadPostImages = (req, res, next) => {
  parseImageUploads(req, res, (error) => {
    if (error) {
      if (error instanceof multer.MulterError || error.statusCode === 400) {
        return res.status(400).json({ message: error.message });
      }
      return next(error);
    }

    const files = [
      ...(req.files?.image || []),
      ...(req.files?.images || []),
      ...(req.files?.coverImages || []),
    ];

    if (files.length > maxImagesPerPost) {
      return res.status(400).json({
        message: `A maximum of ${maxImagesPerPost} images is allowed`,
      });
    }

    req.uploadedImages = files;
    return next();
  });
};

module.exports = uploadPostImages;