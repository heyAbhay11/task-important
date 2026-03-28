import axios from "axios"
import * as cheerio from 'cheerio';


// Detect types of url
const detectType = (url) => {
    if (!url) return "note";
    if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
    if (url.includes("twitter.com") || url.includes("x.com")) return "tweet";
    if (url.match(/\.(jpg|jpeg|png|gif|webp|svg)$/i)) return "image";
    if (url.match(/\.pdf$/i)) return "pdf";
    return "article";
};


// Extract youtube videos ID
const getYoutubeId = (url) => {
    const regex =
        /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
}


// Scrape article metadata or content
const scrapeUrl = async (url) => {
    try {
        const type = detectType(url);

        // YouTube
        if (type === "youtube") {
            const videoId = getYouTubeId(url);
            return {
                title: `YouTube Video`,
                description: "",
                thumbnail: videoId
                    ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
                    : "",
                content: "",
                type,
            };
        }

        // Tweet
        if (type === "tweet") {
            return {
                title: "Tweet",
                description: "",
                thumbnail: "",
                content: "",
                type,
            };
        }

        // Image
        if (type === "image") {
            return {
                title: url.split("/").pop(),
                description: "",
                thumbnail: url,
                content: "",
                type,
            }
        }

        // Article
        const { data } = await axios.get(url, {
            timeout: 10000,
            headers: {
                "User-Agent":
                    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
            },
        });

          const $ = cheerio.load(data);

    // Remove unwanted elements
    $("script, style, nav, footer, ads, iframe").remove();

    const title =
      $("meta[property='og:title']").attr("content") ||
      $("title").text() ||
      "Untitled";

    const description =
      $("meta[property='og:description']").attr("content") || $("meta[name='description']").attr("content") || "";

    const thumbnail =
      $("meta[property='og:image']").attr("content") || "";

    // Extract main content text
    const content =
      $("article").text() || $("main").text() || $("body").text() || "";

    return {
      title: title.trim(),
      description: description.trim(),
      thumbnail: thumbnail.trim(),
      content: content.replace(/\s+/g, " ").trim().slice(0, 5000),
      type,
    };
  } catch (error) {
    console.error("Scraper error:", error.message);
    return {
      title: "Untitled",
      description: "",
      thumbnail: "",
      content: "",
      type: detectType(url),
    };
  }
};

export default {scrapeUrl, detectType}
