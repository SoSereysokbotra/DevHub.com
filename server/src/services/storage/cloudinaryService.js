require("dotenv").config({ path: __dirname + "/.env" });
const cloudinary = require("cloudinary").v2;
const streamifier = require("streamifier");

// Configure from environment variables
cloudinary.config({
  // cloud_name: "dg5grwcd5",
  // api_key: "842233361426131",
  // api_secret: "sdfjewefs8df88krejlsjdf9sdf83lsdf3",
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

exports.uploadToCloudinary = async (fileBuffer, originalname) => {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: "test",
      public_id: originalname.split(".")[0],
      resource_type: "auto",
      timestamp: Math.floor(Date.now() / 1000),
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          reject(error);
        } else {
          resolve(result.secure_url);
        }
      }
    );

    streamifier.createReadStream(fileBuffer).pipe(uploadStream);
  });
};
