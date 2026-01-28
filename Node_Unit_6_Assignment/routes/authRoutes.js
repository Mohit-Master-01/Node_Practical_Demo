const express = require("express");
const {registerUser, loginUser} = require("../controllers/authController");

const router = express.Router();

// Wrapper function to handle async errors
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

router.post("/register", asyncHandler(registerUser));
router.post("/login", asyncHandler(loginUser));

module.exports = router;