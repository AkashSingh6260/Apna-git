const fs = require('fs');
const { copyFile } = require('fs/promises');
const path = require('path');
const { promisify } = require('util');

const readdir = promisify(fs.readdir);
const readFile = promisify(fs.readFile);

async function revertRepo(commitId) {
    const repoPath = path.resolve(process.cwd() , ".apnaGit");
    const commitsPath = path.join(repoPath , "commits");

    try{
        const commitDir = path.join(commitsPath , commitId);
        const files = await readdir(commitDir);
        const parentDir = path.resolve(repoPath , "..");

        for(const file of files){
            await copyFile(path.join(commitDir , file) , path.join(parentDir , file));
        }

        console.log(`Commit ${commitId} reverted successfully!`)
    }
    catch(err){
        console.error("file is not reverted" , err);
    }
}

module.exports = {revertRepo};