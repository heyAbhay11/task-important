import jwt from 'jsonwebtoken'
import userModel from "../models/user.model.js"



async function userRegister(req, res) {
    const { name, email, password } = req.body

    const ifUserAlreadyExists = await userModel.findOne({
        $or: [
            { name },
            { email }
        ]
    })

    if (ifUserAlreadyExists)
        return res.status(400).json
            ({ message: "User already exists" })


    const user = await userModel.create({
        name, email, password
    })

    const token = jwt.sign({
        id: user._id,
        name: user.name
    }, process.env.JWT_SECRET, { expiresIn: "30d" })

    res.cookie("token", token)
    return res.status(200).json({
        Message: "User Registered successfully",
        user: {
            id: user._id,
            name: user.name
        }
    })
}




async function userLogin(req, res) {
    try {
        const { name, email, password } = req.body

        const user = await userModel.findOne({
            $or: [
                { name },
                { email }
            ]
        })

        if (!user) {
            return res.status(401).json({ message: "Invalid email or password not found" });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.status(401).json(
                { message: "Invalid email or password" });
        }

        const token = jwt.sign({
            id: user._id,
            name: user.name
        }, process.env.JWT_SECRET, { expiresIn: "30d" })

        res.cookie("token", token)
        return res.status(200).json({
            Message: "User Login successfully",
            user: {
                id: user._id,
                name: user.name,
                preferences: user.preferences,
                email: user.email
            }
        })
    }
    catch (err) {
        res.status(500).json({
            Message: err.message
        })
    }
}




async function getMe(req, res) {
    try {
        const user = await userModel.findById(req.user._id).select("-password")
        res.status(200).json({
            Message: "User fectched successfully"
        })
    }
    catch (err) {
        res.status(500).json({
            Message: err.message
        })
    }
}



async function updatePrefrence(req, res) {
    try {
        const { resurfaceEnabled, resurfaceFrequency, defaultView } = req.body

        const user = await userModel.findById(req.user._id)

        if (resurfaceEnabled !== undefined)
            user.preferences.resurfaceEnabled = resurfaceEnabled;
        if (resurfaceFrequency)
            user.preferences.resurfaceFrequency = resurfaceFrequency;
        if (defaultView)
            user.preferences.defaultView = defaultView;

        await user.save();
    }
    catch (err) {
        res.status(500).json({
            Message: err.message
        })
    }

};


export default { userLogin, userRegister, getMe, updatePrefrence }



