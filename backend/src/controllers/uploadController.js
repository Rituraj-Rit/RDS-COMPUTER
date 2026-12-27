import { configureCloudinary } from '../config/cloudinary.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const uploadImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (files.length === 0) return res.status(400).json({ message: 'Choose at least one image.' });
  const cloudinary = configureCloudinary();
  const uploaded = await Promise.all(files.map((file) => new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'rds-computer/products', resource_type: 'image' },
      (error, result) => error ? reject(error) : resolve({ url: result.secure_url, publicId: result.public_id })
    );
    stream.end(file.buffer);
  })));
  res.status(201).json({ images: uploaded });
});
