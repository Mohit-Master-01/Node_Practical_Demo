const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");
const {
    createTask, 
    getAllTasks, 
    getTaskById, 
    updateTask, 
    deleteTask 
} = require("../controllers/taskController");

const router = express.Router();

router.use(authMiddleware);

router.post("/", upload.single("attachment"), createTask);
router.get("/", getAllTasks);
router.get("/:id", getTaskById);
router.put("/:id", upload.single("attachment"), updateTask);
router.delete("/:id", deleteTask);

module.exports = router;