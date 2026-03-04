const Image = require("../models/image");
const { uploadToCloudinary } = require("../helpers/cloudinary-helper");
const fs = require("fs");
const cloudinary = require("../config/cloudinary");

const uploadImageController = async (req, res) => {
  try {
    //Check if file is missing in req object
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "File is required!. Please uploaad an image",
      });
    }

    //upload to cloudinary
    const { url, publicId } = await uploadToCloudinary(req.file.path);

    //store the image url and public id allong with the uploaded user id in the data base
    const newlyUploadedImage = new Image({
      url,
      publicId,
      uploadedBy: req.userInfo.userId,
    });

    await newlyUploadedImage.save();

    //delete the uploaded file from local storage
    fs.unlinkSync(req.file.path); //After upload, this cleanse up the local temp file Multer created on disk

    res.status(201).json({
      success: true,
      message: "Image uploaded succcessfully",
      image: newlyUploadedImage,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Please, try again",
    });
  }
};

const fetchImageController = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1; //pages to be rendered on load
    const limit = parseInt(req.query.limit) || 5; //number of images to be rendered per page
    const skip = (page - 1) * limit;

    const sortBy = req.query.sortBy || "createdAt";
    const sortorder = req.query.sortorder === "asc" ? 1 : -1;
    const totalImages = await Image.countDocuments();
    const totalPages = Math.ceil(totalImages / limit);

    const sortObj = {};
    sortObj[sortBy] = sortorder;

    const images = await Image.find().sort(sortObj).skip(skip).limit(limit);

    if (images) {
      res.status(200).json({
        success: true,
        currentPage: page,
        totalPages: totalPages,
        totalImages: totalImages,
        data: images,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Please, try again",
    });
  }
};

const deleteImageController = async (req, res) => {
  //ARCHITECTURE
  // 1. Which image do you want to delete? that implies getting the imageId
  // 2. get the userId of the admin that uploaded the imagei.e only the uploader should be the person to be able to delete the image
  // 3. delete the image from cloudinary store and when that is done,
  // 4. delete the image from database i.e MongoDB
  try {
    const getCurrentImageIdToBeDeleted = req.params.id;
    const userId = req.userInfo.userId;

    const image = await Image.findById(getCurrentImageIdToBeDeleted);
    if (!image) {
      res.status(404).json({
        success: false,
        message: "Image not found",
      });
    }

    //check if this image is uploaded by the current user that is trying to delete the image
    if (image.uploadedBy.toString() !== userId) {
      res.status(403).json({
        success: false,
        message: "You're not authorized to delete this image",
      });
    }

    //delete the image from cloudinary storage
    await cloudinary.uploader.destroy(image.publicId);

    //delete this image from MongoDB database
    await Image.findByIdAndDelete(getCurrentImageIdToBeDeleted);
    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Please, try again",
    });
  }
};

module.exports = {
  uploadImageController,
  fetchImageController,
  deleteImageController,
};
