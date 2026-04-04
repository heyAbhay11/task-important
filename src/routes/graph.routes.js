import express from "express";
const router = express.Router();

import getGraph from "../contorllers/graph.controller.js"
import middleware from "../middlewares/auth.middleware.js";

router.use(middleware)

router.get("/", getGraph.getGraphData)       // @GET /api/graph/

export default router
