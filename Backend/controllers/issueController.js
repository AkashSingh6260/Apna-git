const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");


async function createIssue(req , res) {
    const {title , description} = res.body;
    const {id} = req.params;

    try{
        const issue = new Issue ({
        title,
        description,
        repository:id,
    });

    await issue.save();

    res.status(201).json(issue);
    }
    catch(err){
        console.error("Error during issue Creation : " , err.message);
        res.status(500).send("Server Error!!"); 
    }
    
}

async function updateIssueById(req , res) {
    const {id} = req.params;
    const {title , description , status} = req.body;

    try{
        const issue = await Issue.findById(id);
        if(!issue){
            return res.status(404).json({error:"Issue not Found!"})
        }

        issue.title = title;
        issue.description = description;
        issue.status = status;

    await issue.save();

    res.json(issue , {message:"Issue updated"});

    }
    catch(err){
        console.error("Error during issue Creation : " , err.message);
        res.status(500).send("Server Error!!"); 
    }
}

async function deleteIssueById(req , res) {
    const {id} = req.params;

    try{
        const issue = await Issue.findByIdAndDelete(id);
        if(!issue){
            return res.status(404).json({error:"Issue not Found!"})
        }

    res.json({message:"Issue Deleted"});
    
    }
    catch(err){
        console.error("Error during issue deletion by id : " , err.message);
        res.status(500).send("Server Error!!"); 
    }
}

async function getAllIssues(req , res) {
    const {id}=req.params;

    try{
        const issues = Issue.find({ repository: id});

        if(!issues){
            return res.status(404).json({error:"Issues not Found!"})
        }
        res.status(200).json(issues)
    }
    catch(err){
        console.error("Error during issue fetching : " , err.message);
        res.status(500).send("Server Error!!"); 
    }
}

async function getIssueById(req , res) {
     const {id} = req.params;

    try{
        const issue = await Issue.findById(id);
        if(!issue){
            return res.status(404).json({error:"Issue not Found!"})
        }

    res.json(issue);

    }
    catch(err){
        console.error("Error during issue Creation : " , err.message);
        res.status(500).send("Server Error!!"); 
    }
}

module.exports = {
    createIssue,
    updateIssueById,
    deleteIssueById,
    getAllIssues,
    getIssueById,
}


