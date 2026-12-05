// import mongoose from 'mongoose';

// const connectDB = async () => {
//   const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/low_price_store';
//   const conn = await mongoose.connect(uri, {
//     autoIndex: true,
//   });
//   console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
//   return conn;
// };

// export default connectDB;




import mongoose from "mongoose";

let isConnected = false;

const connectDB = async () => {
  try {
    console.log('Run connectDB.....')
    // Reuse existing connection
    if (mongoose.connection.readyState === 1) {
      console.log("=> Using cached MongoDB connection");
      return;
    }

    // Reuse ongoing connection attempt
    if (mongoose.connection.readyState === 2) {
      await mongoose.connection.asPromise();
      return;
    }
    console.log("successfully load MONGO_URI", process.env.MONGO_URI)

    const mongoURI = process.env.MONGO_URI;

    if (!mongoURI) {
      throw new Error("MONGO_URI environment variable is missing");
    }

    console.log("=> Connecting to MongoDB Atlas...");

    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("=> MongoDB Atlas connected successfully");

  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    throw error;
  }
};

export default connectDB;