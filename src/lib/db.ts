import mongoose from "mongoose";

// Cached on globalThis so hot reloads do not open a new connection each time.
const cache = globalThis as unknown as { mongo?: Promise<typeof mongoose> };

export function connectDb() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. See .env.example.");
  cache.mongo ??= mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 }).catch((err) => {
    cache.mongo = undefined; // try again on the next request
    throw err;
  });
  return cache.mongo;
}
