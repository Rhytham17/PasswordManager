const express = require("express");
const dotenv = require("dotenv");
const { MongoClient } = require("mongodb");
const bodyparser = require('body-parser');
const cors = require('cors');

dotenv.config();

const url = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017';
const client = new MongoClient(url);

const dbName = 'passop';
const app = express();
const port = process.env.PORT || 3000;
app.use(bodyparser.json());
app.use(cors());

// Get all the passwords
app.get("/", async (req, res) => {
    try {
        const db = client.db(dbName);
        const collection = db.collection("passwords");
        const findResult = await collection.find({}).toArray();
        res.json(findResult);
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: "Failed to fetch passwords" });
    }
});

// Save a password
app.post("/", async (req, res) => {
    try {
        const password = req.body;
        const db = client.db(dbName);
        const collection = db.collection("passwords");
        const findResult = await collection.insertOne(password);
        res.send({ success: true, result: findResult });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: "Failed to save password" });
    }
});

// Delete a password by id
app.delete("/", async (req, res) => {
    try {
        const { id } = req.body || {};
        if (!id) {
            return res.status(400).send({ success: false, error: "Missing password id" });
        }
        const db = client.db(dbName);
        const collection = db.collection("passwords");
        const findResult = await collection.deleteOne({ id });
        res.send({ success: true, result: findResult });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, error: "Failed to delete password" });
    }
});

async function startServer() {
    try {
        await client.connect();
        console.log(`Connected to MongoDB at ${url}`);
        app.listen(port, () => {
            console.log(`PassOP backend listening on http://localhost:${port}`);
        });
    } catch (err) {
        console.error("Failed to connect to MongoDB:", err);
        process.exit(1);
    }
}

startServer();