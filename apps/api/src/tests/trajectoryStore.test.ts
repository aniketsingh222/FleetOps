import { test, before, after } from "node:test";
import assert from "node:assert/strict";

import { redis, connectRedis } from "../config/redis";
import { TrajectoryStore } from "../services/trajectoryStore";
import type { ShipTrajectoryPoint } from "../types/trajectory";

const TEST_PREFIX = "fleetops:test:trajectory";
const TEST_ID = "atomic-test";
const TEST_KEY = `${TEST_PREFIX}:${TEST_ID}`;

const store = new TrajectoryStore<ShipTrajectoryPoint>(
    TEST_PREFIX,
    3,
    60
);

before(async () => {

    await connectRedis();

    await redis.del(TEST_KEY);
});

after(async () => {

    try {
        await redis.del(TEST_KEY);
    } finally {
        if (redis.isOpen) {
            await redis.close();
        }
    }
});

test("TrajectoryStore handles concurrent updates", async () => {

    const point: ShipTrajectoryPoint = {
        latitude: 40.7,
        longitude: -74.0,
        speed: 10,
        timestamp: Date.now()
    };

    await Promise.all(
        Array.from(
            { length: 100 },
            () => store.record(TEST_ID, point)
        )
    );

    const points = await store.get(TEST_ID);

    assert.equal(points.length, 1);

    assert.deepEqual(points[0], point);
});

test("TrajectoryStore rejects older positions", async () => {

    await redis.del(TEST_KEY);

    const timestamp = Date.now();

    await store.record(TEST_ID, {
        latitude: 40.7,
        longitude: -74.0,
        speed: 10,
        timestamp
    });

    await store.record(TEST_ID, {
        latitude: 40.6,
        longitude: -74.1,
        speed: 8,
        timestamp: timestamp - 5000
    });

    const points = await store.get(TEST_ID);

    assert.equal(points.length, 1);
    assert.equal(points[0].timestamp, timestamp);
});

test("TrajectoryStore limits trajectory length", async () => {

    await redis.del(TEST_KEY);

    const timestamp = Date.now();

    for (let i = 0; i < 10; i++) {

        await store.record(TEST_ID, {
            latitude: 40.7 + i * 0.001,
            longitude: -74.0,
            speed: 10,
            timestamp: timestamp + i * 1000
        });
    }

    const points = await store.get(TEST_ID);

    assert.equal(points.length, 3);

    assert.equal(
        points[0].timestamp,
        timestamp + 7000
    );

    assert.equal(
        points[2].timestamp,
        timestamp + 9000
    );
});

test("TrajectoryStore applies expiration", async () => {

    await redis.del(TEST_KEY);

    await store.record(TEST_ID, {
        latitude: 40.7,
        longitude: -74.0,
        speed: 10,
        timestamp: Date.now()
    });

    const ttl = await redis.ttl(TEST_KEY);

    assert.ok(ttl > 0);
    assert.ok(ttl <= 60);
});