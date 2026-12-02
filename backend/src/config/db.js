import mongoose from 'mongoose';

const connectDB = async () => {
  const configuredUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/aijobportal';
  const uri = configuredUri.replace(
    /^(mongodb(?:\+srv)?:\/\/)([^@/]+)@/i,
    (match, scheme, credentials) =>
      `${scheme}${credentials.replace(/%(?![0-9a-f]{2})/gi, '%25')}@`
  );

  const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log(`MongoDB Connected: ${conn.connection.host}`);
};

export default connectDB;