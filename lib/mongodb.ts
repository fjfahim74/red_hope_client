
import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
    __assignment10MongoClient?: MongoClient;
};

function getMongoUri(): string {
    const uri = process.env.DATABASE_URL?.trim();

    if (!uri) {
        throw new Error("DATABASE_URL environment variable is required.");
    }

    return uri;
}

export function getMongoClient(): MongoClient {
    if (!globalForMongo.__assignment10MongoClient) {
        globalForMongo.__assignment10MongoClient = new MongoClient(
            getMongoUri(),
            {
                serverSelectionTimeoutMS: 30000,
            }
        );
    }

    return globalForMongo.__assignment10MongoClient;
}

export function getMongoDb() {
    return getMongoClient().db("red_hope");
}
