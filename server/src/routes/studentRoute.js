import express from "express";
import { requireAuth, requireAdmin,requireApprovedMentorOrAdmin } from "../middleware/verifyUser.js";
import { objectIdSchema, validateParams, validateBody  } from "../validators/contentValidator.js";
import {
  getMentorList,
  getMyConnectedMentors,
  getMyConnections,
  getMyProfile,
  getPublicMentorList,
  updateMyProfile,
} from "../controllers/studentController.js";
import { uploadProfileImage } from "../utilis/imageHelper.js";
import { wrapAsync } from "../utilis/wrapAsync.js";
import { sendConnectionRequest } from "../controllers/connectionController.js";
import { studentProfileSchema } from "../validators/studentValidator.js";
import { getRecentActivity } from "../controllers/recentController.js";

const router = express.Router();

router.get("/getMyProfile", requireAuth, wrapAsync(getMyProfile));
router.get("/getMyConnectedMentors", requireAuth, wrapAsync(getMyConnectedMentors));
router.get("/connections/me", requireAuth, wrapAsync(getMyConnections));
router.post("/connections/mentor/:id", requireAuth, wrapAsync(sendConnectionRequest));
router.put("/connnect/mentor/:id", requireAuth, wrapAsync(sendConnectionRequest));
router.get("/public/mentors", wrapAsync(getPublicMentorList));
router.get("/allMentors", requireAuth, wrapAsync(getMentorList));
router.put(
  "/profile/me",
  requireAuth,
  uploadProfileImage,
  validateBody(studentProfileSchema),
  wrapAsync(updateMyProfile)
);
router.put(
  "/update/profile/:id",
  requireAuth,
  uploadProfileImage,
  validateBody(studentProfileSchema),
  wrapAsync(updateMyProfile)
);
router.get("/getRecentActivity", requireAuth, wrapAsync(getRecentActivity));

export default router;