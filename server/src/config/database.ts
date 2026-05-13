import mongoose from "mongoose";

export const connectDatabase = async (mongoUri: string): Promise<typeof mongoose> => {
  mongoose.set("strictQuery", true);
  return mongoose.connect(mongoUri);
};
