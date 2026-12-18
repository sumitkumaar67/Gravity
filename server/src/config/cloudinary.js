import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_API_KEY,
  api_secret: process.env.CLOUD_API_SECRET,
});

const storage = {
  _handleFile(req, file, callback) {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "edlocity/notices",
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp", "avif"],
      },
      (error, result) => {
        if (error) {
          return callback(error);
        }

        return callback(null, {
          url: result.secure_url,
          publicId: result.public_id,
          fileName: file.originalname,
          size: result.bytes,
        });
      }
    );

    file.stream.pipe(uploadStream);
  },

  _removeFile(req, file, callback) {
    if (!file.publicId) {
      return callback(null);
    }

    cloudinary.uploader.destroy(
      file.publicId,
      { invalidate: true },
      callback
    );
  },
};

export { cloudinary, storage };