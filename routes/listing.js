const User = require("../models/user");
const express = require("express");
const router = express.Router();

const Listing = require("../models/listing");
const Review = require("../models/review");
const wrapAsyn = require("../utils/wrapAsyn");
const { listingSchema, reviewSchema } = require("../schema");

// =========================
// INDEX ROUTE
// =========================
router.get("/", wrapAsyn(async (req, res) => {

  let { category } = req.query;

  let allListings;

  if(category){
    allListings = await Listing.find({ category: category });
  } else {
    allListings = await Listing.find({});
  }

  req.flash("success", "Welcome to Wonderlust");
  res.render("listings/index", { allListings });

}));

// =========================
// NEW ROUTE
// =========================
router.get("/new", (req, res) => {
  if (!req.isAuthenticated()) {
    req.flash("error", "You must login to create listings");
    return res.redirect("/login");
  }
  res.render("listings/new");
});

// =========================
// SHOW ROUTE
// =========================
router.get("/:id", wrapAsyn(async (req, res) => {

  if (!req.isAuthenticated()) {
    req.flash("error", "You must login to view listings");
    return res.redirect("/login");
  }

  const { id } = req.params;

  const listing = await Listing.findById(id)
    .populate("reviews")
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }

  console.log(listing.owner);

  res.render("listings/show.ejs", { listing });

}));

// =========================
// CREATE ROUTE
// =========================
const multer = require("multer");
const upload = multer({ dest: "uploads/" });

router.post("/",
  upload.single("listing[image]"),
  wrapAsyn(async (req, res) => {

    if (!req.isAuthenticated()) {
      req.flash("error", "You must login to create listings");
      return res.redirect("/login");
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
await newListing.save();
    if (req.file) {
      newListing.image = {
        url: "/uploads/" + req.file.filename,
        filename: req.file.filename
      };
    }

    await newListing.save();

    req.flash("success", "New listing created successfully");
   res.redirect("/listings");

}));

// =========================
// EDIT ROUTE
// =========================
router.get("/:id/edit", wrapAsyn(async (req, res) => {
  if (!req.isAuthenticated()) {
    req.flash("error", "You must login to edit listings");
    return res.redirect("/login");
  }

  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }

  res.render("listings/edit", { listing });
}));

// =========================
// UPDATE ROUTE
// =========================
router.put("/:id", wrapAsyn(async (req, res) => {
  if (!req.isAuthenticated()) {
    req.flash("error", "You must login to update listings");
    return res.redirect("/login");
  }

  await Listing.findByIdAndUpdate(req.params.id, { ...req.body.listing });
  req.flash("success", "Listing updated successfully");
  res.redirect(`/listings/${req.params.id}`);
}));

// =========================
// DELETE ROUTE
// =========================
router.delete("/:id", wrapAsyn(async (req, res) => {
  await Listing.findByIdAndDelete(req.params.id);
  req.flash("success", "Listing deleted successfully");
  res.redirect("/listings");
}));

// =========================
// REVIEW ROUTE
// =========================
router.post("/:id/reviews", wrapAsyn(async (req, res) => {
  const listing = await Listing.findById(req.params.id);
  if (!listing) {
    req.flash("error", "Listing not found");
    return res.redirect("/listings");
  }

  const newReview = new Review(req.body.review);
  await newReview.save();

  listing.reviews.push(newReview._id);
  await listing.save();

  req.flash("success", "Review added successfully");
  res.redirect(`/listings/${listing._id}`);
}));

module.exports = router;