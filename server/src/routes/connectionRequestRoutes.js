import express from "express";
import { wrapAsync } from "../utilis/wrapAsync.js";
import { requireApprovedMentorOrAdmin, requireAuth } from "../middleware/verifyUser.js";
import { acceptsRequest, declineRequest } from "../controllers/connectionController.js";
const router = express.Router();

router.put("/requests/accept/:id",requireAuth, requireApprovedMentorOrAdmin, wrapAsync(acceptsRequest));
router.put("/requests/decline/:id",requireAuth, requireApprovedMentorOrAdmin, wrapAsync(declineRequest));

export default router;