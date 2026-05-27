import mongoose from 'mongoose';

export let useLocalJsonDb = false;

export const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.warn('⚠️ MONGODB_URI not found in env. Falling back to local JSON database (db.json)');
    useLocalJsonDb = true;
    return;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`🔌 MongoDB Connected: ${conn.connection.host}`);
    useLocalJsonDb = false;
  } catch (error: any) {
    console.error(`⚠️ MongoDB Connection Error: ${error.message}`);
    console.warn('🔌 Falling back to local JSON database (db.json)');
    useLocalJsonDb = true;
  }
};
