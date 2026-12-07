
import { redis } from "./redis";

export const redisSubscriber = redis.duplicate();

redisSubscriber.on("error", (error) => {
    console.error(
        "Redis subscriber error:",
        error.message
    );
});

redisSubscriber.on("ready", () => {
    console.log("Redis subscriber is ready");
});

redisSubscriber.on("reconnecting", () => {
    console.log("Redis subscriber reconnecting...");
});

redisSubscriber.on("end", () => {
    console.log("Redis subscriber connection closed");
});

export async function connectRedisSubscriber(): Promise<void> {
    if (redisSubscriber.isOpen) {
        return;
    }

    await redisSubscriber.connect();
}

export async function disconnectRedisSubscriber(): Promise<void> {
    if (!redisSubscriber.isOpen) {
        return;
    }

    if (redisSubscriber.isReady) {
        await redisSubscriber.close();
    } else {
        redisSubscriber.destroy();
    }
}
