import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

export async function connectDB(){
  // Support both MONGO_URI and MONGODB_URI for compatibility
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://localhost:27017/iso27001';
  try{
    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch(err){
    // Log the error but do not throw so the server can run in degraded mode for local dev
    console.error('MongoDB connection error:', err && err.message ? err.message : err);
    console.warn('Continuing without MongoDB. Some features will be disabled.');
    return;
  }
}

export default mongoose;
// (ESM) exports only; removed leftover CommonJS export which caused runtime error
