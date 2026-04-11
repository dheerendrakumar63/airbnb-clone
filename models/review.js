const { required } = require("joi");
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

//Listing schema
const reviewSchema = new Schema ({
    comment: {type: String, required : true},
    rating : {
        required : true,
        type: Number,
        min:1,
        max:5
    },
    createdAt: {
        type:Date,
        default:Date.now(),
    },
    author : {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
});

module.exports = mongoose.model("Review" , reviewSchema);