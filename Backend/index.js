const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const http = require("http");
const {Server} = require("socket.io");
const mainRouter = require("./routes/main.router")

const yargs = require('yargs');
const { hideBin } = require("yargs/helpers");

const { initRepo } = require('./controllers/init')
const { addRepo } = require('./controllers/add');
const { commitRepo } = require('./controllers/commit');
const { revertRepo } = require('./controllers/revert');
const { pushRepo } = require('./controllers/push');
const { pullRepo } = require('./controllers/pull');
const { akash } = require('./controllers/akash')

dotenv.config();

yargs(hideBin(process.argv))
.command('start' , "Starting a Server" , {} , startServer)
.command('init' , "Initialise a new repository" , {} , initRepo)
.command('commit <message>' , "Commit the staged files" , (yargs)=>{
    yargs.positional(
        "message",{
            describe: "Commit message",
            type:"string",
        }
    )
},
(argv)=>{
    commitRepo(argv.message);
})
.command('push' , 'Push commit to S3' , {} , pushRepo)
.command('pull' , 'Pull commit to S3' , {} , pullRepo)
.command('revert <commitId>' , "Revert to a specific commit",(yargs)=>{
    yargs.positional('commitId' , {
        describe:"commit Id to revert to",
        type:"string",
    });
},
(argv)=>{
    revertRepo(argv.commitId);
})
.command('add <file>' , "add a file to the repository" , (yargs)=>
    {yargs.positional("file" , {
        describe:"File to add to the staging area",
        type:"string",
    });
} , (argv)=>{
    addRepo(argv.file);
})
.command('heloakash' , "hello to akash" , {} , akash)
.demandCommand(1 , "You need at least one command").help().argv;

function startServer() {
    const app = express();
    const port = process.env.PORT || 3000;

    app.use(bodyParser.json());
    app.use(express.json());

    const mongoURI = process.env.MONGODB_URI;

    mongoose
    .connect(mongoURI)
    .then(()=>console.log("MongoDB connected!!"))
    .catch((err)=>console.error("Unable to connect : " , err));

    app.use(cors({origin:"*"}));
    
    app.use("/" , mainRouter);

    let user = "test";

    const httpServer = http.createServer(app);
    const io = new Server(httpServer , {
        cors:{
            origin:"*",
            methods:["GET" , "POST"],
        },
    });

    io.on("connection" , (socket)=>{
        socket.on("joinRoom" , (userId)=>{
            user = userId;
            console.log("====");
            console.log(user);
            console.log("====");
            socket.join(userId);
        });
    });

    const db = mongoose.connection;

    db.once("open" , async() => {
        console.log("CRUD operations called");
    })

    httpServer.listen(port , ()=>{
        console.log(`Server is running on PORT ${port}`);
    })
}
