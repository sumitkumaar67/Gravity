import express from "express";
import { wrapAsync } from "../utilis/wrapAsync.js";
import {
  addExam, addChapter, addSubject,
  updateChapter, updateSubject, updateExam,
  deleteChapter, deleteExam, deleteSubject,
  addResource, updateResource, deleteResource,
  addNotice, updateNotice, deleteNotice,
  addLibraryItem, deleteLibraryItem, updateLibraryItem,
  removeMentorApproval,
  blockStudent, listAllNotApprovedMentors, approveMentor, removeMentor,
   listAllMentors,listAllStudents,showMentorDetail,showStudentDetail,deleteStudent,
} from "../controllers/adminController.js";
import { requireAuth, requireAdmin, requireApprovedMentorOrAdmin } from "../middleware/verifyUser.js";
import { objectIdSchema, validateParams, validateResource, resourceSchema, validateBody, libraryItemSchema, noticeSchema } from "../validators/contentValidator.js";
import { uploadNoticeImage } from "../utilis/imageHelper.js";

const router = express.Router();

router.post("/exams", requireAuth, requireAdmin, wrapAsync(addExam));
router.put("/exams/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(updateExam));
router.delete("/exams/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(deleteExam));

router.post("/subjects", requireAuth, requireAdmin, wrapAsync(addSubject));
router.put("/subjects/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(updateSubject));
router.delete("/subjects/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(deleteSubject));

router.post("/chapters", requireAuth, requireAdmin, wrapAsync(addChapter));
router.put("/chapters/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(updateChapter));
router.delete("/chapters/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(deleteChapter));

//admin or mentor

router.post("/chapters/:id/resources", requireAuth, requireApprovedMentorOrAdmin, validateParams(objectIdSchema), validateResource(resourceSchema), wrapAsync(addResource));
router.put("/resources/:id", requireAuth, validateParams(objectIdSchema), validateResource(resourceSchema), wrapAsync(updateResource));
router.delete("/resources/:id", requireAuth, validateParams(objectIdSchema), wrapAsync(deleteResource));


// notice and library items

router.post("/notice/addNotice", requireAuth, requireApprovedMentorOrAdmin, uploadNoticeImage, validateBody(noticeSchema), wrapAsync(addNotice));
router.put("/notice/updateNotice/:id", requireAuth, requireApprovedMentorOrAdmin, uploadNoticeImage, validateBody(noticeSchema), validateParams(objectIdSchema), wrapAsync(updateNotice));
router.delete("/notice/deleteNotice/:id", requireAuth, requireApprovedMentorOrAdmin, validateParams(objectIdSchema), wrapAsync(deleteNotice));

router.post("/library/addItem", requireAuth, requireApprovedMentorOrAdmin, validateBody(libraryItemSchema), wrapAsync(addLibraryItem));
router.put("/library/updateItem/:id", requireAuth, requireApprovedMentorOrAdmin, validateBody(libraryItemSchema), validateParams(objectIdSchema), wrapAsync(updateLibraryItem));
router.delete("/library/deleteItem/:id", requireAuth, requireApprovedMentorOrAdmin, wrapAsync(deleteLibraryItem));


//Listing all not apporved mentors 
router.get("/mentor/notApproved", requireAuth, requireAdmin, wrapAsync(listAllNotApprovedMentors));
router.patch("/mentor/apporveMentor/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(approveMentor));
router.delete("/mentor/removeMentor/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(removeMentor));
router.patch("/mentor/removeApproval/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(removeMentorApproval));
router.patch("/student/blockStudent/:id", requireAuth, requireAdmin, validateParams(objectIdSchema), wrapAsync(blockStudent));


// All mentor and profile

router.get("/mentors/allApproved", requireAuth, requireAdmin, wrapAsync(listAllMentors));
router.get("/students/allApproved", requireAuth, requireAdmin, wrapAsync(listAllStudents));
router.get("/mentors/showDetail/:id", requireAuth, requireAdmin, wrapAsync(showMentorDetail));
router.get("/students/showDetail/:id", requireAuth, requireAdmin, wrapAsync(showStudentDetail));
router.delete("/student/delete/:id", requireAuth, requireAdmin, wrapAsync(deleteStudent));

export default router;