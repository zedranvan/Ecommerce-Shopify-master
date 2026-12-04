/**
 * Remove seed-created data so seed.js can re-run with fresh English data.
 * Usage: from backend folder run: node scripts/cleanup-seed.js
 */

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../config/.env") });
const mongoose = require("mongoose");

const User = require("../model/user");
const Shop = require("../model/shop");
const Product = require("../model/product");
const Event = require("../model/event");

const SEED_EMAILS = {
  admin: "admin@example.com",
  seller1: "seller1@example.com",
  seller2: "seller2@example.com",
};

async function run() {
  console.log("Connecting to MongoDB...");
  await mongoose.connect(process.env.DB_URL);
  console.log("Connected. Cleaning seed data...\n");

  const shop1 = await Shop.findOne({ email: SEED_EMAILS.seller1 });
  const shop2 = await Shop.findOne({ email: SEED_EMAILS.seller2 });
  const shopIds = [shop1?._id, shop2?._id].filter(Boolean).map((id) => id.toString());

  let deleted;

  deleted = await Product.deleteMany({ shopId: { $in: shopIds } });
  console.log(`  - Deleted ${deleted.deletedCount} product(s)`);

  deleted = await Event.deleteMany({ shopId: { $in: shopIds } });
  console.log(`  - Deleted ${deleted.deletedCount} event(s)`);

  deleted = await Shop.deleteMany({ email: { $in: [SEED_EMAILS.seller1, SEED_EMAILS.seller2] } });
  console.log(`  - Deleted ${deleted.deletedCount} shop(s)`);

  deleted = await User.deleteOne({ email: SEED_EMAILS.admin });
  console.log(`  - Deleted ${deleted.deletedCount} admin user(s)`);

  console.log("\nCleanup done. You can run: node scripts/seed.js");
  await mongoose.connection.close();
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
