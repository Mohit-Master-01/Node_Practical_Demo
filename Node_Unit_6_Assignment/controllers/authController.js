const User = require("../models/User"); 
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

//Register User
exports.registerUser = async(req, res) => {
    try {
        
        const{name, email, password} = req.body;

        //Checks if user already exists
        const userExists = await User.findOne({email});
        if(userExists){
            return res.status(400).json({message: "User already exists"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({message: "User registered successfully"});
    } catch (error) {
        res.status(500).json({message: "Server Error" + error.message});
    }
};

//Login User
exports.loginUser = async(req, res) => {
    try {
        
        const {email, password} = req.body;

        //Validate input
        if(!email || !password) {
            return res.status(400).json({message: "Email and password are required"});
        }

        //Invalid credentials
        const user = await User.findOne({email});

        if(!user){
            return res.status(401).json({message: "Email does not exist"});
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if(!isPasswordValid){
            return res.status(401).json({message: "Invalid Password"});
        }

        const token = jwt.sign(
            {id: user._id, email: user.email},
            process.env.JWT_SECRET,
            {expiresIn: "1d"}
        );

        res.status(200).json({message: "Login Successful", token});

    } catch (error) {
         res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};