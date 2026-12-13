const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");

async function createRepository(req, res) {
    const { owner, name, description, visibility } = req.body;
    const trimmedName = typeof name === "string" ? name.trim() : "";

    if (!trimmedName) {
        return res.status(400).json({ error: "Repository name is required!" });
    }

    if (!mongoose.Types.ObjectId.isValid(owner)) {
        return res.status(400).json({ error: "A valid user ID is required." });
    }

    try {
        const user = await User.findById(owner);
        if (!user) {
            return res.status(404).json({ error: "Repository owner not found." });
        }

        const repository = await Repository.create({
            name: trimmedName,
            description: typeof description === "string" ? description.trim() : "",
            visibility: visibility !== false,
            owner,
        });

        await User.findByIdAndUpdate(owner, {
            $addToSet: { repositories: repository._id },
        });

        return res.status(201).json({
            message: "Repository created!",
            repository,
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ error: "A repository with that name already exists." });
        }
        console.error("Error during repo creation:", err.message);
        return res.status(500).json({ error: "Unable to create repository." });
    }
}

async function getAllRepositories(req, res) {
    try {
        const repositories = await Repository.find({ visibility: true })
            .populate("owner", "username")
            .populate("issues")
            .sort({ name: 1 });

        return res.json(repositories);
    } catch (err) {
        console.error("Error during fetching repositories:", err.message);
        return res.status(500).json({ error: "Unable to fetch repositories." });
    }
}

async function fetchRepositoryById(req, res) {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid repository ID." });
    }

    try {
        const repository = await Repository.findById(id)
            .populate("owner", "username email")
            .populate("issues")
            .sort({ name: 1 });

        if (!repository) {
            return res.status(404).json({ error: "Repository not found." });
        }
        return res.json(repository);
    } catch (err) {
        console.error("Error during fetching repository by ID:", err.message);
        return res.status(500).json({ error: "Unable to fetch repository." });
    }
}

async function fetchRepositoryByName(req, res) {
    try {
        const repository = await Repository.findOne({ name: req.params.name })
            .populate("owner", "username")
            .populate("issues");

        if (!repository) {
            return res.status(404).json({ error: "Repository not found." });
        }
        return res.json(repository);
    } catch (err) {
        console.error("Error during fetching repository by name:", err.message);
        return res.status(500).json({ error: "Unable to fetch repository." });
    }
}

async function fetchRepositoryForCurrentUser(req, res) {
    const { userID } = req.params;
    if (!mongoose.Types.ObjectId.isValid(userID)) {
        return res.status(400).json({ error: "Invalid user ID." });
    }

    try {
        const repositories = await Repository.find({ owner: userID })
            .populate("owner", "username")
            .populate("issues")
            .sort({ name: 1 });

        return res.json({ repositories });
    } catch (err) {
        console.error("Error during fetching user repositories:", err.message);
        return res.status(500).json({ error: "Unable to fetch user repositories." });
    }
}

async function updateRepositoryById(req, res) {
    const { id } = req.params;
    const { content, description } = req.body;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid repository ID." });
    }

    try {
        const repository = await Repository.findById(id);
        if (!repository) {
            return res.status(404).json({ error: "Repository not found." });
        }

        if (typeof description === "string") {
            repository.description = description.trim();
        }
        if (typeof content === "string" && content.length > 0) {
            repository.content.push(content);
        }

        await repository.save();
        return res.json({ message: "Repository updated successfully!", repository });
    } catch (err) {
        console.error("Error during repository update:", err.message);
        return res.status(500).json({ error: "Unable to update repository." });
    }
}

async function toggleVisibilityById(req, res) {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid repository ID." });
    }

    try {
        const repository = await Repository.findById(id);
        if (!repository) {
            return res.status(404).json({ error: "Repository not found." });
        }

        repository.visibility = !repository.visibility;
        await repository.save();
        return res.json({ message: "Repository visibility updated.", repository });
    } catch (err) {
        console.error("Error during toggling repository visibility:", err.message);
        return res.status(500).json({ error: "Unable to update repository visibility." });
    }
}

async function deleteRepositoryById(req, res) {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid repository ID." });
    }

    try {
        const repository = await Repository.findByIdAndDelete(id);
        if (!repository) {
            return res.status(404).json({ error: "Repository not found." });
        }

        await Promise.all([
            Issue.deleteMany({ repository: id }),
            User.findByIdAndUpdate(repository.owner, {
                $pull: { repositories: id, starRepos: id },
            }),
        ]);

        return res.json({ message: "Repository deleted successfully." });
    } catch (err) {
        console.error("Error during repository deletion:", err.message);
        return res.status(500).json({ error: "Unable to delete repository." });
    }
}


module.exports = {
    createRepository,
    getAllRepositories,
    fetchRepositoryById,
    fetchRepositoryByName,
    fetchRepositoryForCurrentUser,
    updateRepositoryById,
    toggleVisibilityById,
    deleteRepositoryById,
}