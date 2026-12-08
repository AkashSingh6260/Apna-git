const fs = require('fs').promises;
const path = require('path');

async function addRepo(filePath) {
    const repoPath = path.resolve(process.cwd(), ".apnaGit");
    const stagingPath = path.join(repoPath, "staging");

    try {
        await fs.mkdir(stagingPath, { recursive: true });
        const sourcePath = path.resolve(filePath);
        const fileName = path.basename(sourcePath);
        await fs.copyFile(sourcePath, path.join(stagingPath, fileName));
        console.log(`File ${fileName} added to the staging area!`);
    }
    catch (err) {
        console.error("Error adding file : ", err);
    }
}

module.exports = {addRepo}