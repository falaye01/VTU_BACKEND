import mongoose from "mongoose";

const connectMongoDB = async () => {
    const mongoUrl = process.env.mongodb_OFFLINE_URL
  if (!mongoUrl) {
    console.log("Kindly provide the MongoDB URL in .env (MONGODB_URL)", {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    return;
  }
  try {
    await mongoose.connect(mongoUrl);

    console.log("MongoDB successfully connected");
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
  }
};
export default connectMongoDB;

