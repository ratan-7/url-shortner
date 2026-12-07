import mongoose from "mongoose";

const clickEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
    },
    urlId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "URL",
      required: true,
    },

    clickedAt: {
      type: Date,
      default: Date.now,
    },

    referer: {
      type: String,
      default: null,
    },

    userAgent: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: false,
  },
);

clickEventSchema.index({ urlId: 1, clickedAt: -1 });

const ClickEvent = mongoose.model("ClickEvent", clickEventSchema);

export default ClickEvent;
