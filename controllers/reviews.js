import Listing from "../models/listing.js";
import Review from "../models/review.js";
import ExpressError from "../utils/ExpressError.js";

const createReview = async (req, res) => {
  const listing = await Listing.findById(req.params.id);

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  const newReview = new Review(req.body.review);
  newReview.author = req.user._id;

  listing.reviews.push(newReview);

  await newReview.save();
  await listing.save();

  res.status(201).json({
    success: true,
    message: "Review created",
    data: newReview,
  });
};

const destroyReview = async (req, res) => {
  const { id, reviewId } = req.params;

  await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
  const deletedReview = await Review.findByIdAndDelete(reviewId);

  if (!deletedReview) {
    throw new ExpressError(404, "Review not found");
  }

  res.json({
    success: true,
    message: "Review deleted",
    data: deletedReview,
  });
};

export { createReview, destroyReview };
