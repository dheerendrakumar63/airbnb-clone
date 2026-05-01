import "dotenv/config";

import MongoStore from "connect-mongo";
import cookieParser from "cookie-parser";
import express from "express";
import session from "express-session";
import mongoose from "mongoose";
import passport from "passport";
import LocalStrategy from "passport-local";

import ExpressError from "./utils/ExpressError.js";
import listingRouter from "./routes/listing.js";
import userRouter from "./routes/user.js";
import User from "./models/user.js";

const app = express();
const port = process.env.PORT || 8080;
const dbUrl = process.env.ATLASDB_URL;

mongoose.set("strictQuery", true);

const connectDB = async () => {
  await mongoose.connect(dbUrl);
  console.log("connected to DB");
};

await connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const store = MongoStore.create({
  mongoUrl: dbUrl,
  touchAfter: 24 * 3600,
});

store.on("error", (error) => {
  console.error("ERROR in MONGO SESSION STORE", error);
});

app.use(
  session({
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    },
  }),
);

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.get("/", (req, res) => {
  res.json({
    name: "Wanderlust API",
    version: "1.0.0",
    endpoints: {
      auth: ["/signup", "/login", "/logout"],
      listings: ["/listings", "/listings/:id", "/listings/:id/reviews"],
    },
  });
});

app.use("/listings", listingRouter);
app.use("/", userRouter);

app.use((req, res, next) => {
  next(new ExpressError(404, "Route Not Found"));
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const { statusCode = 500, message = "Something went wrong" } = err;

  return res.status(statusCode).json({
    success: false,
    error: {
      message,
      statusCode,
    },
  });
});

app.listen(port, () => {
  console.log(`server is listening on port ${port}`);
});
