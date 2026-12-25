import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) {
    console.error("MONGO_URI is missing. Set it in the server environment and restart.");
    return;
  }

  // The driver handles reconnects after the first successful connection.
  let delay = 2000;
  while (mongoose.connection.readyState === 0) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
      console.log("MongoDB connected");
      return;
    } catch (error) {
      const code = error.code || error.cause?.code || error.name;
      console.error("MongoDB connection failed", code, "retrying in", delay, "ms");
      await new Promise(resolve => setTimeout(resolve, delay));
      delay = Math.min(delay * 2, 30000);
    }
  }
}
