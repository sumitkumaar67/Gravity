import MentorProfile from "../models/mentorProfile.js";
import { deleteCloudinaryImage } from "../utilis/imageHelper.js";
import Connection from "../models/connectionRequest.js";
import StudentProfile from "../models/studentProfile.js";

export const getMyProfile = async (req, res) => {
  const mentorProfile = await MentorProfile.findOne({
    user: req.user._id,
  }).populate("user", "name email role isApproved");

  if (!mentorProfile) {
    return res.status(404).json({
      success: false,
      message: "Mentor profile not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: mentorProfile,
    message: "Mentor profile fetched successfully",
  });
};

export const updateMyProfile = async (req, res) => {
  const {
    bio,
    college,
    achievement,
    whatsapp,
    contactEmail,
    instaHandle,
    linkedin,
    facebook,
  } = req.body;

  const existingProfile = await MentorProfile.findOne({
    user: req.user._id,
  });

  const updateData = {
    bio,
    college,
    achievement,
    whatsapp,
    contactEmail,
    instaHandle,
    linkedin,
    facebook,
  };

  if (req.file) {
    updateData.photo = {
      url: req.file.url,
      publicId: req.file.publicId,
      fileName: req.file.fileName,
    };
  }

  let mentorProfile;

  try {
    mentorProfile = await MentorProfile.findOneAndUpdate(
      {
        user: req.user._id,
      },
      {
        $set: updateData,

        $setOnInsert: {
          user: req.user._id,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );
  } catch (error) {
    if (req.file?.publicId) {
      await deleteCloudinaryImage(req.file.publicId);
    }

    throw error;
  }

  if (req.file && existingProfile?.photo?.publicId) {
    await deleteCloudinaryImage(existingProfile.photo.publicId);
  }

  return res.status(200).json({
    success: true,
    data: mentorProfile,
    message: "Mentor profile saved successfully",
  });
};

// Mentor requests to show all the requests that came to them
// Loads student info: name, college, number , bio

export const showMyRequests = async (req, res) => {

  const requests = await Connection.find({ mentor: req.user._id })
    .populate("student", "name email exam")
    .sort({ createdAt: -1 });

  const myRequests = [];

  for (const request of requests) {
    if (!request.student) continue;

    const profile = await StudentProfile.findOne({
      user: request.student._id,
    });

    myRequests.push({
      _id: request._id,
      status: request.status,
      message: request.message,
      createdAt: request.createdAt,
      student: {
        _id: request.student._id,
        name: request.student.name,
        email: request.student.email,
        exam: request.student.exam,
        college: profile ? profile.college : "",
        whatsapp: profile ? profile.whatsapp : "",
        bio: profile ? profile.bio : "",
        photo: profile ? profile.photo : null,
      },
    });
  }

  return res.status(200).json({
    success: true,
    data: myRequests,
    message: "Connection requests fetched successfully",
  });
};