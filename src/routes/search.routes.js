import express from "express";
const router = express.Router();
import searchController from "../contorllers/search.controller.js";
import middleware from "../middlewares/auth.middleware.js";


router.use(middleware)

router.get("/", searchController.searchItems)    // GET  /api/search/
router.post("/semantic", searchController.semanticSearch) // POST /api/search/semantic
router.get("/resurface", searchController.getResurfacedItems) // GET  /api/search/resurface

export default router