import Listing from "./models/listing.js";
import Review from "./models/review.js";
import ExpressError from "./utils/ExpressError.js";
import {
  listingSchema,
  loginSchema,
  reviewSchema,
  signupSchema,
} from "./schema.js";

const isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    return next(new ExpressError(401, "Authentication required"));
  }

  return next();
};

const saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }

  return next();
};

const isOwner = async (req, res, next) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    return next(new ExpressError(404, "Listing not found"));
  }

  if (!listing.owner?.equals(req.user._id)) {
    return next(new ExpressError(403, "You are not the owner of this listing"));
  }

  return next();
};

const validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);

  if (error) {
    const errMsg = error.details.map((el) => el.message).join(",");
    return next(new ExpressError(400, errMsg));
  }

  return next();
};

const validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);

  if (error) {
    const errMsg = error.details.map((el) => el.message).join(",");
    return next(new ExpressError(400, errMsg));
  }

  return next();
};

const validateSignup = (req, res, next) => {
  const { error, value } = signupSchema.validate(req.body ?? null, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const errMsg = error.details.map((el) => el.message).join(",");
    return next(new ExpressError(400, errMsg));
  }

  req.body = value;
  return next();
};

const validateLogin = (req, res, next) => {
  const { error, value } = loginSchema.validate(req.body ?? null, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const errMsg = error.details.map((el) => el.message).join(",");
    return next(new ExpressError(400, errMsg));
  }

  req.body = value;
  return next();
};

const isReviewAuthor = async (req, res, next) => {
  const { reviewId } = req.params;
  const review = await Review.findById(reviewId);

  if (!review) {
    return next(new ExpressError(404, "Review not found"));
  }

  if (!review.author?.equals(req.user._id)) {
    return next(new ExpressError(403, "You are not the author of this review"));
  }

  return next();
};

export {
  isLoggedIn,
  isOwner,
  isReviewAuthor,
  saveRedirectUrl,
  validateLogin,
  validateListing,
  validateReview,
  validateSignup,
};
