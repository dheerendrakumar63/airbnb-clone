import mbxGeocoding from "@mapbox/mapbox-sdk/services/geocoding.js";

import Listing from "../models/listing.js";
import ExpressError from "../utils/ExpressError.js";

let geocodingClient;

const geocodeLocation = async (location) => {
  if (!process.env.MAP_TOKEN) {
    throw new ExpressError(500, "MAP_TOKEN is required to geocode listings");
  }

  geocodingClient ||= mbxGeocoding({ accessToken: process.env.MAP_TOKEN });

  const response = await geocodingClient
    .forwardGeocode({
      query: location,
      limit: 1,
    })
    .send();

  const geometry = response.body.features?.[0]?.geometry;

  if (!geometry) {
    throw new ExpressError(400, "Could not geocode listing location");
  }

  return geometry;
};

const index = async (req, res) => {
  const listings = await Listing.find({});
  res.json({ success: true, data: listings });
};

const showListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  res.json({ success: true, data: listing });
};

const createListing = async (req, res) => {
  const listingPayload = req.body.listing;
  const newListing = new Listing(listingPayload);

  newListing.owner = req.user._id;
  newListing.geometry = await geocodeLocation(listingPayload.location);

  if (req.file) {
    newListing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
  } else if (listingPayload.image) {
    newListing.image = listingPayload.image;
  }

  const savedListing = await newListing.save();

  res.status(201).json({
    success: true,
    message: "Listing created",
    data: savedListing,
  });
};

const updateListing = async (req, res) => {
  const { id } = req.params;
  const listingPayload = { ...req.body.listing };

  if (listingPayload.location) {
    listingPayload.geometry = await geocodeLocation(listingPayload.location);
  }

  const listing = await Listing.findByIdAndUpdate(id, listingPayload, {
    new: true,
    runValidators: true,
  });

  if (!listing) {
    throw new ExpressError(404, "Listing not found");
  }

  if (req.file) {
    listing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };
    await listing.save();
  }

  res.json({
    success: true,
    message: "Listing updated",
    data: listing,
  });
};

const destroyListing = async (req, res) => {
  const { id } = req.params;
  const deletedListing = await Listing.findByIdAndDelete(id);

  if (!deletedListing) {
    throw new ExpressError(404, "Listing not found");
  }

  res.json({
    success: true,
    message: "Listing deleted",
    data: deletedListing,
  });
};

export { createListing, destroyListing, index, showListing, updateListing };
