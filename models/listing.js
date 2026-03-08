const mongoose = require("mongoose");
const review = require("./review");

const Schema = mongoose.Schema;

const listingSchema = new Schema({
  title: {
    type: String,
    required: true,
  },

  description: String,

  image: {
    filename: {
      type: String,
      default: "listingimage"
    },

    url: {
      type: String,
      default: "https://unsplash.com/photos/a-body-of-water-with-islands-and-mountains-in-the-background-ICCPYy9BQu0",
      set: (v) =>
        v === ""
          ? "https://unsplash.com/photos/a-body-of-water-with-islands-and-mountains-in-the-background-ICCPYy9BQu0"
          : v,
    }
  },

  price: {
    type: Number,
    required: true,
    min: 0
  },

  location: String,
  country: String,

  reviews:[
    {
      type : Schema.Types.ObjectId,
      ref:"Review",
    }
  ],

  owner:{
    type : Schema.Types.ObjectId,
    ref:"User",
  },

  category:{
    type:String,
    enum:["mountain","goa","jaatland","trending","rooms","camping"]
  }

});


const Listing = mongoose.model("Listing", listingSchema);

module.exports = Listing;