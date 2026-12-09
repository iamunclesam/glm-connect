import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import { env } from "@/lib/env";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  memoryServer: { stop: () => Promise<boolean>; getUri: () => string } | null;
}

declare global {
  var __glmMongooseCache: MongooseCache | undefined;
}

const cache: MongooseCache = globalThis.__glmMongooseCache ?? {
  conn: null,
  promise: null,
  memoryServer: null,
};

globalThis.__glmMongooseCache = cache;

async function resolveConnectionUri(): Promise<string> {
  if (env.mongodbUri) {
    return env.mongodbUri;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "MONGODB_URI environment variable is required in production."
    );
  }

  if (!cache.memoryServer) {
    // Loaded at runtime only, so bundlers do not include the dev-only
    // mongodb-memory-server package in the production server output.
    // In production this branch is never reached (MONGODB_URI is required).
    const { MongoMemoryServer } = (await import(
      /* webpackIgnore: true */ /* turbopackIgnore: true */ "mongodb-memory-server"
    )) as typeof import("mongodb-memory-server");
    const isTest = process.env.NODE_ENV === "test" || Boolean(process.env.VITEST);

    if (isTest) {
      cache.memoryServer = await MongoMemoryServer.create({
        binary: { version: "6.0.15" },
      });
    } else {
      const dbPath = path.join(process.cwd(), ".data", "mongodb");
      fs.mkdirSync(dbPath, { recursive: true });
      cache.memoryServer = await MongoMemoryServer.create({
        binary: { version: "6.0.15" },
        instance: {
          dbPath,
          storageEngine: "wiredTiger",
        },
      });
    }
  }

  return cache.memoryServer.getUri();
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (!cache.promise) {
    cache.promise = (async () => {
      const uri = await resolveConnectionUri();
      const instance = await mongoose.connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
      });
      return instance;
    })().catch((err) => {
      cache.promise = null;
      throw err;
    });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  cache.conn = null;
  cache.promise = null;
  if (cache.memoryServer) {
    await cache.memoryServer.stop();
    cache.memoryServer = null;
  }
}

