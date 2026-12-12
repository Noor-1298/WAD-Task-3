
import express from "express";
import "dotenv/config";
import mongoose from "mongoose";

// Instantiate Express
const app = express();

const PORT = 4000;


// Configure EJS
app.set("view engine", "ejs");


// Serve static files from public folder
app.use(express.static("public"));


// Parse HTML form data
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


// Create Todo Model
const Todo = mongoose.model("Todo", todoSchema);


// =====================================
// 1. READ ALL TODOS
// =====================================

app.get("/", async (req, res) => {

    try {

        const todos = await Todo.find().sort({ date: -1 });

        res.render("home", { todos });

    } catch (error) {

        console.error("Error fetching todos:", error);

        res.status(500).send("Unable to retrieve todos.");

    }

});


// =====================================
// 2. CREATE TODO
// =====================================

app.post("/todo", async (req, res) => {

    try {

        const title = req.body.title?.trim();

        const description = req.body.description?.trim() || "";

        // Validate title
        if (!title) {

            return res.status(400).send("Todo title is required.");

        }

        // Create and save todo in MongoDB
        await Todo.create({

            title: title,

            description: description,

        });

        // Redirect to homepage
        res.redirect("/");

    } catch (error) {

        console.error("Error creating todo:", error);

        res.status(500).send("Unable to create todo.");

    }

});


// =====================================
// 3. UPDATE TODO
// =====================================

app.post("/todo/:id", async (req, res) => {

    try {

        const title = req.body.title?.trim();

        const description = req.body.description?.trim() || "";

        if (!title) {

            return res.status(400).send("Todo title is required.");

        }

        await Todo.findByIdAndUpdate(

            req.params.id,

            {
                title: title,
                description: description,
            },

            {
                runValidators: true,
            }

        );

        res.redirect("/");

    } catch (error) {

        console.error("Error updating todo:", error);

        res.status(500).send("Unable to update todo.");

    }

});


// =====================================
// 4. DELETE TODO
// =====================================

app.delete("/todo/:id", async (req, res) => {

    try {

        await Todo.findByIdAndDelete(req.params.id);

        res.status(200).json({

            success: true,

        });

    } catch (error) {

        console.error("Error deleting todo:", error);

        res.status(500).json({

            success: false,

        });

    }

});


// =====================================
// CONNECT TO MONGODB AND START SERVER
// =====================================

mongoose

    .connect(process.env.MONGO_URI)

    .then(() => {

        console.log("Connected to MongoDB successfully.");

        app.listen(PORT, () => {

            console.log(
                `Server is running at http://localhost:${PORT}`
            );

        });

    })

    .catch((error) => {

        console.error(
            "Error connecting to MongoDB:",
            error
        );

    });
