const fs = require("fs");
const path = require("path");

const notesFile = path.join(__dirname, "../data/notes.json");

/* ===========================
   Read Notes
=========================== */

function readNotes() {

    if (!fs.existsSync(notesFile)) {
        fs.writeFileSync(notesFile, "[]");
    }

    const data = fs.readFileSync(notesFile, "utf8");

    return JSON.parse(data);

}

/* ===========================
   Write Notes
=========================== */

function writeNotes(notes) {

    fs.writeFileSync(
        notesFile,
        JSON.stringify(notes, null, 4)
    );

}

/* ===========================
   GET /api/notes
=========================== */

const getNotes = (req, res) => {

    const notes = readNotes();

    res.json(notes);

};

/* ===========================
   POST /api/notes
=========================== */

const addNote = (req, res) => {

    try {

        const notes = readNotes();

        const newNote = {

            id: Date.now(),

            title: req.body.title,

            subject: req.body.subject,

            description: req.body.description,

            uploader: req.body.uploader,

            date: new Date().toLocaleDateString(),

            file: req.file ? req.file.filename : ""

        };

        notes.push(newNote);

        writeNotes(notes);

        res.status(201).json({
            message: "Note uploaded successfully",
            note: newNote
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Failed to upload note"
        });

    }

};

/* ===========================
   DELETE /api/notes/:id
=========================== */

const deleteNote = (req, res) => {

    try {

        let notes = readNotes();

        const note = notes.find(
            n => n.id == req.params.id
        );

        if (!note) {

            return res.status(404).json({
                message: "Note not found"
            });

        }

        if (note.file) {

            const filePath = path.join(
                __dirname,
                "../uploads",
                note.file
            );

            if (fs.existsSync(filePath)) {

                fs.unlinkSync(filePath);

            }

        }

        notes = notes.filter(
            n => n.id != req.params.id
        );

        writeNotes(notes);

        res.json({
            message: "Note deleted successfully"
        });

    } catch (err) {

        console.error(err);

        res.status(500).json({
            message: "Failed to delete note"
        });

    }

};
module.exports = {

    getNotes,

    addNote,

    deleteNote

};