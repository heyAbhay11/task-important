import itemModel from "../models/item.model.js";
import tagModel from "../models/tag.model.js"

// @GET /api/graph 
// Returns nodes + edges for D3 knowledge graph
const getGraphData = async (req, res) => {
    try {
        const items = await itemModel.find({
            user: req.user._id,
            isArchived: false,
            aiProcessed: true,
        })
            .populate("tags", "name color")
            .populate("relatedItems.item", "title type")
            .select("title type tags relatedItems thumbnail");

        const nodes = [];
        const edges = [];
        const tagNodeIds = new Set();

        //  Build item nodes 
        for (const item of items) {
            nodes.push({
                id: item._id.toString(),
                label: item.title.slice(0, 40),
                type: item.type,
                nodeType: "item",
                thumbnail: item.thumbnail,
            });

            // Build tag nodes + edges
            for (const tag of item.tags) {
                const tagId = `tag-${tag._id}`;

                if (!tagNodeIds.has(tagId)) {
                    nodes.push({
                        id: tagId,
                        label: tag.name,
                        nodeType: "tag",
                        color: tag.color,
                    });
                    tagNodeIds.add(tagId);
                }

                // Edge: item → tag
                edges.push({
                    source: item._id.toString(),
                    target: tagId,
                    type: "tagged",
                });
            }

            // Build related item edges
            for (const related of item.relatedItems) {
                if (related.item) {
                    edges.push({
                        source: item._id.toString(),
                        target: related.item._id.toString(),
                        type: "related",
                        score: related.score,
                    });
                }
            }
        }

        res.json({ nodes, edges });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export default { getGraphData };