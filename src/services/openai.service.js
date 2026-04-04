import openai from "../config/openai.js";

//  Generate tags and summary from content
const generateTagsAndSummary = async (title, content, type) => {
    try {
        const prompt = `
You are an AI assistant for a personal knowledge management app.

Given the following saved item:
Title: ${title}
Type: ${type}
Content: ${content.slice(0, 2000)}

Please respond in this exact JSON format only, no extra text:
{
  "summary": "2-3 sentence summary of the content",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}

Rules:
- Tags should be lowercase, single words or short phrases
- Tags should represent topics, concepts, technologies or themes
- Max 5 tags
- Summary should be concise and informative
    `;

        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
            temperature: 0.3,
        });

        const result = JSON.parse(response.choices[0].message.content);
        return result;
    } catch (error) {
        console.error("OpenAI tagging error:", error.message);
        return { summary: "", tags: [] };
    }
};

// Generate embedding vector from text 
const generateEmbedding = async (text) => {
    try {
        const response = await openai.embeddings.create({
            model: "text-embedding-3-small",
            input: text.slice(0, 8000),
        });
        return response.data[0].embedding;
    } catch (error) {
        console.error("Embedding error:", error.message);
        return [];
    }
};

export default { generateTagsAndSummary, generateEmbedding };