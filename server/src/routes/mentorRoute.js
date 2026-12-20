import express from "express";
const router= express.Router();
import { requireAuth, requireAdmin,requireApprovedMentorOrAdmin } from "../middleware/verifyUser.js";
import { objectIdSchema, validateParams, validateBody  } from "../validators/contentValidator.js";
import { getMyProfile,showMyRequests,updateMyProfile } from "../controllers/mentorController.js";
import { uploadProfileImage } from "../utilis/imageHelper.js";
import {
  mentorProfileSchema,
  parseMentorProfileFormData,
} from "../validators/mentorValidator.js";
import { wrapAsync } from "../utilis/wrapAsync.js";


router.get( "/mentors/me",requireAuth,requireApprovedMentorOrAdmin,wrapAsync(getMyProfile));
router.put(
  "/mentors/me",
  requireAuth,
  requireApprovedMentorOrAdmin,
  uploadProfileImage,
  parseMentorProfileFormData,
  validateBody(mentorProfileSchema),
  wrapAsync(updateMyProfile)
);
router.get("/mentor/getRequestList",requireAuth, requireApprovedMentorOrAdmin,wrapAsync(showMyRequests));

export default router;