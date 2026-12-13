const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const User = require("../models/userModel");
const Repository = require("../models/repoModel");

// SIGNUP
async function signUp(req, res) {
    const { username, password, email } = req.body;

    try {
        const existingUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if (existingUser) {
            return res.status(400).json({
                message: "User Already Exists"
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            username,
            password: hashedPassword,
            email,
            repositories: [],
            followedUsers: [],
            starRepos: []
        });

        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "1h" }
        );

        return res.status(201).json({
            token,
            userId: newUser._id
        });

    } catch (err) {
        console.error("Error during signup:", err.message);
        return res.status(500).send("Server error");
    }
}


// LOGIN
async function login(req, res) {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            return res.status(400).json({
                message: "Invalid Credentials!"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid Credentials!"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET_KEY,
            { expiresIn: "1h" }
        );

        return res.json({
            token,
            userId: user._id
        });

    } catch (err) {
        console.error("Error during login:", err.message);
        return res.status(500).send("Server Error");
    }
}


// GET ALL USERS
async function getAllUsers(req, res) {
    try {
        const users = await User.find({})
            .select("-password");

        return res.status(200).json(users);

    } catch (err) {
        console.error("Error during fetching:", err.message);
        return res.status(500).send("Server Error");
    }
}


// GET USER PROFILE
async function getUserProfile(req, res) {
    const currentID = req.params.id;

    try {
        if (!mongoose.Types.ObjectId.isValid(currentID)) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const user = await User.findById(currentID)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const repositories = await Repository.find({ owner: currentID })
            .populate("issues")
            .sort({ name: 1 });

        return res.status(200).json({
            message: "Profile fetched successfully",
            user,
            repositories
        });

    } catch (err) {
        console.error("Error during fetching:", err.message);
        return res.status(500).send("Server Error");
    }
}


// UPDATE USER PROFILE
async function updateUserProfile(req, res) {
    const currentID = req.params.id;
    const { email, password } = req.body;

    try {
        if (!mongoose.Types.ObjectId.isValid(currentID)) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const updateFields = {};

        if (email) {
            updateFields.email = email;
        }

        if (password) {
            const salt = await bcrypt.genSalt(10);
            updateFields.password = await bcrypt.hash(password, salt);
        }

        const updatedUser = await User.findByIdAndUpdate(
            currentID,
            { $set: updateFields },
            {
                new: true,
                runValidators: true
            }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        return res.status(200).json(updatedUser);

    } catch (err) {
        console.error("Error during updating:", err.message);
        return res.status(500).send("Server Error!!");
    }
}


// DELETE USER PROFILE
async function deleteUserProfile(req, res) {
    const currentID = req.params.id;

    try {
        if (!mongoose.Types.ObjectId.isValid(currentID)) {
            return res.status(400).json({
                message: "Invalid User ID"
            });
        }

        const deletedUser = await User.findByIdAndDelete(currentID);

        if (!deletedUser) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        return res.status(200).json({
            message: "User Profile Deleted!!"
        });

    } catch (err) {
        console.error("Error during deleting:", err.message);
        return res.status(500).send("Server Error!!");
    }
}


module.exports = {
    getAllUsers,
    signUp,
    login,
    getUserProfile,
    updateUserProfile,
    deleteUserProfile
};
