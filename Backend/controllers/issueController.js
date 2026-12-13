const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const Issue = require("../models/issueModel");

function getRepositoryId(req) {
    return req.params.repositoryId || req.body.repositoryId || req.query.repositoryId;
}

async function createIssue(req, res) {
    const repositoryId = getRepositoryId(req);
    const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
    const description = typeof req.body.description === "string"
        ? req.body.description.trim()
        : "";

    if (!mongoose.Types.ObjectId.isValid(repositoryId)) {
        return res.status(400).json({ error: "A valid repository ID is required." });
    }
    if (!title || !description) {
        return res.status(400).json({ error: "Issue title and description are required." });
    }

    try {
        const repository = await Repository.findById(repositoryId);
        if (!repository) {
            return res.status(404).json({ error: "Repository not found." });
        }

        const issue = await Issue.create({
            title,
            description,
            repository: repositoryId,
        });
        repository.issues.addToSet(issue._id);
        await repository.save();

        return res.status(201).json(issue);
    } catch (err) {
        console.error("Error during issue creation:", err.message);
        return res.status(500).json({ error: "Unable to create issue." });
    }
}

async function updateIssueById(req, res) {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid issue ID." });
    }

    const { title, description, status } = req.body;
    if (status !== undefined && !["open", "closed"].includes(status)) {
        return res.status(400).json({ error: "Issue status must be open or closed." });
    }

    try {
        const issue = await Issue.findById(id);
        if (!issue) {
            return res.status(404).json({ error: "Issue not found." });
        }

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({ error: "Issue title cannot be empty." });
            }
            issue.title = title.trim();
        }
        if (description !== undefined) {
            if (typeof description !== "string" || !description.trim()) {
                return res.status(400).json({ error: "Issue description cannot be empty." });
            }
            issue.description = description.trim();
        }
        if (status !== undefined) {
            issue.status = status;
        }

        await issue.save();
        return res.json(issue);
    } catch (err) {
        console.error("Error during issue update:", err.message);
        return res.status(500).json({ error: "Unable to update issue." });
    }
}

async function deleteIssueById(req, res) {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid issue ID." });
    }

    try {
        const issue = await Issue.findByIdAndDelete(id);
        if (!issue) {
            return res.status(404).json({ error: "Issue not found." });
        }
        await Repository.findByIdAndUpdate(issue.repository, {
            $pull: { issues: issue._id },
        });

        return res.json({ message: "Issue deleted successfully." });
    } catch (err) {
        console.error("Error during issue deletion:", err.message);
        return res.status(500).json({ error: "Unable to delete issue." });
    }
}

async function getAllIssues(req, res) {
    const repositoryId = getRepositoryId(req);
    if (repositoryId && !mongoose.Types.ObjectId.isValid(repositoryId)) {
        return res.status(400).json({ error: "Invalid repository ID." });
    }

    try {
        const filter = repositoryId ? { repository: repositoryId } : {};
        const issues = await Issue.find(filter).sort({ _id: -1 });
        return res.json(issues);
    } catch (err) {
        console.error("Error during issue fetching:", err.message);
        return res.status(500).json({ error: "Unable to fetch issues." });
    }
}

async function getIssueById(req, res) {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "Invalid issue ID." });
    }

    try {
        const issue = await Issue.findById(id);
        if (!issue) {
            return res.status(404).json({ error: "Issue not found." });
        }

        return res.json(issue);
    } catch (err) {
        console.error("Error during issue fetching:", err.message);
        return res.status(500).json({ error: "Unable to fetch issue." });
    }
}

module.exports = {
    createIssue,
    updateIssueById,
    deleteIssueById,
    getAllIssues,
    getIssueById,
}


