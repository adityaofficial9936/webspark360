import mongoose from "mongoose";

const MONGO_URI = process.env.MONGO_URI || "";

type ConnectionCache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const store = globalThis as typeof globalThis & { __mongoose?: ConnectionCache };
const cached: ConnectionCache = store.__mongoose ??= { conn: null, promise: null };

export async function connectDB() {
  if (cached.conn) return cached.conn;
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGO_URI).then((m) => m);
  }
  cached.conn = await cached.promise;
  return cached.conn;
}
