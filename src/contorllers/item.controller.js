import itemModel from "../models/item.model.js"
import tagModel from "../models/tag.model.js"
import  scrapUrl  from "../services/scraper.service.js"
import itemQueue from "../queues/item.queue.js"

// @POST /api/items
async function createItem(req, res) {
    try {
        const { url, type, title, content } = req.body;

        let itemData = {
            user: req.user._id,
            url: url || "",
            type: type || "note",
            title: title || "Untitled",
            content: content || "",
        };

        // Auto scrape if URL provided and no manual title
        if (url && !title) {
            const scraped = await scrapUrl(url);
            itemData = {
                ...itemData,
                title: scraped.title,
                description: scraped.description,
                thumbnail: scraped.thumbnail,
                content: scraped.content,
                type: scraped.type,
            };
        }

        const item = await itemModel.create(itemData);

        // Push to queue for AI processing (async)
        await itemQueue.add("process-item", {
            itemId: item._id.toString(),
            userId: req.user._id.toString(),
        });

        res.status(201).json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @GET /api/items
const getItems = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            type,
            favorite,
            archived,
            collection,
        } = req.query;

        const query = { user: req.user._id };

        // Filters
        if (type) query.type = type;
        if (favorite === "true") query.isFavorite = true;
        if (archived === "true") query.isArchived = true;
        else query.isArchived = false; // default hide archived

        const skip = (page - 1) * limit;

        const [items, total] = await Promise.all([
            itemModel.find(query)
                .populate("tags", "name color")
                .populate("collections", "name color")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(Number(limit)),
            items.countDocuments(query),
        ]);

        res.json({
            items,
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @GET /api/items/:id 
const getItemById = async (req, res) => {
    try {
        const item = await itemModel.findOne({
            _id: req.params.id,
            user: req.user._id,
        })
            .populate("tags", "name color")
            .populate("collections", "name color")
            .populate("relatedItems.item", "title thumbnail type url");

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }


        // Update view tracking
        item.viewCount += 1;
        item.lastViewedAt = new Date();
        await item.save();

        res.json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @PUT /api/items/:id 
const updateItem = async (req, res) => {
    try {
        const {
            title,
            description,
            isFavorite,
            isArchived,
            collections,
        } = req.body;

        const item = await itemModel.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        if (title !== undefined) item.title = title;
        if (description !== undefined) item.description = description;
        if (isFavorite !== undefined) item.isFavorite = isFavorite;
        if (isArchived !== undefined) item.isArchived = isArchived;
        if (collections !== undefined) item.collections = collections;

        await item.save();

        res.json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//  @DELETE /api/items/:id
const deleteItem = async (req, res) => {
    try {
        const item = await itemModel.findOneAndDelete({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        res.json({ message: "Item deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @POST /api/items/:id/highlight
const addHighlight = async (req, res) => {
    try {
        const { text, note } = req.body;

        const item = await itemModel.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        item.highlights.push({ text, note });
        await item.save();

        res.json(item.highlights);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// @DELETE /api/items/:id/highlight/:hid
const deleteHighlight = async (req, res) => {
    try {
        const item = await itemModel.findOne({
            _id: req.params.id,
            user: req.user._id,
        });

        if (!item) {
            return res.status(404).json({ message: "Item not found" });
        }

        item.highlights = item.highlights.filter(
            (h) => h._id.toString() !== req.params.hid
        );

        await item.save();
        res.json(item.highlights);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


export default {
    createItem,
    getItems,
    getItemById,
    updateItem,
    deleteItem,
    addHighlight,
    deleteHighlight,
}