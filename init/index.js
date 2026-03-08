const mongoose = require("mongoose");
const initdata = require("./data.js");
const listing = require("../models/listing.js");

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/WonderLust");
  console.log("✅ Connected to MongoDB");
}

const initDB = async () => {
  try {
    await listing.deleteMany({});

    initdata.data = initdata.data.map((obj)=>({
      ...obj,
      owner: new mongoose.Types.ObjectId("69aa6ea75e5c3148d3ac900c")
    }));

    await listing.insertMany(initdata.data);

    console.log("🌱 Data was initialized successfully");
  } catch (err) {
    console.error("❌ Error initializing data:", err);
  } finally {
    mongoose.connection.close();
  }
};

main()
  .then(() => initDB())
  .catch(err => console.log(err));