import mongoose from "mongoose";

const Schema = mongoose.Schema;

const imageSchema = new Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },

    publicId: {
      type: String,
      required: true,
      trim: true,
    },

    fileName: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    _id: false,
  }
);

const mentorProfileSchema = new Schema(
  {
    bio: {
      type: String,
      trim: true,
      default: "",
    },

    achievement: {
      type: String,
      trim: true,
      default: "",
    },

    college: {
      type: String,
      trim: true,
      required: true,
    },

    whatsapp: {
      number: {
        type: String,
        trim: true,
      },

      visibility: {
        type: String,
        enum: ["connected", "hidden"],
        default: "hidden",
      },
    },

    contactEmail: {
      email: {
        type: String,
        trim: true,
        lowercase: true,
      },

      visibility: {
        type: String,
        enum: ["connected", "hidden"],
        default: "hidden",
      },
    },

    instaHandle: {
      handle: {
        type: String,
        trim: true,
      },

      visibility: {
        type: String,
        enum: ["connected", "hidden"],
        default: "hidden",
      },
    },

    linkedin: {
      url: {
        type: String,
        trim: true,
      },

      visibility: {
        type: String,
        enum: ["connected", "hidden"],
        default: "hidden",
      },
    },

    facebook: {
      url: {
        type: String,
        trim: true,
      },

      visibility: {
        type: String,
        enum: ["connected", "hidden"],
        default: "hidden",
      },
    },

    photo: {
      type: imageSchema,
      default: undefined,
    },

    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("MentorProfile", mentorProfileSchema);