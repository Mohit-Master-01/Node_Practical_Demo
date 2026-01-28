//Importing required packages
const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const multer = require("multer");

require("dotenv").config(); //Load environment variables from .enc file
//dotenv -> safety locker for confidential files

//Initialize express
const app = express()

app.use(express.json()); //Middleware to parse JSON requires bodies

//database
let user = {};

//Multer set up for file uploads by setting up into suitcases for safety

const storage = multer.diskStorage({
    destination : function(req,file,cb){
        cb(null, "Uploads/"); //Save files to desired folder
    },

    filename: function(req, file, cb){
        //create a unique filename : timestamp + original name
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({storage});

//JWT Verification middleware - checks Guard checks ID (token) 

function verifyToken(req, res, next){
    //Get token from authentication header
    const authHeader = req.headers.authorization;

    //check if token exists
    if(!authHeader){
        return res.status(401).json({error : "No token provided"});
    }

    // Extract token from "Bearer <token>" for postman
    const token = authHeader.split(" ")[1];

    try {
        
        //Verify the token using our secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        //attach user info to request object
        req.user = decoded;

        //allow request to continue to the next middleware/route
        next();

    } catch (error) {
        res.status(401).json({error : "Invalid token"});
    }
}

//Routes

//Home routes

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to the user authentication API",
        endpoints : {
            signup : "POST /signup",
            login : "POST /login",
            upload : "POST /upload (requires token)",
            profile : "GET /profile (requires token)"
        }
    });
});

//Signup route

app.post("/signup", async(req, res) => {
    try {
        
        const {username, password} = req.body;

        //Validate input
        if(!username || !password){
            return res.status(400).json({error : "Username and Password are required"});
        }

        //Hash the password with bcrypt
        const hashedPassword = await bcrypt.hash(password, 10); //10 = salt rounds (complexity of hashing)

        //Store user (in real app save to db)
        user = {
            username : username,
            password : hashedPassword
        };

        console.log("User registered :", username);
        console.log("Hashed Password :", hashedPassword);

        res.status(201).json({message : "User Registered Successfully"});

    } catch (error) {
        res.status(500).json({error : "Server error"});
    }
});


//Login route
// What happens here:
// 1. Compare password with stored hash
// 2. If match → generate JWT token
// 3. Token proves user identity (like a movie ticket)
// Analogy: JWT works like a movie ticket - ticket is checked, not your face

app.post("/login", async (req, res) => {

    try {
        
        const {username, password} = req.body;

        if(!username || !password){
            return res.status(400).json({error : "Username and password are required"});
        }

        //Check if username exists
        if(!user.username){
            return res.status(400).json({error : "Please signup first"});
        }

        //check if username matched
        if(user.username !== username){
            return res.status(401).json({error : "Invalid username or password"});
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){
            return res.status(401).json({error : "Invalid username or password"});
        }

        //Password matched! Generate JWT token
        const token = jwt.sign(
            {userId : 1, username: user.username}, 
            process.env.JWT_SECRET,
            {expiresIn : "1h"}
        );

        console.log("User logged in: ", user.username);
        console.log("Token generated :",token);

        res.json({
            message : "Login successfully",
            token : token
        });

    } catch (error) {
     res.status(500).json({error : "Server error"});   
    }
});


//Protected file upload route
// This route is protected and handles file upload
// Flow: Request → verifyToken → multer → Route Handler → Response

app.post("/upload", verifyToken, upload.single("photo"), (req, res) => {
    //Check if file was uploaded
    if(!req.file){
        return res.status(400).json({error : "No file uploaded"});
    }

    console.log("File uploaded: ", req.file);

    res.json({
        message : "Profile photo uploaded successfully",
        filename : req.file.filename,
        path : req.file.path     
    });
});

app.get("/profile", verifyToken, (req, res) => {
    
    //req.user comes from JWT payload

    res.json({
        message : "User profile fetched successfully",
        profile : {
            userId : req.user.userId,
            username : req.user.username
        }
    });
});

//Start server

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log("Available endpoints");
    console.log("POST /signup - Register new user");
    console.log("POST /login - Login and get token");
    console.log("POST /profile - View Profile (protected");
    console.log("POST /upload - Upload photo (protected)");

})