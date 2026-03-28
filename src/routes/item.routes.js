import express from "express";
const router = express.Router();

import itemController from "../contorllers/item.controller.js";
import middleware from "../middlewares/auth.middleware.js";

// Protect all routes
router.use(middleware);

router.route("/")
    .get(itemController.getItems)
    .post(itemController.createItem);

router.route("/:id")
    .get(itemController.getItemById)
    .put(itemController.updateItem)
    .delete(itemController.deleteItem);

router.route("/:id/highlight")
    .post(itemController.addHighlight);

router.route("/:id/highlight/:hid")
    .delete(itemController.deleteHighlight);

export default router;