const Task = require("../models/Task");
const task = require("../models/Task");

//Create Task
exports.createTask = async(req, res) => {
    try {
        
        const taskData = {
            ...req.body,
            user: req.user.id
        };

        if(req.file){
            taskData.attachment = {
                fileName: req.file.filename,
                filePath: req.file.path,
                fileType: req.file.mimetype,
                fileSize: req.file.size
            };
        }

        const task = await Task.create(taskData);
        res.status(201).json({message: "Task created successfully", task});

    } catch (error) {
        res.status(500).json({message: "Server Error: " + error.message});
    }
};

//Get All Tasks for a User
exports.getAllTasks = async(req,res) => {
    try {
        
        const tasks = await Task.find({user: req.user.id});
        res.json({tasks});

    } catch (error) {
        res.status(500).json({message: "Server Error: " + error.message});       
    }
};

//Get Single Task
exports.getTaskById = async(req, res) => {
    try {
        
        const task = await Task.findOne({
            _id: req.params.id,
            user: req.user.id
        });

        if(!task){
            return res.status(404).json({message: "Task not found"});
        }

        res.json({task});

    } catch (error) {
        res.status(500).json({message: "Server Error: " + error.message});
    }
};

//Update Task
exports.updateTask = async(req, res) => {
    try {
        
        const task = await Task.findOneAndUpdate(
            {_id: req.params.id, user: req.user.id},
            req.body,
            {new: true, runValidators: true}
        );

        if(!task){
            return res.status(404).json({message: "Task not found"});
        }

        res.json({task});

    } catch (error) {
        res.status(500).json({message: "Server Error: " + error.message});
    }
};

//Delete Task
exports.deleteTask = async(req, res) => {
    try {
        
        const task = await Task.findOneAndDelete(
            {_id: req.params.id, user: req.user.id}
        );

        if(!task){
            return res.status(404).json({message: "Task not found"});
        }

        res.json({message: "Task deleted successfully"});

    } catch (error) {
        res.status(500).json({message: "Server Error: " + error.message});
    }
}