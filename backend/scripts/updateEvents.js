const mongoose = require("mongoose");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", "config", ".env") });

const DB_URL = process.env.DB_URL || "mongodb://localhost:27017/ecommerce_shopify";

mongoose.connect(DB_URL).then(async () => {
    console.log("Connected to database...");
    
    // We don't need the full schema just to update dates
    const Event = mongoose.model("Event", new mongoose.Schema({
        start_Date: Date,
        Finish_Date: Date,
        status: String
    }));

    const now = new Date();
    const startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000); // 1 day ago
    const finishDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days later

    const result = await Event.updateMany({}, {
        $set: {
            start_Date: startDate,
            Finish_Date: finishDate,
            status: "Running"
        }
    });

    console.log(`${result.modifiedCount} events updated successfully.`);
    console.log(`New Start Date: ${startDate.toISOString()}`);
    console.log(`New Finish Date: ${finishDate.toISOString()}`);
    
    process.exit();
}).catch(err => {
    console.error("Database connection error:", err);
    process.exit(1);
});
