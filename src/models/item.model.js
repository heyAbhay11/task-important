import mongoose from "mongoose";

const highlightSchema = new mongoose.Schema({
  text: { type: String, required: true },
  note: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

const itemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Content Info
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    url: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      enum: ["article", "tweet", "image", "youtube", "pdf", "note"],
      required: true,
    },
    content: {
      type: String,     // scraped full text (for search + embedding)
      default: "",
    },
    thumbnail: {
      type: String,
      default: "",
    },
    fileUrl: {
      type: String,     // R2 object storage URL (for PDFs/images)
      default: "",
    },

    // AI Generated 
    summary: {
      type: String,
      default: "",      // OpenAI generated summary
    },
    tags: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Tag",
      },
    ],
    embedding: {
      type: [Number],   // OpenAI vector embedding array
      default: [],
    },
    aiProcessed: {
      type: Boolean,
      default: false,   // AI tagging + embedding been done
    },

    // Organization
    collections: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Collection",
      },
    ],
    highlights: [highlightSchema],
    isFavorite: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },

    // Graph Relations 
    relatedItems: [
      {
        item: { type: mongoose.Schema.Types.ObjectId, ref: "Item" },
        score: { type: Number },  // similarity score 0-1
      },
    ],

    //  Resurfacing 
    lastResurfacedAt: {
      type: Date,
      default: null,
    },
    viewCount: {
      type: Number,
      default: 0,
    },
    lastViewedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

// Text index for basic search
itemSchema.index({ title: "text", description: "text", content: "text" });

// Index for fast user queries
itemSchema.index({ user: 1, createdAt: -1 });
itemSchema.index({ user: 1, type: 1 });
itemSchema.index({ user: 1, isFavorite: 1 });
 

const itemModel = mongoose.model("items",itemSchema)

export default itemModel