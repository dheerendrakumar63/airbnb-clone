import express from "express";
import multer from "multer";

import { storage } from "../cloudConfig.js";
import {
  createListing,
  destroyListing,
  index,
  showListing,
  updateListing,
} from "../controllers/listings.js";
import { isLoggedIn, isOwner, validateListing } from "../middleware.js";
import reviewRouter from "./review.js";
import wrapAsync from "../utils/wrapAsync.js";

const router = express.Router();
const upload = multer({ storage });

router
  .route("/")
  .get(wrapAsync(index))
  .post(
    isLoggedIn,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(createListing),
  );

router.use("/:id/reviews", reviewRouter);

router
  .route("/:id")
  .get(wrapAsync(showListing))
  .put(
    isLoggedIn,
    wrapAsync(isOwner),
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(updateListing),
  )
  .delete(isLoggedIn, wrapAsync(isOwner), wrapAsync(destroyListing));

export default router;
