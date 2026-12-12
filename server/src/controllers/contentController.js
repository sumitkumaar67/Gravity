import Chapter from "../models/chapter.js";
import Exam from "../models/Exam.js";
import Subject from "../models/subject.js";
import Resource from "../models/resource.js"
import mongoose from "mongoose";
import { trackRecentChapter } from "./recentController.js";
export const showExamCards = async (req,res)=>{
const exams = (await Exam.find({}))
// .sort({
//     order:1,
//     createdAt:1,
// });

return res.status(200).json({
    success:true,
    data:exams,
    message:"Exam fetched successfully",
});

};

export const showSubjects = async (req,res)=>{
    const id = req.params.id;
    const isValid = mongoose.isValidObjectId(id) ;
    if(!isValid){
        
        return res.status(400).json({
            success:false,
            message:"Invalid exam request",
        })
    };

    let exam = await Exam.findById(id);
    if(!exam){
         return res.status(400).json({
            success:false,
            message:"No such exam exists",
        });
    };
    
const subjects = await Subject.find({ exam: id }).sort({
    order: 1,
    createdAt: 1,
});
    res.status(200).json({
        success:true,
        data:subjects,
        message:"Subject fetched Successfully",
    })
}

export const fetchAllChapters = async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
            success: false,
            message: "Invalid subject id",
        });
    }

    const subject = await Subject.findById(id);

    if (!subject) {
        return res.status(404).json({
            success: false,
            message: "Subject not found",
        });
    }

    const chapters = await Chapter.find({ subject: id })
        .sort({ order: 1, createdAt: 1 });

    return res.status(200).json({
        success: true,
        data: chapters,
        message: "Chapters fetched successfully",
    });
};

export const fetchChapter = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid chapter id",
    });
  }

  const chapter = await Chapter.findById(id).populate({
    path: "subject",
    populate: {
      path: "exam",
    },
  });

  if (!chapter) {
    return res.status(404).json({
      success: false,
      message: "Chapter not found",
    });
  }
  if (req.user.role === "student") {
  trackRecentChapter(req.user._id, id).catch((err) =>
    console.error("Recent tracking failed:", err.message)
  );
}

  return res.status(200).json({
    success: true,
    data: chapter,
    message: "Chapter fetched successfully",
  });
};



export const fetchChapterResources = async (req, res) => {
  const { id } = req.params;
  const { type } = req.query;

  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid chapter id",
    });
  }

  const allowedTypes = ["lecture", "note", "exercise"];

  if (type && !allowedTypes.includes(type)) {
    return res.status(400).json({
      success: false,
      message: "Resource type must be lecture, note, or exercise",
    });
  }

  const chapter = await Chapter.findById(id);

  if (!chapter) {
    return res.status(404).json({
      success: false,
      message: "Chapter not found",
    });
  }

  const filter = { chapter: id };

  if (type) {
    filter.type = type;
  }

  const resources = await Resource.find(filter).sort({
    order: 1,
    createdAt: 1,
  });

  return res.status(200).json({
    success: true,
    data: resources,
    message: "Resources fetched successfully",
  });
};


