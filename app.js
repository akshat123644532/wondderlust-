// ===============================
// EXPRESS SETUP
// ===============================

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");

// ===============================
// SESSION & FLASH
// ===============================

const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");

// ===============================
// PASSPORT
// ===============================

const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const User = require("./models/user.js");

// ===============================
// ROUTES
// ===============================

const listing = require("./routes/listing.js");
const userRouter = require("./routes/user.js");

// ===============================
// MONGODB ATLAS URL
// ===============================

const MONGO_URL =
"mongodb+srv://akshatsolanki106_db_user:phyDtfcbI2nPgN4L@cluster0.stqguvr.mongodb.net/WonderLust?retryWrites=true&w=majority";

// ===============================
// DATABASE CONNECTION
// ===============================

async function main() {
  await mongoose.connect(MONGO_URL);
  console.log("✅ Connected to MongoDB Atlas");
}

main().catch((err) => console.log(err));

// ===============================
// EJS SETUP
// ===============================

app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ===============================
// MIDDLEWARE
// ===============================

app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use("/uploads", express.static("uploads"));

// ===============================
// SESSION STORE (MONGODB)
// ===============================

const store = MongoStore.create({
  mongoUrl: MONGO_URL,
  collectionName: "sessions",
  touchAfter: 24 * 3600
});

store.on("error", function (e) {
  console.log("SESSION STORE ERROR", e);
});

// ===============================
// SESSION OPTIONS
// ===============================

const sessionOptions = {
  store: store,
  secret: "mysupersecretcode",
  resave: false,
  saveUninitialized: false,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));
app.use(flash());

// ===============================
// PASSPORT SETUP
// ===============================

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

// ===============================
// GLOBAL VARIABLES
// ===============================

app.use((req, res, next) => {
  res.locals.currUser = req.user;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

// ===============================
// ROUTES
// ===============================

// redirect homepage to listings
app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use("/", userRouter);
app.use("/listings", listing);

// ===============================
// 404 ERROR
// ===============================

app.use((req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});

// ===============================
// ERROR HANDLER
// ===============================

app.use((err, req, res, next) => {
  let { statusCode = 500, message = "Something went wrong!" } = err;

  if (res.headersSent) {
    return next(err);
  }

  res.status(statusCode).send(message);
});

// ===============================
// SERVER
// ===============================

const port = process.env.PORT || 8080;

app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});