const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToekn = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToekn });


//Index route
module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};

//New route
module.exports.renderNewForm = (req, res) => { 
  res.render("listings/new.ejs");
};

//Show route
module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
  .populate({
    path: "reviews",
    populate:{
      path:"author",
    },
  })
  .populate("owner");
   if(!listing) {
    req.flash("error" , "Listing you requested for does not exist!");
    return res.redirect("/listings");
  };
  console.log(listing);
  res.render("listings/show.ejs", { listing });
};

//Create route
// module.exports.createListing = async (req, res) => {
//   let url = req.file.path;
//   let filename = req.file.filename;
//   console.log(url , ".." , filename);
//     const newListing = new Listing(req.body.listing);
//     newListing.owner = req.user._id;
//     newListing.image = {url , filename};
//     await newListing.save();
//     req.flash("success" , "New Listing Created!");
//     res.redirect("/listings");
// };/

module.exports.createListing = async (req, res) => {
  console.log("FILE:", req.file); // debug
   

  if (!req.file) {
    req.flash("error", "Please upload an image!");
    return res.redirect("/listings/new");
  }

  let url = req.file.path;
  let filename = req.file.filename;
  let response = await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1,
})
  .send();
 

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = { url, filename };

  newListing.geometry = response.body.features[0].geometry;

  let savedListing = await newListing.save();
  console.log(savedListing);

  req.flash("success", "New Listing Created!");
  res.redirect("/listings");
};

// Edit route
module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if(!listing) {
    req.flash("error" , "Listing you requested for does not exist!");
    return res.redirect("/listings");
  };

  // let originalImageUrl = listing.image.url;
  // originalImageUrl = originalImageUrl.replace("/upload" ,"upload/w_250");/
let originalImageUrl = "";

if (listing.image && listing.image.url) {
  originalImageUrl = listing.image.url.replace("/upload", "/upload/w_250");
}

  res.render("listings/edit.ejs", { listing ,originalImageUrl});
};

//Update route
module.exports.updateListing  = async (req, res) => {
  let { id } = req.params;
  let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing});

  if(req.file && req.file.path){
  let url = req.file.path;
  let filename = req.file.filename;
  listing.image = {url, filename};
  await listing.save();
  }
    
  req.flash("success" , " Listing Updated!");
  res.redirect(`/listings/${id}`);
};

//Delete route
module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success" , " Listing deleted!");
    res.redirect("/listings");
};