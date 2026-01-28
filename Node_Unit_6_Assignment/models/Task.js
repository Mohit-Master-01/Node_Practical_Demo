const mongoose = require("mongoose");
const { validate } = require("./User");

const taskSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Task title is required"],
            trim: true,
            minlength: [2, "Task title must be of 2 characters"],
            maxlength: [100, "Task title must NOT exceed 100 characters"]
        },

        description: {
            type: String,
            trim: true,
            maxlength: [500, "Description cannot exceed 500 characters"]
        },
        completed: {
            type: Boolean,
            default: false
        },
        priority:{
            type: String,
            enum: {
                values: ["low","medium","high"],
                message: "Priority must be low, medium, or high"
            },
            default: "medium"
        },
        dueDate: {
            type: Date,
            validate: {
                validator: function(value){
                    return value >= new Date();
                },
                message: "Due date cannot be in the past"
            }
        },
        attachment:{
            fileName: {
                type: String
            },
            filePath: {
                type: String
            },
            fileType: {
                type: String
            },
            fileSize: {
                type: Number,
                max: [5 * 1024 * 1024, "File size cannot exceed 5MB"]
            }
        },
        status: {
            type: String,
            enum: {
                values: ["pending","in-progress","completed"],
                message: "Status must be pending, in-progress, completed"
            },
            default: "pending"
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Task must be associated with a user"]
        }
    },
    {timestamps: true}
);

module.exports = mongoose.model("Task", taskSchema);