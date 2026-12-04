
import { createClient } from "redis";

const REDIS_URL =
    process.env.REDIS_URL ?? "redis://127.0.0.1:6379";

export const redis = createClient({
    url: REDIS_URL,
    socket: {
        connectTimeout: 5000
    }
});

redis.on("error", (error) => {
    console.error("Redis error:", error.message);
});

redis.on("ready", () => {
    console.log("Redis is ready");
});

redis.on("reconnecting", () => {
    console.log("Redis reconnecting...");
});

redis.on("end", () => {
    console.log("Redis connection closed");
});

export async function connectRedis(): Promise<void> {

    if (redis.isOpen) return;

    await redis.connect();

    const response = await redis.ping();

    console.log("Redis connection test:", response);
}