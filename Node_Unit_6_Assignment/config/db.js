const mongoose = require("mongoose");

const dbConnect = async () => {
    try 
    {
        const conn = await mongoose.connect(process.env.MONGO_URL); 
        
        console.log(`MongoDB Connected : ${conn.connection.host}`);
        console.log(`Server name : ${conn.connection.name}`);
        
    } catch (error) 
    {
        console.error("MongoDB connection failed: ", error.message);
        process.exit(1); //Stops server when connection is failed
    }
};

module.exports = dbConnect;