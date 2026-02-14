import mongoose from "mongoose";
const FavoriteSchema = new mongoose.Schema({
  eventId: { type: String, unique: true, index: true },
  name: String,
  date: String,
  venue: String,
  image: String,
  segment: String,
  addedAt: { type: Date, default: Date.now }
});
export default mongoose.model("Favorite", FavoriteSchema);