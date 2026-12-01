import "server-only";
import mongoose from "mongoose";

const state = globalThis as typeof globalThis & {
  cmsMongoConnection?: Promise<typeof mongoose>;
};

export async function connectToDatabase() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI is required");

  state.cmsMongoConnection ??= mongoose.connect(uri, {
    dbName: process.env.MONGO_DB_NAME || "CMS",
    serverSelectionTimeoutMS: 10_000,
  }).catch((error: unknown) => {
    delete state.cmsMongoConnection;
    throw error;
  });

  return state.cmsMongoConnection;
}
