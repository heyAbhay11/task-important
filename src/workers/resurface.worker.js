import cron from "node-cron";
import mongoose from "mongoose";
import dotenv from "dotenv";
import itemModel from "../models/item.model.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI).then(() => {
  console.log("Resurface Worker: MongoDB Connected");
});

// Spaced repetition logic 
// Items not seen in X days get resurfaced
const RESURFACE_RULES = {
  daily: 1,
  weekly: 7,
  monthly: 30,
};

//  Main resurface job 
// Runs every day at 9:00 AM
cron.schedule("0 9 * * *", async () => {
  console.log("Running resurface job...");

  try {
    const now = new Date();

    // Get all items that haven't been resurfaced recently
    // and were saved more than 7 days ago
    const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

    const itemsToResuface = await itemModel.find({
      aiProcessed: true,
      isArchived: false,
      createdAt: { $lte: sevenDaysAgo },
      $or: [
        { lastResurfacedAt: null },
        { lastResurfacedAt: { $lte: thirtyDaysAgo } },
      ],
    })
      .sort({ lastResurfacedAt: 1 }) // oldest resurfaced first
      .limit(50);

    console.log(`Found ${itemsToResuface.length} items to resurface`);

    // Mark them as resurfaced
    const ids = itemsToResuface.map((i) => i._id);
    await Item.updateMany(
      { _id: { $in: ids } },
      { lastResurfacedAt: now }
    );

    console.log(`Resurfaced ${ids.length} items`);
  } catch (error) {
    console.error("Resurface job error:", error.message);
  }
});

// API to get today's resurfaced items 
// (called by the frontend to show resurface notifications)
const getTodaysResurfacedItems = async (userId) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return await itemModel.find({
    user: userId,
    lastResurfacedAt: { $gte: today },
    isArchived: false,
  })
    .populate("tags", "name color")
    .sort({ lastResurfacedAt: -1 })
    .limit(5);
};

export default { getTodaysResurfacedItems };

console.log("Resurface cron worker started...");