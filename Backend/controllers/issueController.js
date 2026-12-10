const createIssue = (req , res)=>{
    res.send("Issue Created!");
};

const updateIssueById = (req , res)=>{
    res.send("Issue Updated!");
};

const deleteIssueById = (req , res)=>{
    res.send("Issue Deleted!");
}

const getAllIssues = (req , res)=>{
    res.send("Issue deleted")
}

const getIssueById = (req , res)=>{
    res.send("Issue details Fetched!")
}

module.exports = {
    createIssue,
    updateIssueById,
    deleteIssueById,
    getAllIssues,
    getIssueById,
}


