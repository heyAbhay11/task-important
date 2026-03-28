import jwt from "jsonwebtoken"
import userModel from "../models/user.model.js"

const authUser = async (req, res, next) => {

    const token = req.cookies.token

    if (!token) {
        return res.status(401).json({
            message: "Not authorized, No token found"
        });
    }

    // Verify token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = await userModel
            .findById(decoded.id)
            .select("-password");

        if (!req.user) {
            return res.status(401).json({
                message: "User not found"
            });
        }

        next()
    }
    catch (error) {
        return res.status(401).json({
            message: "Token expired or Invalid"
        })
    }
}



export default authUser;