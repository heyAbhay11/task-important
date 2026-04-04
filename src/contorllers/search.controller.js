import itemModel from "../models/item.model.js";
import  generateEmbedding  from "../services/openai.service.js";
import  getTodaysResurfacedItems  from "../workers/resurface.worker.js"

// @GET /api/search?q=keyword 
const searchItems = async (req, res) => {
  try {
    const { q, type, page = 1, limit = 20 } = req.query;

    if (!q || q.trim() === "") {
      return res.status(400).json({ message: "Search query required" });
    }

    const query = {
      user: req.user._id,
      isArchived: false,
      $text: { $search: q },
    };

    if (type) query.type = type;

    const skip = (page - 1) * limit;

    const items = await itemModel.find(query, { score: { $meta: "textScore" } })
      .populate("tags", "name color")
      .sort({ score: { $meta: "textScore" } })
      .skip(skip)
      .limit(Number(limit));

    res.json({ items, query: q });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

//  @POST /api/search/semantic 
const semanticSearch = async (req, res) => {
  try {
    const { q } = req.body;

    if (!q) {
      return res.status(400).json({ message: "Query required" });
    }

    // Generate embedding for the query
    const queryEmbedding = await generateEmbedding(q);

    if (!queryEmbedding.length) {
      return res.status(500).json({ message: "Could not generate embedding" });
    }

    // Get all user items with embeddings
    const items = await itemModel.find({
      user: req.user._id,
      isArchived: false,
      embedding: { $exists: true, $not: { $size: 0 } },
    }).populate("tags", "name color");

    // Calculate cosine similarity for each
    const cosineSimilarity = (vecA, vecB) => {
      const dot = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
      const magA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
      const magB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
      if (magA === 0 || magB === 0) return 0;
      return dot / (magA * magB);
    };

    const results = items
      .map((item) => ({
        ...item.toObject(),
        similarityScore: cosineSimilarity(queryEmbedding, item.embedding),
      }))
      .filter((item) => item.similarityScore > 0.5)
      .sort((a, b) => b.similarityScore - a.similarityScore)
      .slice(0, 20);

    res.json({ items: results, query: q });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @GET /api/search/resurface
const getResurfacedItems = async (req, res) => {
  try {
    const items = await getTodaysResurfacedItems(req.user._id);
    res.json({ items });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export default { searchItems, semanticSearch, getResurfacedItems };