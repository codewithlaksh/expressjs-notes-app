import express from "express";
import { engine } from "express-handlebars";
import { NotesRouter } from "./src/routes/notes.js";
import { connectDb } from "./src/db/index.js";
import "dotenv/config";
import passportConfig from "./src/config/passport.config.js";
import passport from "passport";
import session from "express-session";
import MongoStore from "connect-mongo";
import { AuthRouter } from "./src/routes/auth.js";

const app = express();
const port = 8080;

connectDb();

app.engine(
  "hbs",
  engine({
    extname: "hbs",
    defaultLayout: "base",
  })
);
app.set("view engine", "hbs");

app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.locals.siteTitle = "My Notes App";
  res.locals.siteDesc = "Manage your notes on the cloud";
  next();
});

passportConfig(passport);

// Express session middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: new MongoStore({
      mongoUrl: process.env.MONGODB_URI,
    }),
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

app.use((req, res, next) => {
  if (req.user) {
    res.locals.user = { name: req.user.name.split(' ')[0], picture: req.user.picture };
  } else {
    res.locals.user = null;
  }
  next();
});

app.use("/", NotesRouter);
app.use("/auth", AuthRouter);

app.listen(port, () => {
  console.log(`Notes app listening on port ${port}`);
});
