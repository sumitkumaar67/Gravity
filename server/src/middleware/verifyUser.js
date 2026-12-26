import jwt from "jsonwebtoken";
import User from "../models/users.js";

export const requireAuth = async (req, res, next) => {
    const token = req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token",
      });
    }
    const user = await User.findById(payload.sub);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (user.role === "mentor" && !user.isApproved) {
      return res.status(403).json({
        success: false,
        message: "Mentor account is awaiting approval",
      });
    }
//For blocking student
    if(user.role === "student" && user.isApproved===false){
      return res.status(403).json({
        success:false,
        message:"Sorry suspicious activity detected so we have currently kept your account in hold"
      });
    };

    req.user = user;
    next();
  
};

export const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Only permitted to Admin",
    });
  }
  next();
};
export const requireApprovedMentorOrAdmin = (req, res, next) => {
  const isAdmin = req.user.role === "admin";

  const isApprovedMentor =
    req.user.role === "mentor" && req.user.isApproved;

  if (!isAdmin && !isApprovedMentor) {
    return res.status(403).json({
      success: false,
      message: "Only admins or approved mentors can add resources",
    });
  }

  next();
};


