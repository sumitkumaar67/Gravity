import mongoose from "mongoose";
import Connection from "../models/connectionRequest.js";
import StudentProfile from "../models/studentProfile.js";
import User from "../models/users.js";

export const sendConnectionRequest = async (req, res) => {
  if (req.user.role !== "student") {
    return res.status(403).json({
      success: false,
      message: "Only students can send connection requests",
    });
  }

  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Not a valid id",
    });
  }

  const studentProfile = await StudentProfile.findOne({ user: req.user._id });
  if (!studentProfile || !studentProfile.whatsapp) {
    return res.status(400).json({
      success: false,
      message:
        "Please complete your profile with a WhatsApp number before connecting with a mentor",
    });
  }

  const mentor = await User.findOne({
    _id: id,
    role: "mentor",
    isApproved: true,
  });

  if (!mentor) {
    return res.status(404).json({
      success: false,
      message: "Mentor not found",
    });
  }

  const existing = await Connection.findOne({
    student: req.user._id,
    mentor: id,
  });

  if (existing) {
    return res.status(409).json({
      success: false,
      message: "Connection request already exists",
    });
  }

  const rawMessage = req.body?.message ?? "";
  const message = typeof rawMessage === "string" ? rawMessage.trim() : "";

  if (message.length > 300) {
    return res.status(400).json({
      success: false,
      message: "Message cannot exceed 300 characters",
    });
  }

  const connection = await Connection.create({
    student: req.user._id,
    mentor: id,
    message,
  });

  return res.status(201).json({
    success: true,
    message: "Connection request sent",
    data: connection,
  });
};

export const acceptsRequest = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Not a valid id",
    });
  }

  const existing = await Connection.findById(id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Connection request not found",
    });
  }

  if (req.user.role !== "admin" && !existing.mentor.equals(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to update this request",
    });
  }

  const connection = await Connection.findByIdAndUpdate(
    id,
    { status: "accepted" },
    { new: true }
  );

  return res.status(200).json({
    success: true,
    message: "Request accepted",
    data: connection,
  });
};

export const declineRequest = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Not a valid id",
    });
  }

  const existing = await Connection.findById(id);
  if (!existing) {
    return res.status(404).json({
      success: false,
      message: "Connection request not found",
    });
  }

  if (req.user.role !== "admin" && !existing.mentor.equals(req.user._id)) {
    return res.status(403).json({
      success: false,
      message: "You are not allowed to update this request",
    });
  }

  const connection = await Connection.findByIdAndUpdate(
    id,
    { status: "declined" },
    { new: true }
  );

  return res.status(200).json({
    success: true,
    message: "Request declined",
    data: connection,
  });
};

// student request to show their connected mentors

//Mentor requests to show all the request came to them

//Mentor accepts or reject the connection 

//Student request to connect more mentors, show those mentor which are not connected to them like rejected not send

