if(process.env.NODE_ENV != "production"){
require("dotenv").config();
};

// console.log(process.env.CLOUD_NAME);
// console.log(process.env.CLOUD_API_KEY);
// console.log(process.env.CLOUD_API_SECRET);

const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path =require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");


// connect database
mongoose.set("strictQuery", true);//future ke liye version chnage

const dbUrl = process.env.ATLASDB_URL;
main()
   .then(() => {
    console.log("connected to DB");
   })
    .catch((err) => {
        console.log(err);
    });

async function main() {
    await mongoose.connect(dbUrl);
}    
//Request
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended: true}));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(express.static(path.join(__dirname,"/public")));


const store = MongoStore.create({
	mongoUrl: dbUrl,
	crypto: {
		secret: process.env.SECRET,
	},
	touchAfter: 24 * 3600,
});
store.on("error", () => {
	console.log("ERROR in MONGO SESSION STORE");
});



const sessionOptions = {
        store,
        secret: process.env.SECRET,
        resave: false,
        saveUninitialized: true,
        cookie : {
            expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
            maxAge : 7 * 24 * 60 * 60 * 1000,
            httpOnly : true,
        },
    };

// basic Api
// app.get("/", (req , res) => {
//     res.send("Hi, I am root");
// });

app.use(session(sessionOptions));
app.use(flash());

//configuring strategy
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

//passport sesssin  support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//middleware (local)
app.use((req, res , next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");  
    res.locals.currUser = req.user;    
    next();
});

//User Demo
// app.get("/demouser", async(req , res ) => {
//     let fakeUser = new User ({
//         email:"student@gmail.com",
//         username : "delta-student",
//     });
//     let registeredUser = await User.register(fakeUser, "helloworld");
//     res.send(registeredUser);
// });

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews" , reviewRouter);
app.use("/", userRouter);


app.use((req , res , next) => {
  next(new ExpressError(404, "Page Not Found"));
});

//middleware Handler
app.use((err, req , res , next) => {
  if (res.headersSent) {
    return next(err);
  }
  let {statusCode=500, message="something went wrongf!"} = err;
  res.status(statusCode).render("error.ejs" , { message } );
  //res.status(statusCode).send(message);
});

// start server
app.listen(8080, () => {
    console.log("server is listening to port 8080");
});