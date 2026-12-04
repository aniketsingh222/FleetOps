
import { createClient } from "redis";

const REDIS_URL =
    process.env.REDIS_URL ?? "redis://127.0.0.1:6379";

export const redis = createClient({
    url: REDIS_URL,

    disableOfflineQueue: true,

    commandsQueueMaxLength: 1000,

    socket: {
        connectTimeout: 5000,

        reconnectStrategy: (retries) => {

            const delay = Math.min(
                1000 * Math.pow(2, retries),
                30000
            );

            return delay;
        }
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

export async function disconnectRedis(): Promise<void> {

    if (!redis.isOpen) {
        return;
    }

    if (redis.isReady) {

        await redis.close();

    } else {

        redis.destroy();
    }
}