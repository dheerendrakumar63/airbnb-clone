import express from "express";

import { createReview, destroyReview } from "../controllers/reviews.js";
import { isLoggedIn, isReviewAuthor, validateReview } from "../middleware.js";
import wrapAsync from "../utils/wrapAsync.js";

const router = express.Router({ mergeParams: true });

router.post("/", isLoggedIn, validateReview, wrapAsync(createReview));

router.delete(
  "/:reviewId",
  isLoggedIn,
  wrapAsync(isReviewAuthor),
  wrapAsync(destroyReview),
);

export default router;
