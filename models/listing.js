const { request } = require("express");
const mongoose = require("mongoose");
const review = require("./review");
const Schema = mongoose.Schema;
const Review = require("./review.js");
const { required } = require("joi");

const listingSchema = new Schema({
  title: {
    type: String,
    required : true,
  },
  description: String,
    // image: {
    //     filename: {
    //         type: String,
    //         default: 'listing_image'
    //     },
    //     url: {
    //         type: String,
    //         default: 'https://images.unsplash.com/photo-1631988700156-0920ca45c8b9?q=80&w=2070&auto=format&fit' +
    //             '=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D'
    //     }
    // },
    image: {
      url:String,
      filename:String,
    },
  
  price: Number,
  location: String,
  country: String,
  reviews: [
    {
      type:Schema.Types.ObjectId,
      ref:"Review",
    },
  ],
  owner: {
    type : Schema.Types.ObjectId,
    ref: "User",
  },
 geometry: {
   type:{
     type:String,
     enum: ["Point"],//location.type must be 'Point'
     required: true,
 },
  coordinates: {
    type:[Number],
    requires:true
  },
},
});

//mongoose middleware
listingSchema.post("findOneAndDelete", async (listing) => {
  if(listing) {
    await Review.deleteMany({_id: { $in : listing.reviews}});
  }
});

const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;