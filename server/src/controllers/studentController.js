import Mentor from "../models/mentorProfile.js";
import Connection from "../models/connectionRequest.js";
import StudentProfile from "../models/studentProfile.js";
import { deleteCloudinaryImage } from "../utilis/imageHelper.js";

//For connnected mentors only
export const getMyConnectedMentors = async (req, res) => {
  const connections = await Connection.find({
    student: req.user._id,
    status: "accepted",
  })
    .populate("mentor", "name")
    .sort({ createdAt: -1 });

  const connectedMentors = [];

  for (const conn of connections) {
    if (!conn.mentor) continue;

    const profile = await Mentor.findOne({ user: conn.mentor._id });

    let whatsapp = null;
    if (profile && profile.whatsapp?.visibility === "connected") {
      whatsapp = profile.whatsapp.number;
    }

    let contactEmail = null;
    if (profile && profile.contactEmail?.visibility === "connected") {
      contactEmail = profile.contactEmail.email;
    }

    let instaHandle = null;
    if (profile && profile.instaHandle?.visibility === "connected") {
      instaHandle = profile.instaHandle.handle;
    }

    let linkedin = null;
    if (profile && profile.linkedin?.visibility === "connected") {
      linkedin = profile.linkedin.url;
    }

    connectedMentors.push({
      _id: conn.mentor._id,
      name: conn.mentor.name,
      exam: conn.mentor.exam,
      bio: profile ? profile.bio : "",
      achievement: profile ? profile.achievement : "",
      college: profile ? profile.college : "",
      photo: profile ? profile.photo : null,
      whatsapp,
      contactEmail,
      instaHandle,
      linkedin,
    });
  }

  return res.status(200).json({
    success: true,
    message: "Connected mentors fetched successfully",
    data: connectedMentors,
  });
};



// get student profile
export const getMyProfile = async (req, res) => {
  const profile = await StudentProfile.findOne({
    user: req.user._id,
  }).populate("user", "name email exam");

  if (!profile) {
    return res.status(404).json({
      success: false,
      message: "Profile not found",
    });
  }

  return res.status(200).json({
    success: true,
    data: profile,
    message: "Profile fetched successfully",
  });
};

// Update or create student profile
export const updateMyProfile = async (req, res) => {
  if (req.user.role !== "student") {
    if (req.file?.publicId) {
      await deleteCloudinaryImage(req.file.publicId);
    }
    return res.status(403).json({
      success: false,
      message: "Only students can update a student profile",
    });
  }

  const { bio, college, whatsapp } = req.body;
  const existingProfile = await StudentProfile.findOne({
    user: req.user._id,
  });

  const updateData = {
    bio,
    college,
    whatsapp,
  };

  if (req.file) {
    updateData.photo = {
      url: req.file.url,
      publicId: req.file.publicId,
      fileName: req.file.fileName,
    };
  }

  let updatedProfile;

  try {
    updatedProfile = await StudentProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: updateData,
        $setOnInsert: { user: req.user._id },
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
    data: updatedProfile,
    message: "Student profile saved successfully",
  });
};

const fetchPublicMentorProfiles = async () => {
  const profiles = await Mentor.find({})
    .populate({
      path: "user",
      match: {
        isApproved: true,
        role: "mentor",
      },
      select: "name exam",
    })
    .select("bio college achievement photo user");

  return profiles.filter((profile) => profile.user !== null);
};

// Public list of approved mentors (no contact details exposed)
export const getPublicMentorList = async (req, res) => {
  const availableMentors = await fetchPublicMentorProfiles();

  return res.status(200).json({
    success: true,
    data: availableMentors,
    message: "Public mentors fetched successfully",
  });
};

// Authenticated list of approved mentors (no contact details exposed)
export const getMentorList = async (req, res) => {
  const availableMentors = await fetchPublicMentorProfiles();

  return res.status(200).json({
    success: true,
    data: availableMentors,
    message: "Available mentors fetched successfully",
  });
};

// Show all connection requests sent by the student (contact details only when accepted)
export const getMyConnections = async (req, res) => {
  const connections = await Connection.find({
    student: req.user._id,
  })
    .populate("mentor", "name exam")
    .sort({ createdAt: -1 });

  const results = [];

  for (const conn of connections) {
    if (!conn.mentor) continue;

    const profile = await Mentor.findOne({ user: conn.mentor._id });

    const mentorData = {
      _id: conn.mentor._id,
      name: conn.mentor.name,
      exam: conn.mentor.exam,
      bio: profile ? profile.bio : "",
      achievement: profile ? profile.achievement : "",
      college: profile ? profile.college : "",
      photo: profile ? profile.photo : null,
    };

    if (conn.status === "accepted" && profile) {
      if (profile.whatsapp?.visibility === "connected" && profile.whatsapp.number) {
        mentorData.whatsapp = profile.whatsapp.number;
      }
      if (
        profile.contactEmail?.visibility === "connected" &&
        profile.contactEmail.email
      ) {
        mentorData.contactEmail = profile.contactEmail.email;
      }
      if (
        profile.instaHandle?.visibility === "connected" &&
        profile.instaHandle.handle
      ) {
        mentorData.instaHandle = profile.instaHandle.handle;
      }
      if (profile.linkedin?.visibility === "connected" && profile.linkedin.url) {
        mentorData.linkedin = profile.linkedin.url;
      }
      if (profile.facebook?.visibility === "connected" && profile.facebook.url) {
        mentorData.facebook = profile.facebook.url;
      }
    }

    results.push({
      _id: conn._id,
      status: conn.status,
      message: conn.message,
      createdAt: conn.createdAt,
      mentor: mentorData,
    });
  }

  return res.status(200).json({
    success: true,
    message: "Connections fetched successfully",
    data: results,
  });
};
