const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
    destination: (res, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowTypes = ["image/jpeg", "image/png", "application/pdf"];

    if(allowTypes.includes(file.mimetype)){
        cb(null, true);
    }
    else{
        cb(new Error("Only JPEG, JPG, and PNG files are allowed"))
    }
};


const upload = multer({
    storage,
    limits: {fileSize: 5 * 1024 * 1024},
    fileFilter
});

module.exports = upload;