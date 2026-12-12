
import express from "express";
import "dotenv/config";
import mongoose from "mongoose";

// Instantiate Express
const app = express();

// Configure EJS
app.set("view engine", "ejs");

// Serve static files
app.use(express.static("public"));

// Parse form data
app.use(express.urlencoded({ extended: true }));

// Todo Schema
const todoSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        default: "",
        trim: true,
    },
    date: {
        type: Date,
        default: Date.now,
    },
});

// Todo Model
const Todo = mongoose.model("Todo", todoSchema);

// MongoDB connection
const dbConnection = mongoose.connect(process.env.MONGO_URI);

// Ensure database connection before handling routes
app.use(async (req, res, next) => {
    try {
        await dbConnection;
        next();
    } catch (error) {
        console.error("Database connection failed:", error);
        res.status(500).send("Database connection failed");
    }
});

// 1. Read all Todos
app.get("/", async (req, res) => {
    try {
        const todos = await Todo.find().sort({ date: -1 });
        res.render("home", { todos });
    } catch (error) {
        console.error("Error fetching todos:", error);
        res.status(500).send("Error fetching todos");
    }
});

// 2. Create Todo
app.post("/todo", async (req, res) => {
    try {
        await Todo.create({
            title: req.body.title?.trim(),
            description: req.body.description?.trim(),
        });

        res.redirect("/");
    } catch (error) {
        console.error("Error creating todo:", error);
        res.status(500).send("Error creating todo");
    }
});

// 3. Update Todo
app.post("/todo/:id", async (req, res) => {
    try {
        await Todo.findByIdAndUpdate(
            req.params.id,
            {
                title: req.body.title?.trim(),
                description: req.body.description?.trim(),
            },
            { runValidators: true }
        );

        res.redirect("/");
    } catch (error) {
        console.error("Error updating todo:", error);
        res.status(500).send("Error updating todo");
    }
});

// 4. Delete Todo
app.delete("/todo/:id", async (req, res) => {
    try {
        await Todo.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error deleting todo:", error);
        res.status(500).json({ success: false });
    }
});

// Local development server
if (!process.env.VERCEL) {
    dbConnection
        .then(() => {
            console.log("Connected to database");

            app.listen(4000, () => {
                console.log("Server running at http://localhost:4000");
            });
        })
        .catch((error) => {
            console.error("Error connecting to database:", error);
        });
}

// Export Express application for Vercel
export default app;
