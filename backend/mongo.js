import mongoose from "mongoose";
export async function connectMongo(uri) {
  if (!uri) throw new Error("MONGODB_URI missing");
  await mongoose.connect(uri, { dbName: "events" });
  console.log("✅ MongoDB connected");
}