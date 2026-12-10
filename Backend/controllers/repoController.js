const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");


async function createRepository (req , res){
    const { owner , name , issues , content , description , visibility } = req.body;

    try{
        if(!name){
            return res.status(400).json({ error: "Repository name is required!"})
        }

        if(!mongoose.Types.ObjectId.isValid(owner)){
            return res.status(400).json({error : "User ID is required  "})
        }

        const newRepository = new Repository({
            name , 
            description,
            visibility,
            owner,
            content,
            issues,
        });

        const result = await newRepository.save();

        res.status(201).json({
            message:"Repository created!" , repositoryID: result._id,
        });
    }
    catch(err){
        console.error("Error during Repo Creation : " , err.message);
        res.status(500).send("Server Error!!");
    }
}

async function getAllRepositories (req , res){

    try{
        const repositories = await Repository.find({}).populate("owner").populate("issues");

        res.json(repositories);
    }
    catch(err){
        console.error("Error during fetching repositories : " , err.message);
        res.status(500).send("Server Error!!");
    }
}

async function fetchRepositoryById (req , res){
    const repoID = req.params.id;
    try{
        const repository = await Repository.find({_id:repoID}).populate("owner").populate("issues");

        res.json(repository);
    }
    catch(err){
        console.error("Error during fetching repository by Id : " , err.message);
        res.status(500).send("Server Error!!");
    }
}

async function fetchRepositoryByName (req , res){
    const repoName = req.params.name;
    try{
        const repository = await Repository.find({name:repoName}).populate("owner").populate("issues");

        res.json(repository);
    }
    catch(err){
        console.error("Error during fetching repository by Id : " , err.message);
        res.status(500).send("Server Error!!");
    }
}

async function fetchRepositoryForCurrentUser (req , res){
    res.send("Repository Details Fetched!!")
}

async function updateRepositoryById (req , res){
    res.send("Repository updated!");
}

async function toggleVisibilityById (req , res){
     res.send("Visibility Toggled!");
}

async function deleteRepositoryById (req , res){
    res.send("Repository deleted!");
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