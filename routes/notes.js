const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const {
    getNotes,
    addNote,
    deleteNote
} = require("../controllers/notesController");

// Multer Storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(
            null,
            Date.now() + path.extname(file.originalname)
        );
    }
});

const upload = multer({ storage });

// Routes
router.get("/", getNotes);

router.post("/", upload.single("file"), addNote);

router.delete("/:id", deleteNote);

module.exports = router;