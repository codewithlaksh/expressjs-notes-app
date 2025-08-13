import { Router } from "express";
import { Note } from "../models/Note.js";

const router = Router();

router.get("/", async (req, res) => {
  let notes;
  if (!req.user) {
    notes = null;
  } else {
    notes = await Note.find({ user: req.user }).lean();
  }
  res.render("index", { title: "Home", notes });
});

router
  .route("/edit-note/:noteId")
  .get(async (req, res) => {
    if (!req.user) {
      res.redirect("/");
    } else {
      const note = await Note.findById(req.params.noteId).lean();

      if (req.user._id.toString() !== note.user.toString()) {
        res.redirect("/");
      } else {
        res.render("editNote", { title: "Edit Note", note });
      }
    }
  })
  .post(async (req, res) => {
    if (!req.user) {
      res.redirect("/");
    } else {
      const note = await Note.findById(req.params.noteId).lean();

      if (req.user._id.toString() !== note.user.toString()) {
        res.redirect("/");
      } else {
        const { title, description } = req.body;
        const completed = req.body.completed ?? "off";

        const updatedNote = await Note.findByIdAndUpdate(req.params.noteId, {
          $set: { 
            title, 
            description,
            isCompleted: completed == "on" ? true : false
          },
        });
        res.redirect("/");
      }
    }
  });

router.post("/add-note", async (req, res) => {
  if (!req.user) {
    res.redirect("/");
  } else {
    const { title, description } = req.body;
    const newNote = await Note.create({ title, description, user: req.user });
    res.redirect("/");
  }
});

router.get("/delete-note/:noteId", async (req, res) => {
  if (!req.user) {
    res.redirect("/");
  } else {
    const note = await Note.findById(req.params.noteId).lean();

    if (req.user._id.toString() !== note.user.toString()) {
        res.redirect("/");
      } else {
        await Note.findByIdAndDelete(req.params.noteId);
        res.redirect("/");
      }
  }
});

export { router as NotesRouter };
