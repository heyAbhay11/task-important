import express from "express";
const router = express.Router();
import authController from "../contorllers/auth.controller.js";
import authmiddleware from "../middlewares/auth.middleware.js"
    

router.post("/register", authController.userRegister)
router.post("/login", authController.userLogin)


router.get("/getMe", authmiddleware, authController.getMe)
router.put("/prefrences", authmiddleware, authController.updatePrefrence)

export default router